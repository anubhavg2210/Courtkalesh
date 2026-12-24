import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const tempDir = await mkdtemp(join(tmpdir(), 'court-kalesh-test-'));
const outfile = join(tempDir, 'bundle.mjs');

await build({
  stdin: {
    contents: `
      export { handler } from './netlify/functions/judge.ts';
      export { resetProviderCooldowns } from './netlify/lib/providers.ts';
    `,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile,
});

const { handler, resetProviderCooldowns } = await import(pathToFileURL(outfile).href);

const playerNames = { player1: 'Rohan', player2: 'Kabir' };
const caseText = 'Raat 2 baje kitchen ki aakhiri Maggi kisne khayi?';

const KEY_VARS = [
  'GEMINI_API_KEY',
  'GEMINI_MODEL',
  'GEMINI_FALLBACK_MODEL',
  'GROQ_API_KEY',
  'GROQ_MODEL',
  'CEREBRAS_API_KEY',
  'CEREBRAS_MODEL',
  'OPENROUTER_API_KEY',
  'OPENROUTER_MODEL',
  'ALLOWED_ORIGIN',
];

function snapshotEnv() {
  return Object.fromEntries(KEY_VARS.map((k) => [k, process.env[k]]));
}

function clearProviderEnv() {
  for (const k of KEY_VARS) delete process.env[k];
}

function restoreEnv(snap) {
  for (const k of KEY_VARS) {
    if (snap[k] === undefined) delete process.env[k];
    else process.env[k] = snap[k];
  }
}

async function invoke(method, bodyObj, rawBody, headers = {}) {
  const res = await handler(
    {
      httpMethod: method,
      body: rawBody !== undefined ? rawBody : bodyObj ? JSON.stringify(bodyObj) : '',
      headers,
    },
    {},
  );
  return {
    status: res.statusCode,
    headers: res.headers || {},
    json: res.body ? JSON.parse(res.body) : null,
  };
}

let passed = 0;
async function test(name, fn) {
  resetProviderCooldowns();
  await fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

try {
  await test('OPTIONS preflight returns 204', async () => {
    const res = await invoke('OPTIONS');
    assert.equal(res.status, 204);
  });

  await test('GET returns 405 Method Not Allowed', async () => {
    const res = await invoke('GET');
    assert.equal(res.status, 405);
  });

  await test('Invalid JSON returns 400', async () => {
    const res = await invoke('POST', null, '{not-json');
    assert.equal(res.status, 400);
  });

  await test('Missing playerNames returns 400 (no TypeError crash)', async () => {
    const res = await invoke('POST', { action: 'roast', caseText, speaker: 'player1', transcript: 'Test' });
    assert.equal(res.status, 400);
  });

  await test('Empty transcript returns 400', async () => {
    const res = await invoke('POST', {
      action: 'roast',
      caseText,
      playerNames,
      speaker: 'player1',
      transcript: '   ',
      priorTurns: [],
    });
    assert.equal(res.status, 400);
  });

  await test('Overlong transcript (>300 chars) returns 400', async () => {
    const res = await invoke('POST', {
      action: 'roast',
      caseText,
      playerNames,
      speaker: 'player1',
      transcript: 'a'.repeat(301),
      priorTurns: [],
    });
    assert.equal(res.status, 400);
  });

  await test('Verdict with empty turns returns 400', async () => {
    const res = await invoke('POST', {
      action: 'verdict',
      caseText,
      playerNames,
      turns: [],
    });
    assert.equal(res.status, 400);
  });

  await test('Unknown action returns 400', async () => {
    const res = await invoke('POST', { action: 'unknown', caseText, playerNames });
    assert.equal(res.status, 400);
  });

  await test('Roast without API keys defaults to Hinglish mock fallback (200)', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    try {
      const res = await invoke('POST', {
        action: 'roast',
        caseText,
        playerNames,
        speaker: 'player1',
        transcript: 'Main toh so raha tha bhai, maine Maggi dekhi bhi nahi!',
        priorTurns: [],
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-Judge-Source'], 'fallback');
      assert.equal(res.json.roasts.length, 2);
      assert.equal(res.json.roasts[0].player, 'Rohan');
      assert.equal(res.json.roasts[1].player, 'Kabir');
      assert.doesNotMatch(res.json.judgeLine, /[\u0900-\u097F]/);
      assert.ok(['poor_me', 'weak_excuse', 'contradiction'].includes(res.json.reactionKey));
    } finally {
      restoreEnv(snap);
    }
  });

  await test('Verdict without API keys returns Hinglish mock fallback with exact winner (200)', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    try {
      const res = await invoke('POST', {
        action: 'verdict',
        caseText,
        playerNames,
        turns: [
          { speakerName: 'Rohan', transcript: 'Main so raha tha', judgeLine: 'Hmm' },
          { speakerName: 'Kabir', transcript: 'Mere haath mein sirf spoon tha', judgeLine: 'Sus' },
        ],
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-Judge-Source'], 'fallback');
      assert.ok(['Rohan', 'Kabir'].includes(res.json.winner));
      assert.ok(res.json.punishment.length > 5);
      assert.doesNotMatch(res.json.ruling, /[\u0900-\u097F]/);
      assert.ok(['verdict_win', 'verdict_lose'].includes(res.json.reactionKey));
    } finally {
      restoreEnv(snap);
    }
  });

  await test('Explicit language="hi" returns Devanagari fallback', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    try {
      const res = await invoke('POST', {
        action: 'roast',
        caseText,
        playerNames,
        speaker: 'player2',
        transcript: 'Meri galti nahi thi',
        priorTurns: [],
        language: 'hi',
      });
      assert.equal(res.status, 200);
      assert.match(res.json.judgeLine, /[\u0900-\u097F]/);
    } finally {
      restoreEnv(snap);
    }
  });

  await test('Slow single provider (>3.4s) triggers AbortController timeout and 200 fallback inside 4s', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    const prevFetch = globalThis.fetch;
    process.env.GEMINI_API_KEY = 'fake-gemini';
    process.env.GEMINI_FALLBACK_MODEL = 'gemini-3.5-flash-lite'; // single provider mode
    globalThis.fetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('The operation was aborted', 'AbortError'));
        });
      });

    const start = Date.now();
    try {
      const res = await invoke('POST', {
        action: 'roast',
        caseText,
        playerNames,
        speaker: 'player1',
        transcript: 'Maine sirf paani ubaala tha',
        priorTurns: [],
      });
      const elapsed = Date.now() - start;
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-Judge-Source'], 'fallback');
      assert.ok(elapsed >= 3200 && elapsed < 3900, `Expected 3200-3900ms, got ${elapsed}ms`);
    } finally {
      globalThis.fetch = prevFetch;
      restoreEnv(snap);
    }
  });

  await test('5-provider failover: Groq bad JSON + Gemini 429 + Gemini2 429 + Cerebras 503 -> OpenRouter <think> JSON succeeds', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    const prevFetch = globalThis.fetch;
    process.env.GEMINI_API_KEY = 'fake-gemini';
    process.env.GROQ_API_KEY = 'fake-groq';
    process.env.CEREBRAS_API_KEY = 'fake-cerebras';
    process.env.OPENROUTER_API_KEY = 'fake-openrouter';

    const visited = [];
    globalThis.fetch = async (url, init) => {
      const u = String(url);
      const body = JSON.parse(init.body);
      if (u.includes('api.groq.com')) {
        visited.push('groq');
        return new Response(
          JSON.stringify({ choices: [{ message: { content: 'not valid json at all' } }] }),
          { status: 200 },
        );
      }
      if (u.includes('gemini-3.5-flash-lite')) {
        visited.push('gemini-primary');
        assert.equal(body.generationConfig.thinkingConfig.thinkingLevel, 'MINIMAL');
        return new Response('rate limit', { status: 429 });
      }
      if (u.includes('gemini-3.1-flash-lite')) {
        visited.push('gemini-secondary');
        assert.equal(body.generationConfig.thinkingConfig.thinkingLevel, 'MINIMAL');
        return new Response('rate limit', { status: 429 });
      }
      if (u.includes('api.cerebras.ai')) {
        visited.push('cerebras');
        assert.equal(body.max_completion_tokens, 360);
        return new Response('overloaded', { status: 503 });
      }
      if (u.includes('openrouter.ai')) {
        visited.push('openrouter');
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content:
                    '<think>analyzing Hinglish dispute</think>\n```json\n' +
                    JSON.stringify({
                      roasts: [
                        { player: 'rohan', text: 'Rohan, neend mein bhi Maggi yaad rehti hai kya?' },
                        { player: 'kabir', text: 'Kabir, tumhara spoon evidence pakda gaya.' },
                      ],
                      judgeLine: 'Court mein jhooth ki smell aa rahi hai!',
                      reactionKey: 'contradiction',
                    }) +
                    '\n```',
                },
              },
            ],
          }),
          { status: 200 },
        );
      }
      throw new Error(`Unexpected URL ${u}`);
    };

    try {
      const res = await invoke('POST', {
        action: 'roast',
        caseText,
        playerNames,
        speaker: 'player1',
        transcript: 'Main so raha tha!',
        priorTurns: [],
      });
      assert.deepEqual(visited, [
        'groq',
        'gemini-primary',
        'gemini-secondary',
        'cerebras',
        'openrouter',
      ]);
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-Judge-Source'], 'live');
      assert.equal(res.headers['X-Judge-Provider'], 'openrouter:openrouter/free');
      assert.equal(res.json.roasts[0].player, 'Rohan');
      assert.equal(res.json.roasts[1].player, 'Kabir');

      // Circuit-breaker check: next call should skip cooled-down providers and jump straight to OpenRouter
      visited.length = 0;
      const res2 = await invoke('POST', {
        action: 'roast',
        caseText,
        playerNames,
        speaker: 'player2',
        transcript: 'Main bahar gaya tha!',
        priorTurns: [],
      });
      assert.deepEqual(visited, ['openrouter']);
      assert.equal(res2.headers['X-Judge-Source'], 'live');
    } finally {
      globalThis.fetch = prevFetch;
      restoreEnv(snap);
    }
  });

  await test('Invalid Gemini winner ("Both") falls back cleanly to exact player name', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    const prevFetch = globalThis.fetch;
    process.env.GEMINI_API_KEY = 'fake-gemini';
    process.env.GEMINI_FALLBACK_MODEL = 'gemini-3.5-flash-lite';
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      winner: 'Both',
                      ruling: 'Dono guilty hain.',
                      punishment: 'Chai banao.',
                      roasts: [
                        { player: 'Rohan', text: 'Rohan natak band karo.' },
                        { player: 'Kabir', text: 'Kabir tum bhi.' },
                      ],
                      reactionKey: 'verdict_win',
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200 },
      );

    try {
      const res = await invoke('POST', {
        action: 'verdict',
        caseText,
        playerNames,
        turns: [{ speakerName: 'Rohan', transcript: 'Test', judgeLine: 'Ok' }],
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-Judge-Source'], 'fallback');
      assert.ok(['Rohan', 'Kabir'].includes(res.json.winner));
    } finally {
      globalThis.fetch = prevFetch;
      restoreEnv(snap);
    }
  });

  await test('Per-IP rate limiter returns 200 mockJudge fallback after 20 requests/min without calling LLM', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    const prevFetch = globalThis.fetch;
    let fetchCalls = 0;
    process.env.GEMINI_API_KEY = 'fake-gemini';
    globalThis.fetch = async () => {
      fetchCalls += 1;
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      roasts: [
                        { player: 'Rohan', text: 'Rohan excuse weak hai.' },
                        { player: 'Kabir', text: 'Kabir tum bhi suspect ho.' },
                      ],
                      judgeLine: 'Live judge line.',
                      reactionKey: 'weak_excuse',
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200 },
      );
    };

    try {
      const ipHeaders = { 'x-nf-client-connection-ip': '203.0.113.99' };
      for (let i = 0; i < 20; i += 1) {
        const res = await invoke(
          'POST',
          {
            action: 'roast',
            caseText,
            playerNames,
            speaker: 'player1',
            transcript: `Statement ${i}`,
            priorTurns: [],
          },
          undefined,
          ipHeaders,
        );
        assert.equal(res.headers['X-Judge-Source'], 'live');
      }
      assert.equal(fetchCalls, 20);

      const throttled = await invoke(
        'POST',
        {
          action: 'roast',
          caseText,
          playerNames,
          speaker: 'player1',
          transcript: 'Spam request 21',
          priorTurns: [],
        },
        undefined,
        ipHeaders,
      );
      assert.equal(throttled.status, 200);
      assert.equal(throttled.headers['X-Judge-Source'], 'fallback');
      assert.equal(throttled.headers['X-Judge-Provider'], 'rate-limit');
      assert.equal(fetchCalls, 20);
    } finally {
      globalThis.fetch = prevFetch;
      restoreEnv(snap);
    }
  });

  console.log(`\nAll ${passed} tests passed.`);
} finally {
  await rm(tempDir, { recursive: true, force: true });
}
