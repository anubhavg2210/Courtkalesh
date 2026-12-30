import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import type {
  PlayerAvatarId,
  PlayerSlot,
  RealtimeEvent,
  Room,
  RoomLobbyInfo,
  Turn,
  Verdict,
} from '../../../shared/types';
import { isPlayerAvatarId } from '../../../shared/avatars';

const BROADCAST_EVENT_NAME = 'court_event';
const JOIN_CODE_LENGTH = 4;
const LATE_SYNC_DEBOUNCE_MS = 400;

export interface PresenceParticipant {
  presenceKey: string;
  playerSlot?: PlayerSlot;
  displayName?: string;
  avatarId?: PlayerAvatarId;
  joinedAt: string;
}

export type RealtimeChannelStatus =
  | 'disabled'
  | 'connecting'
  | 'subscribed'
  | 'error'
  | 'closed';

export interface HostSyncSnapshot {
  lobby?: RoomLobbyInfo | null;
  room: Room | null;
  turns: Turn[];
  verdict: Verdict | null;
}

export interface JoinRoomOptions {
  client?: SupabaseClient | null;
  presenceKey?: string;
  playerSlot?: PlayerSlot;
  displayName?: string;
  avatarId?: PlayerAvatarId;
  getHostState?: () => HostSyncSnapshot;
  onEvent?: (event: RealtimeEvent) => void;
  onPresenceSync?: (participants: PresenceParticipant[]) => void;
  onStatusChange?: (status: RealtimeChannelStatus, error?: Error) => void;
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
  'ROOM_CREATED',
  'PARTICIPANT_UPDATED',
  'CASE_OPENED',
  'TURN_SUBMITTED',
  'VERDICT_REQUESTED',
  'VERDICT_READY',
  'GAME_RESET',
  'SYNC_REQUEST',
]);

let cachedClient: SupabaseClient | null = null;
let cachedConfigKey = '';

function cleanEnvValue(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  let value = raw.trim();
  if (
    value.length >= 2 &&
    ((value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'")))
  ) {
    value = value.slice(1, -1).trim();
  }
  return value;
}

function readPublicSupabaseConfig(): { url: string; anonKey: string } | null {
  const nodeEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env;
  const rawUrl = import.meta.env?.VITE_SUPABASE_URL ?? nodeEnv?.VITE_SUPABASE_URL;
  const rawAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY ?? nodeEnv?.VITE_SUPABASE_ANON_KEY;

  const url = cleanEnvValue(rawUrl).replace(/\/+$/, '');
  const anonKey = cleanEnvValue(rawAnonKey);

  if (!/^https?:\/\/.+/.test(url) || !anonKey) {
    return null;
  }

  return { url, anonKey };
}

export function isRealtimeConfigured(): boolean {
  return readPublicSupabaseConfig() !== null;
}

export function getSupabaseClient(): SupabaseClient | null {
  const config = readPublicSupabaseConfig();
  if (!config) return null;

  const key = `${config.url}::${config.anonKey}`;
  if (cachedClient && cachedConfigKey === key) {
    return cachedClient;
  }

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
  cachedConfigKey = key;

  return cachedClient;
}

export function generateJoinCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return String(num);
}

export function normalizeJoinCode(joinCode: string): string {
  return joinCode
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, JOIN_CODE_LENGTH);
}

export function isValidJoinCode(joinCode: string): boolean {
  return /^[A-Z0-9]{4}$/.test(normalizeJoinCode(joinCode));
}

export function getRoomChannelName(joinCode: string): string {
  const clean = normalizeJoinCode(joinCode);
  return `court-kalesh:${clean || 'local'}`;
}

function isValidRealtimeEvent(value: unknown): value is RealtimeEvent {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as { type?: unknown };
  return (
    typeof candidate.type === 'string' &&
    VALID_EVENT_TYPES.has(candidate.type as RealtimeEvent['type'])
  );
}

function flattenPresenceState(
  state: Record<string, unknown[]>,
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
        avatarId: isPlayerAvatarId(record.avatarId) ? record.avatarId : undefined,
        joinedAt:
          typeof record.joinedAt === 'string' ? record.joinedAt : new Date().toISOString(),
      });
    }
  }
  return participants;
}

