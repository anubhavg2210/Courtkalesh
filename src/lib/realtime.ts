import {
  createClient,
  type REALTIME_SUBSCRIBE_STATES,
  type RealtimeChannel,
  type SupabaseClient,
} from '@supabase/supabase-js';
import type { PlayerSlot, RealtimeEvent, Room, Turn, Verdict } from '../shared/types';

const JOIN_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // Excludes I and O for clear voice/text sharing
const JOIN_CODE_LENGTH = 4;
const CHANNEL_PREFIX = 'court-kalesh';
const BROADCAST_EVENT_NAME = 'court_event';
const LATE_SYNC_DEBOUNCE_MS = 400;

let cachedClient: SupabaseClient | null = null;
let cachedConfigKey = '';

function getSupabaseConfig(): { url: string; anonKey: string } {
  const url =
    import.meta.env?.VITE_SUPABASE_URL?.trim() ||
    (typeof process !== 'undefined' ? process.env?.VITE_SUPABASE_URL?.trim() : '') ||
    '';

  const anonKey =
    import.meta.env?.VITE_SUPABASE_ANON_KEY?.trim() ||
    (typeof process !== 'undefined' ? process.env?.VITE_SUPABASE_ANON_KEY?.trim() : '') ||
    '';

  return { url, anonKey };
}

export function isRealtimeConfigured(): boolean {
  const { url, anonKey } = getSupabaseConfig();
  return /^https?:\/\/.+/.test(url) && anonKey.length > 0;
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isRealtimeConfigured()) {
    return null;
  }

  const { url, anonKey } = getSupabaseConfig();
  const nextKey = `${url}::${anonKey}`;

  if (!cachedClient || cachedConfigKey !== nextKey) {
    cachedClient = createClient(url, anonKey, {
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    });
    cachedConfigKey = nextKey;
  }

  return cachedClient;
}

export function generateJoinCode(): string {
  let code = '';
  for (let i = 0; i < JOIN_CODE_LENGTH; i += 1) {
    const idx = Math.floor(Math.random() * JOIN_CODE_ALPHABET.length);
    code += JOIN_CODE_ALPHABET[idx];
  }
  return code;
}

export function normalizeJoinCode(rawCode: string): string {
  return rawCode
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, JOIN_CODE_LENGTH);
}

export function isValidJoinCode(rawCode: string): boolean {
  return /^[A-Z0-9]{4}$/.test(normalizeJoinCode(rawCode));
}

export interface CreateRoomChannelOptions {
  client?: SupabaseClient | null;
  presenceKey?: string;
}

export function createRoomChannel(
  joinCode: string,
  options: CreateRoomChannelOptions = {},
): RealtimeChannel | null {
  const normalized = normalizeJoinCode(joinCode);
  if (!normalized) {
    return null;
  }

  const client = options.client !== undefined ? options.client : getSupabaseClient();
  if (!client) {
    return null;
  }

  const topic = `${CHANNEL_PREFIX}:${normalized}`;
  return client.channel(topic, {
    config: {
      broadcast: {
        self: false,
        ack: true,
      },
      presence: {
        key: options.presenceKey,
        enabled: true,
      },
    },
  });
}

export async function broadcastEvent(
  channel: RealtimeChannel | null,
  event: RealtimeEvent,
): Promise<boolean> {
  if (!channel) {
    return false;
  }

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
}

export interface HostSyncSnapshot {
  room: Room | null;
  turns: Turn[];
  verdict?: Verdict | null;
}

export interface SubscribeToEventsOptions {
  player?: PlayerSlot;
  getHostState?: () => HostSyncSnapshot;
  onPresenceChange?: (presentPlayers: PlayerSlot[]) => void;
  onStatusChange?: (status: `${REALTIME_SUBSCRIBE_STATES}`, error?: Error) => void;
}

function extractPresentPlayers(channel: RealtimeChannel): PlayerSlot[] {
  const state = channel.presenceState<{ player?: PlayerSlot }>();
  const players = new Set<PlayerSlot>();

  for (const entries of Object.values(state)) {
    for (const entry of entries) {
      if (entry?.player === 'player1' || entry?.player === 'player2') {
        players.add(entry.player);
      }
    }
  }

  return Array.from(players);
}

export function subscribeToEvents(
  channel: RealtimeChannel | null,
  onEvent: (event: RealtimeEvent) => void,
  options: SubscribeToEventsOptions = {},
): () => void {
  if (!channel) {
    return () => {};
  }

  let active = true;
  let lastHostSyncAt = 0;

  const pushHostSnapshot = async () => {
    if (!active || !options.getHostState) return;
    const now = Date.now();
    if (now - lastHostSyncAt < LATE_SYNC_DEBOUNCE_MS) return;

    const snapshot = options.getHostState();
    if (!snapshot.room || snapshot.room.status === 'setup') return;

    lastHostSyncAt = now;
    await broadcastEvent(channel, { type: 'CASE_OPENED', payload: snapshot.room });
    for (const turn of snapshot.turns) {
      await broadcastEvent(channel, { type: 'TURN_SUBMITTED', payload: turn });
    }
    if (snapshot.verdict) {
      await broadcastEvent(channel, { type: 'VERDICT_READY', payload: snapshot.verdict });
    }
  };

  channel.on('broadcast', { event: BROADCAST_EVENT_NAME }, ({ payload }) => {
    if (!active || !payload || typeof payload !== 'object') return;
    const event = payload as RealtimeEvent;

    if (event.type === 'SYNC_REQUEST' && options.getHostState) {
      void pushHostSnapshot();
    }

    onEvent(event);
  });

  if (options.onPresenceChange || options.getHostState) {
    const notifyPresence = () => {
      if (!active || !options.onPresenceChange) return;
      options.onPresenceChange(extractPresentPlayers(channel));
    };

    channel.on('presence', { event: 'sync' }, notifyPresence);

    channel.on<{ player?: PlayerSlot }>('presence', { event: 'join' }, ({ newPresences }) => {
      notifyPresence();
      if (
        options.getHostState &&
        newPresences.some((entry) => entry?.player === 'player2')
      ) {
        void pushHostSnapshot();
      }
    });

    channel.on('presence', { event: 'leave' }, notifyPresence);
  }

  channel.subscribe((status, err) => {
    if (!active) return;
    options.onStatusChange?.(status, err);

    if (status === 'SUBSCRIBED') {
      if (options.player) {
        void channel
          .track({
            player: options.player,
            joinedAt: new Date().toISOString(),
          })
          .catch(() => {});
      }

      if (options.player === 'player2') {
        void broadcastEvent(channel, {
          type: 'SYNC_REQUEST',
          payload: { requester: 'player2' },
        });
      }
    }
  });

  return () => {
    active = false;
  };
}

export async function leaveRoomChannel(
  channel: RealtimeChannel | null,
  client?: SupabaseClient | null,
): Promise<void> {
  if (!channel) {
    return;
  }

  try {
    await channel.untrack();
  } catch {
    // Ignore untrack failures during teardown
  }

  const targetClient = client !== undefined ? client : getSupabaseClient();
  if (targetClient) {
    try {
      await targetClient.removeChannel(channel);
      return;
    } catch {
      // Fall back to unsubscribe below
    }
  }

  try {
    await channel.unsubscribe();
  } catch {
    // Ignore teardown error
  }
}
