import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import type { PlayerSlot, RealtimeEvent } from '../shared/types';

const BROADCAST_EVENT_NAME = 'court_event';

export interface PresenceParticipant {
  presenceKey: string;
  playerSlot?: PlayerSlot;
  displayName?: string;
  joinedAt: string;
}

export type RealtimeChannelStatus =
  | 'disabled'
  | 'connecting'
  | 'subscribed'
  | 'error'
  | 'closed';

export interface JoinRoomOptions {
  presenceKey?: string;
  onEvent?: (event: RealtimeEvent) => void;
  onPresenceSync?: (participants: PresenceParticipant[]) => void;
  onStatusChange?: (status: RealtimeChannelStatus) => void;
}

export interface RoomChannelHandle {
  channelName: string;
  isEnabled: boolean;
  broadcast: (event: RealtimeEvent) => Promise<boolean>;
  subscribe: (listener: (event: RealtimeEvent) => void) => () => void;
  trackPresence: (participant: Omit<PresenceParticipant, 'joinedAt'>) => Promise<boolean>;
  untrackPresence: () => Promise<void>;
  leave: () => Promise<void>;
}

const VALID_EVENT_TYPES = new Set<RealtimeEvent['type']>([
  'CASE_OPENED',
  'TURN_SUBMITTED',
  'VERDICT_READY',
  'GAME_RESET',
]);

let cachedClient: SupabaseClient | null = null;

function readPublicSupabaseConfig(): { url: string; anonKey: string } | null {
  const rawUrl = import.meta.env.VITE_SUPABASE_URL;
  const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const url = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  const anonKey = typeof rawAnonKey === 'string' ? rawAnonKey.trim() : '';

  if (!url || !anonKey) {
    return null;
  }

  return { url, anonKey };
}

export function isRealtimeConfigured(): boolean {
  return readPublicSupabaseConfig() !== null;
}

export function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient) return cachedClient;
  const config = readPublicSupabaseConfig();
  if (!config) return null;

  cachedClient = createClient(config.url, config.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  });

  return cachedClient;
}

export function normalizeJoinCode(joinCode: string): string {
  return joinCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

export function getRoomChannelName(joinCode: string): string {
  const normalized = normalizeJoinCode(joinCode);
  return `court-kalesh:${normalized || 'LOCAL'}`;
}

function isValidRealtimeEvent(value: unknown): value is RealtimeEvent {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.type !== 'string' || !VALID_EVENT_TYPES.has(candidate.type as RealtimeEvent['type'])) {
    return false;
  }
  if (candidate.type === 'GAME_RESET') return true;
  return typeof candidate.payload === 'object' && candidate.payload !== null;
}

function flattenPresenceState(
  state: Record<string, unknown[]>
): PresenceParticipant[] {
  const participants: PresenceParticipant[] = [];
  for (const [key, metas] of Object.entries(state)) {
    if (!Array.isArray(metas)) continue;
    for (const meta of metas) {
      if (typeof meta !== 'object' || meta === null) continue;
      const record = meta as Record<string, unknown>;
      participants.push({
        presenceKey: typeof record.presenceKey === 'string' ? record.presenceKey : key,
        playerSlot:
          record.playerSlot === 'player1' || record.playerSlot === 'player2'
            ? record.playerSlot
            : undefined,
        displayName: typeof record.displayName === 'string' ? record.displayName : undefined,
        joinedAt:
          typeof record.joinedAt === 'string' ? record.joinedAt : new Date().toISOString(),
      });
    }
  }
  return participants;
}

function createDisabledHandle(channelName: string, onStatusChange?: JoinRoomOptions['onStatusChange']): RoomChannelHandle {
  onStatusChange?.('disabled');
  return {
    channelName,
    isEnabled: false,
    broadcast: async () => false,
    subscribe: () => () => {},
    trackPresence: async () => false,
    untrackPresence: async () => {},
    leave: async () => {},
  };
}

/**
 * Joins a Supabase Realtime Broadcast + Presence channel for a room join code.
 * Uses no database tables. Gracefully degrades to a no-op handle if env vars are missing.
 */
export function joinRoomChannel(
  joinCode: string,
  options: JoinRoomOptions = {}
): RoomChannelHandle {
  const channelName = getRoomChannelName(joinCode);
  const client = getSupabaseClient();

  if (!client || !normalizeJoinCode(joinCode)) {
    return createDisabledHandle(channelName, options.onStatusChange);
  }

  const listeners = new Set<(event: RealtimeEvent) => void>();
  if (options.onEvent) {
    listeners.add(options.onEvent);
  }

  const presenceKey =
    options.presenceKey?.trim() ||
    `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const channel: RealtimeChannel = client.channel(channelName, {
    config: {
      broadcast: { self: false, ack: false },
      presence: { key: presenceKey },
    },
  });

  channel.on('broadcast', { event: BROADCAST_EVENT_NAME }, ({ payload }) => {
    if (!isValidRealtimeEvent(payload)) return;
    for (const listener of listeners) {
      listener(payload);
    }
  });

  if (options.onPresenceSync) {
    channel.on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState() as Record<string, unknown[]>;
      options.onPresenceSync?.(flattenPresenceState(state));
    });
  }

  options.onStatusChange?.('connecting');
  channel.subscribe((status) => {
    if (status === 'SUBSCRIBED') {
      options.onStatusChange?.('subscribed');
    } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
      options.onStatusChange?.('error');
    } else if (status === 'CLOSED') {
      options.onStatusChange?.('closed');
    }
  });

  return {
    channelName,
    isEnabled: true,
    broadcast: async (event: RealtimeEvent) => {
      try {
        const result = await channel.send({
          type: 'broadcast',
          event: BROADCAST_EVENT_NAME,
          payload: event,
        });
        return result === 'ok';
      } catch {
        return false;
      }
    },
    subscribe: (listener: (event: RealtimeEvent) => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    trackPresence: async (participant) => {
      try {
        const status = await channel.track({
          presenceKey: participant.presenceKey || presenceKey,
          playerSlot: participant.playerSlot,
          displayName: participant.displayName,
          joinedAt: new Date().toISOString(),
        });
        return status === 'ok';
      } catch {
        return false;
      }
    },
    untrackPresence: async () => {
      try {
        await channel.untrack();
      } catch {
        // Ignore cleanup errors
      }
    },
    leave: async () => {
      listeners.clear();
      try {
        await channel.untrack();
      } catch {
        // Ignore cleanup errors
      }
      try {
        await client.removeChannel(channel);
      } catch {
        // Ignore cleanup errors
      }
    },
  };
}

export function createRoomChannel(
  joinCode: string,
  options: JoinRoomOptions = {}
): RoomChannelHandle {
  return joinRoomChannel(joinCode, options);
}

export function broadcastRealtimeEvent(
  handle: RoomChannelHandle,
  event: RealtimeEvent
): Promise<boolean> {
  return handle.broadcast(event);
}

export function subscribeToRealtimeEvents(
  handle: RoomChannelHandle,
  listener: (event: RealtimeEvent) => void
): () => void {
  return handle.subscribe(listener);
}

export function leaveRoomChannel(handle: RoomChannelHandle): Promise<void> {
  return handle.leave();
}
