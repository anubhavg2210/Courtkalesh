import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import { build } from 'esbuild';

const cacheRoot = join(process.cwd(), 'node_modules', '.cache');
await mkdir(cacheRoot, { recursive: true });
const tempDir = await mkdtemp(join(cacheRoot, 'ck-realtime-'));
const outfile = join(tempDir, 'realtime.mjs');

await build({
  entryPoints: ['frontend/src/lib/realtime.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  outfile,
});

const {
  isRealtimeConfigured,
  generateJoinCode,
  normalizeJoinCode,
  isValidJoinCode,
  getRoomChannelName,
  joinRoomChannel,
  broadcastRealtimeEvent,
  subscribeToRealtimeEvents,
  leaveRoomChannel,
} = await import(pathToFileURL(outfile).href);

function createMockHub() {
  const channels = new Set();

  function makeClient(clientId) {
    return {
      removed: [],
      channel(topic, options) {
        const broadcastListeners = [];
        const presenceListeners = { sync: [], join: [], leave: [] };
        let currentPresence = null;
        let subscribeCb = null;

        const ch = {
          topic,
          options,
          clientId,
          on(type, filter, cb) {
            if (type === 'broadcast') {
              broadcastListeners.push({ event: filter.event, cb });
            } else if (type === 'presence' && presenceListeners[filter.event]) {
              presenceListeners[filter.event].push(cb);
            }
            return ch;
          },
          subscribe(cb) {
            subscribeCb = cb;
            channels.add(ch);
            queueMicrotask(() => {
              cb?.('SUBSCRIBED');
            });
            return ch;
          },
          async send(msg) {
            for (const peer of channels) {
              if (peer.topic !== topic) continue;
              if (peer === ch && !options?.config?.broadcast?.self) continue;
              peer._deliverBroadcast(msg.event, msg.payload);
            }
            return 'ok';
          },
          async track(payload) {
            currentPresence = payload;
            const key = options?.config?.presence?.key || clientId;
            for (const peer of channels) {
              if (peer.topic !== topic) continue;
              peer._deliverPresenceJoin(key, [payload]);
            }
            return 'ok';
          },
          async untrack() {
            if (!currentPresence) return 'ok';
            const left = currentPresence;
            currentPresence = null;
            const key = options?.config?.presence?.key || clientId;
            for (const peer of channels) {
              if (peer.topic !== topic || peer === ch) continue;
              peer._deliverPresenceLeave(key, [left]);
            }
            return 'ok';
          },
          presenceState() {
            const state = {};
            for (const peer of channels) {
              if (peer.topic !== topic) continue;
              const p = peer._getPresence();
              if (p) state[p.key] = [p.payload];
            }
            return state;
          },
          async unsubscribe() {
            channels.delete(ch);
            subscribeCb?.('CLOSED');
            return 'ok';
          },
          _getPresence() {
            if (!currentPresence) return null;
            return {
              key: options?.config?.presence?.key || clientId,
              payload: currentPresence,
            };
          },
          _deliverBroadcast(eventName, payload) {
            for (const l of broadcastListeners) {
              if (l.event === eventName) {
                l.cb({ type: 'broadcast', event: eventName, payload });
              }
            }
          },
          _deliverPresenceJoin(key, newPresences) {
            for (const cb of presenceListeners.join) cb({ key, newPresences });
            for (const cb of presenceListeners.sync) cb();
          },
          _deliverPresenceLeave(key, leftPresences) {
            for (const cb of presenceListeners.leave) cb({ key, leftPresences });
            for (const cb of presenceListeners.sync) cb();
          },
        };
        return ch;
      },
      async removeChannel(ch) {
        this.removed.push(ch.topic);
        await ch.unsubscribe();
        return 'ok';
      },
    };
  }

  return { makeClient };
}

async function waitUntil(predicate, timeoutMs = 4000, label = 'condition') {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (predicate()) return;
    await new Promise((r) => setTimeout(r, 25));
  }
  throw new Error(`Timed out waiting for ${label}`);
}

const sampleRoom = {
  id: 'room-1',
  joinCode: 'KLSH',
  status: 'p1_turn',
  player1Name: 'Rohan',
  player2Name: 'Kabir',
  currentTurn: 'player1',
  caseText: 'Last Maggi kisne khayi?',
  createdAt: '2026-12-25T00:00:00.000Z',
};

const sampleTurn1 = {
  roomId: 'room-1',
  player: 'player1',
  transcript: 'Main toh so raha tha bhai!',
  submittedAt: '2026-12-25T00:01:00.000Z',
  judgeRoasts: [
    { player: 'player1', line: 'Rohan, CCTV dekh le kya?' },
    { player: 'player2', line: 'Kabir, tum bhi ready raho.' },
  ],
  reactionKey: 'weak_excuse',
  judgeLine: 'Rohan ki neend badi selective hai.',
};