function createDisabledHandle(
  channelName: string,
  onStatusChange?: JoinRoomOptions['onStatusChange'],
): RoomChannelHandle {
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
  options: JoinRoomOptions = {},
): RoomChannelHandle {
  const normalizedCode = normalizeJoinCode(joinCode);
  const channelName = getRoomChannelName(normalizedCode);
  const client = options.client !== undefined ? options.client : getSupabaseClient();

  if (!client || !normalizedCode) {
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
      broadcast: { self: false, ack: true },
      presence: { key: presenceKey, enabled: true },
    },
  });

  let active = true;
  let lastHostSyncAt = 0;

  const sendEvent = async (event: RealtimeEvent): Promise<boolean> => {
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
  };

  const pushHostSnapshot = async () => {
    if (!active || !options.getHostState) return;
    const now = Date.now();
    if (now - lastHostSyncAt < LATE_SYNC_DEBOUNCE_MS) return;

    const snapshot = options.getHostState();
    if (snapshot.room && snapshot.room.status !== 'setup') {
      lastHostSyncAt = now;
      await sendEvent({ type: 'CASE_OPENED', payload: snapshot.room });
      for (const turn of snapshot.turns) {
        await sendEvent({ type: 'TURN_SUBMITTED', payload: turn });
      }
      if (snapshot.verdict) {
        await sendEvent({ type: 'VERDICT_READY', payload: snapshot.verdict });
      }
      return;
    }

    if (snapshot.lobby) {
      lastHostSyncAt = now;
      await sendEvent({ type: 'ROOM_CREATED', payload: snapshot.lobby });
    }
  };

  channel.on('broadcast', { event: BROADCAST_EVENT_NAME }, ({ payload }) => {
    if (!active || !isValidRealtimeEvent(payload)) return;

    if (payload.type === 'SYNC_REQUEST' && options.getHostState) {
      void pushHostSnapshot();
    }

    for (const listener of listeners) {
      listener(payload);
    }
  });

  if (options.onPresenceSync || options.getHostState) {
    const notifyPresence = () => {
      if (!active || !options.onPresenceSync) return;
      const state = channel.presenceState() as Record<string, unknown[]>;
      options.onPresenceSync(flattenPresenceState(state));
    };

    channel.on('presence', { event: 'sync' }, notifyPresence);

    channel.on<{ playerSlot?: PlayerSlot }>('presence', { event: 'join' }, ({ newPresences }) => {
      notifyPresence();
      if (
        options.getHostState &&
        newPresences.some((entry) => entry?.playerSlot === 'player2')
      ) {
        void pushHostSnapshot();
      }
    });

    channel.on('presence', { event: 'leave' }, notifyPresence);
  }

  options.onStatusChange?.('connecting');
  channel.subscribe((status, err) => {
    if (!active) return;

    if (status === 'SUBSCRIBED') {
      options.onStatusChange?.('subscribed');

      if (options.playerSlot) {
        void channel
          .track({
            presenceKey,
            playerSlot: options.playerSlot,
            displayName: options.displayName,
            avatarId: options.avatarId,
            joinedAt: new Date().toISOString(),
          })
          .catch(() => {});
      }

      if (options.playerSlot === 'player2') {
        void sendEvent({
          type: 'SYNC_REQUEST',
          payload: { requester: 'player2' },
        });
      }
    } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
      options.onStatusChange?.('error', err);
      const cfg = readPublicSupabaseConfig();
      if (cfg && typeof fetch === 'function') {
        void fetch(`${cfg.url}/auth/v1/settings`, {
          headers: { apikey: cfg.anonKey },
        })
          .then((res) => {
            if (!active) return;
            if (res.status === 401 || res.status === 403) {
              options.onStatusChange?.(
                'error',
                new Error(
                  `Invalid Supabase API key (HTTP ${res.status}) for ${new URL(cfg.url).host}`,
                ),
              );
            }
          })
          .catch(() => {});
      }
    } else if (status === 'CLOSED') {
      options.onStatusChange?.('closed', err);
    }
  });

  return {
    channelName,
    isEnabled: true,
    broadcast: sendEvent,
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
          avatarId: participant.avatarId,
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
      active = false;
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
  options: JoinRoomOptions = {},
): RoomChannelHandle {
  return joinRoomChannel(joinCode, options);
}

export function broadcastRealtimeEvent(
  handle: RoomChannelHandle,
  event: RealtimeEvent,
): Promise<boolean> {
  return handle.broadcast(event);
}

export function subscribeToRealtimeEvents(
  handle: RoomChannelHandle,
  listener: (event: RealtimeEvent) => void,
): () => void {
  return handle.subscribe(listener);
}

export function leaveRoomChannel(handle: RoomChannelHandle): Promise<void> {
  return handle.leave();
}
