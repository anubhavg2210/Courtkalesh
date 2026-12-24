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
  entryPoints: ['src/lib/realtime.ts'],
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
  createRoomChannel,
  broadcastEvent,
  subscribeToEvents,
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
  language: 'hi-en',
  createdAt: '2026-12-25T00:00:00.000Z',
};

const sampleTurn1 = {
  roomId: 'room-1',
  player: 'player1',
  speakerName: 'Rohan',
  transcript: 'Main toh so raha tha bhai!',
  submittedAt: '2026-12-25T00:01:00.000Z',
  judgeLine: 'Rohan ki neend badi selective hai.',
  roasts: [
    { player: 'Rohan', text: 'Rohan, CCTV dekh le kya?' },
    { player: 'Kabir', text: 'Kabir, tum bhi ready raho.' },
  ],
  reactionKey: 'weak_excuse',
};

const sampleVerdict = {
  roomId: 'room-1',
  winner: 'Kabir',
  ruling: 'Rohan ke haath mein masala packet mila.',
  punishment: 'Rohan sabke liye adrak wali chai banayega.',
  roasts: [
    { player: 'Kabir', text: 'Kabir jeeta, par zyada mat udo.' },
    { player: 'Rohan', text: 'Rohan chai chadhayo.' },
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
  await test('isRealtimeConfigured returns false safely without env vars', async () => {
    const prevUrl = process.env.VITE_SUPABASE_URL;
    const prevKey = process.env.VITE_SUPABASE_ANON_KEY;
    delete process.env.VITE_SUPABASE_URL;
    delete process.env.VITE_SUPABASE_ANON_KEY;

    try {
      assert.equal(isRealtimeConfigured(), false);
      assert.equal(createRoomChannel('KLSH'), null);
      assert.equal(await broadcastEvent(null, { type: 'GAME_RESET' }), false);
      await leaveRoomChannel(null);
    } finally {
      if (prevUrl !== undefined) process.env.VITE_SUPABASE_URL = prevUrl;
      if (prevKey !== undefined) process.env.VITE_SUPABASE_ANON_KEY = prevKey;
    }
  });

  await test('generateJoinCode and normalizeJoinCode enforce 4-char uppercase codes', async () => {
    for (let i = 0; i < 20; i += 1) {
      const code = generateJoinCode();
      assert.match(code, /^[A-Z]{4}$/);
      assert.equal(isValidJoinCode(code), true);
    }
    assert.equal(normalizeJoinCode(' kl-s h99 '), 'KLSH');
    assert.equal(isValidJoinCode('ab'), false);
  });

  await test('Two clients exchange CASE_OPENED, TURN_SUBMITTED, VERDICT_READY, SYNC_REQUEST, and GAME_RESET + late-joiner sync', async () => {
    const hub = createMockHub();
    const hostClient = hub.makeClient('host');
    const guestClient = hub.makeClient('guest');

    let hostSnapshot = {
      room: { ...sampleRoom, status: 'p2_turn', currentTurn: 'player2' },
      turns: [sampleTurn1],
      verdict: null,
    };

    const hostEvents = [];
    const guestEvents = [];
    const hostPresent = [];

    const hostChannel = createRoomChannel(' klsh ', { client: hostClient, presenceKey: 'p1' });
    assert.equal(hostChannel.topic, 'court-kalesh:KLSH');
    assert.deepEqual(hostChannel.options.config.broadcast, { self: false, ack: true });

    let hostSubscribed = false;
    subscribeToEvents(hostChannel, (e) => hostEvents.push(e), {
      player: 'player1',
      getHostState: () => hostSnapshot,
      onPresenceChange: (players) => hostPresent.push(players),
      onStatusChange: (status) => {
        if (status === 'SUBSCRIBED') hostSubscribed = true;
      },
    });
    await waitUntil(() => hostSubscribed, 2000, 'host subscribed');

    // Late joiner (Player 2) connects AFTER Host already opened court & Turn 1 finished
    const guestChannel = createRoomChannel('KLSH', { client: guestClient, presenceKey: 'p2' });
    subscribeToEvents(guestChannel, (e) => guestEvents.push(e), {
      player: 'player2',
    });

    await waitUntil(
      () =>
        hostEvents.some((e) => e.type === 'SYNC_REQUEST') &&
        guestEvents.some((e) => e.type === 'CASE_OPENED') &&
        guestEvents.some((e) => e.type === 'TURN_SUBMITTED'),
      2000,
      'late-joiner state sync',
    );

    assert.ok(hostPresent.some((list) => list.includes('player2')));

    // Exchange VERDICT_READY & GAME_RESET
    assert.equal(
      await broadcastEvent(hostChannel, { type: 'VERDICT_READY', payload: sampleVerdict }),
      true,
    );
    assert.equal(await broadcastEvent(guestChannel, { type: 'GAME_RESET' }), true);

    await waitUntil(
      () =>
        guestEvents.some((e) => e.type === 'VERDICT_READY') &&
        hostEvents.some((e) => e.type === 'GAME_RESET'),
      2000,
      'verdict and reset events',
    );

    await leaveRoomChannel(guestChannel, guestClient);
    await leaveRoomChannel(hostChannel, hostClient);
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

      const ch1 = createRoomChannel(code, { client: c1, presenceKey: 'host-p1' });
      const ch2 = createRoomChannel(code, { client: c2, presenceKey: 'guest-p2' });

      subscribeToEvents(ch1, (e) => hostEvents.push(e), {
        player: 'player1',
        getHostState: () => hostSnapshot,
        onStatusChange: (status) => {
          if (status === 'SUBSCRIBED') hostReady = true;
        },
      });
      await waitUntil(() => hostReady, 8000, 'live host subscribe');

      subscribeToEvents(ch2, (e) => guestEvents.push(e), {
        player: 'player2',
      });

      await waitUntil(
        () =>
          hostEvents.some((e) => e.type === 'SYNC_REQUEST') &&
          guestEvents.some((e) => e.type === 'CASE_OPENED') &&
          guestEvents.some((e) => e.type === 'TURN_SUBMITTED'),
        8000,
        'live late-joiner sync',
      );

      await broadcastEvent(ch1, { type: 'VERDICT_READY', payload: sampleVerdict });
      await broadcastEvent(ch2, { type: 'GAME_RESET' });

      await waitUntil(
        () =>
          guestEvents.some((e) => e.type === 'VERDICT_READY') &&
          hostEvents.some((e) => e.type === 'GAME_RESET'),
        8000,
        'live verdict and reset',
      );

      await leaveRoomChannel(ch2, c2);
      await leaveRoomChannel(ch1, c1);
      await c2.realtime?.disconnect?.();
      await c1.realtime?.disconnect?.();
    });
  } else {
    console.log(
      'SKIPPED: Live Supabase test (set VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in .env to verify live WebSocket sync)',
    );
  }

  console.log(`\nAll ${passed} realtime tests passed.`);
} finally {
  await rm(tempDir, { recursive: true, force: true });
}