const sampleVerdict = {
  roomId: 'room-1',
  winner: 'player2',
  ruling: 'Rohan ke haath mein masala packet mila.',
  punishment: 'Rohan sabke liye adrak wali chai banayega.',
  roasts: [
    { player: 'player1', line: 'Rohan chai chadhayo.' },
    { player: 'player2', line: 'Kabir jeeta, par zyada mat udo.' },
  ],
  reactionKey: 'verdict_win',
  createdAt: '2026-12-25T00:02:00.000Z',
};

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

try {
  await test('isRealtimeConfigured returns false safely without env vars and returns disabled handle', async () => {
    const prevUrl = process.env.VITE_SUPABASE_URL;
    const prevKey = process.env.VITE_SUPABASE_ANON_KEY;
    delete process.env.VITE_SUPABASE_URL;
    delete process.env.VITE_SUPABASE_ANON_KEY;

    try {
      assert.equal(isRealtimeConfigured(), false);
      const statuses = [];
      const disabledHandle = joinRoomChannel('KLSH', {
        client: null,
        onStatusChange: (s) => statuses.push(s),
      });
      assert.equal(disabledHandle.isEnabled, false);
      assert.equal(disabledHandle.channelName, 'court-kalesh:KLSH');
      assert.deepEqual(statuses, ['disabled']);
      assert.equal(await broadcastRealtimeEvent(disabledHandle, { type: 'GAME_RESET' }), false);
      await leaveRoomChannel(disabledHandle);
    } finally {
      if (prevUrl !== undefined) process.env.VITE_SUPABASE_URL = prevUrl;
      if (prevKey !== undefined) process.env.VITE_SUPABASE_ANON_KEY = prevKey;
    }
  });

  await test('generateJoinCode and normalizeJoinCode enforce 4-digit numeric and 4-char codes', async () => {
    for (let i = 0; i < 20; i += 1) {
      const code = generateJoinCode();
      assert.match(code, /^[0-9]{4}$/);
      assert.equal(isValidJoinCode(code), true);
    }
    assert.equal(normalizeJoinCode(' 48-2 9x '), '4829');
    assert.equal(normalizeJoinCode(' kl-s h99 '), 'KLSH');
    assert.equal(getRoomChannelName(' 4829 '), 'court-kalesh:4829');
    assert.equal(isValidJoinCode('ab'), false);
  });

  await test('Host lobby syncs ROOM_CREATED before CASE_OPENED when Guest joins early', async () => {
    const hub = createMockHub();
    const hostClient = hub.makeClient('host');
    const guestClient = hub.makeClient('guest');

    const lobbySnapshot = {
      lobby: { joinCode: '4829', roomTag: 'Room 302' },
      room: null,
      turns: [],
      verdict: null,
    };

    const guestEvents = [];
    const hostEvents = [];
    let hostSubscribed = false;

    const hostHandle = joinRoomChannel('4829', {
      client: hostClient,
      presenceKey: 'p1',
      playerSlot: 'player1',
      displayName: 'Host',
      getHostState: () => lobbySnapshot,
      onEvent: (e) => hostEvents.push(e),
      onStatusChange: (status) => {
        if (status === 'subscribed') hostSubscribed = true;
      },
    });
    await waitUntil(() => hostSubscribed, 2000, 'lobby host subscribed');

    const guestHandle = joinRoomChannel('4829', {
      client: guestClient,
      presenceKey: 'p2',
      playerSlot: 'player2',
      displayName: 'Rohit',
      avatarId: 'chai_witness',
      onEvent: (e) => guestEvents.push(e),
    });

    await waitUntil(
      () => guestEvents.some((e) => e.type === 'ROOM_CREATED' && e.payload.roomTag === 'Room 302'),
      2000,
      'guest received ROOM_CREATED lobby info',
    );

    await broadcastRealtimeEvent(guestHandle, {
      type: 'PARTICIPANT_UPDATED',
      payload: { playerSlot: 'player2', displayName: 'Vikram', avatarId: 'circuit' },
    });

    await waitUntil(
      () =>
        hostEvents.some(
          (e) =>
            e.type === 'PARTICIPANT_UPDATED' &&
            e.payload.displayName === 'Vikram' &&
            e.payload.avatarId === 'circuit',
        ),
      2000,
      'host received guest name and avatar after connecting',
    );

    await leaveRoomChannel(guestHandle);
    await leaveRoomChannel(hostHandle);
  });

  await test('Two clients exchange CASE_OPENED, TURN_SUBMITTED, VERDICT_READY, SYNC_REQUEST, and GAME_RESET + late-joiner sync', async () => {
    const hub = createMockHub();
    const hostClient = hub.makeClient('host');
    const guestClient = hub.makeClient('guest');

    const hostSnapshot = {
      room: { ...sampleRoom, status: 'p2_turn', currentTurn: 'player2' },
      turns: [sampleTurn1],
      verdict: null,
    };

    const hostEvents = [];
    const guestEvents = [];
    const hostPresent = [];

    let hostSubscribed = false;
    const hostChannel = joinRoomChannel(' klsh ', {
      client: hostClient,
      presenceKey: 'p1',
      playerSlot: 'player1',
      displayName: 'Rohan',
      getHostState: () => hostSnapshot,
      onEvent: (e) => hostEvents.push(e),
      onPresenceSync: (players) => hostPresent.push(players),
      onStatusChange: (status) => {
        if (status === 'subscribed') hostSubscribed = true;
      },
    });
    assert.equal(hostChannel.channelName, 'court-kalesh:KLSH');
    assert.equal(hostChannel.isEnabled, true);
    await waitUntil(() => hostSubscribed, 2000, 'host subscribed');

    // Late joiner (Player 2) connects AFTER Host already opened court & Turn 1 finished
    const guestChannel = joinRoomChannel('KLSH', {
      client: guestClient,
      presenceKey: 'p2',
      playerSlot: 'player2',
      displayName: 'Kabir',
    });
    const unsubscribeGuest = subscribeToRealtimeEvents(guestChannel, (e) => guestEvents.push(e));

    await waitUntil(
      () =>
        hostEvents.some((e) => e.type === 'SYNC_REQUEST') &&
        guestEvents.some((e) => e.type === 'CASE_OPENED') &&
        guestEvents.some((e) => e.type === 'TURN_SUBMITTED'),
      2000,
      'late-joiner state sync',
    );

    assert.ok(
      hostPresent.some((list) => list.some((participant) => participant.playerSlot === 'player2')),
    );

    // Exchange VERDICT_REQUESTED, VERDICT_READY & GAME_RESET
    assert.equal(
      await broadcastRealtimeEvent(guestChannel, {
        type: 'VERDICT_REQUESTED',
        payload: { requestedBy: 'player2' },
      }),
      true,
    );
    assert.equal(
      await broadcastRealtimeEvent(hostChannel, { type: 'VERDICT_READY', payload: sampleVerdict }),
      true,
    );
    assert.equal(await broadcastRealtimeEvent(guestChannel, { type: 'GAME_RESET' }), true);

    await waitUntil(
      () =>
        hostEvents.some(
          (e) => e.type === 'VERDICT_REQUESTED' && e.payload.requestedBy === 'player2',
        ) &&
        guestEvents.some((e) => e.type === 'VERDICT_READY') &&
        hostEvents.some((e) => e.type === 'GAME_RESET'),
      2000,
      'verdict and reset events',
    );

    unsubscribeGuest();
    await leaveRoomChannel(guestChannel);
    await leaveRoomChannel(hostChannel);
    assert.deepEqual(guestClient.removed, ['court-kalesh:KLSH']);
    assert.deepEqual(hostClient.removed, ['court-kalesh:KLSH']);
  });

  // Live Supabase smoke check if credentials exist in env
  const liveUrl = process.env.VITE_SUPABASE_URL?.trim();
  const liveKey = process.env.VITE_SUPABASE_ANON_KEY?.trim();

  if (liveUrl && liveKey) {
    await test('LIVE Supabase two-client Broadcast + Presence + late-joiner sync', async () => {
      const code = generateJoinCode();
      const c1 = createClient(liveUrl, liveKey);
      const c2 = createClient(liveUrl, liveKey);

      const hostEvents = [];
      const guestEvents = [];
      let hostReady = false;

      const hostSnapshot = {
        room: { ...sampleRoom, joinCode: code, status: 'p2_turn', currentTurn: 'player2' },
        turns: [sampleTurn1],
        verdict: null,
      };

      const ch1 = joinRoomChannel(code, {
        client: c1,
        presenceKey: 'host-p1',
        playerSlot: 'player1',
        displayName: 'Rohan',
        getHostState: () => hostSnapshot,
        onEvent: (e) => hostEvents.push(e),
        onStatusChange: (status) => {
          if (status === 'subscribed') hostReady = true;
        },
      });
      await waitUntil(() => hostReady, 8000, 'live host subscribe');

      const ch2 = joinRoomChannel(code, {
        client: c2,
        presenceKey: 'guest-p2',
        playerSlot: 'player2',
        displayName: 'Kabir',
        onEvent: (e) => guestEvents.push(e),
      });

      await waitUntil(
        () =>
          hostEvents.some((e) => e.type === 'SYNC_REQUEST') &&
          guestEvents.some((e) => e.type === 'CASE_OPENED') &&
          guestEvents.some((e) => e.type === 'TURN_SUBMITTED'),
        8000,
        'live late-joiner sync',
      );

      await broadcastRealtimeEvent(ch1, { type: 'VERDICT_READY', payload: sampleVerdict });
      await broadcastRealtimeEvent(ch2, { type: 'GAME_RESET' });

      await waitUntil(
        () =>
          guestEvents.some((e) => e.type === 'VERDICT_READY') &&
          hostEvents.some((e) => e.type === 'GAME_RESET'),
        8000,
        'live verdict and reset',
      );

      await leaveRoomChannel(ch2);
      await leaveRoomChannel(ch1);
      await c2.realtime?.disconnect?.();
      await c1.realtime?.disconnect?.();
    });
  } else {
    console.log(
      'SKIPPED: Live Supabase test (run with node --env-file=.env scripts/test-realtime.mjs to verify live WebSocket sync)',
    );
  }

  console.log(`\nAll ${passed} realtime tests passed.`);
} finally {
  await rm(tempDir, { recursive: true, force: true });
}
