import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const cacheRoot = join(process.cwd(), 'node_modules', '.cache');
await mkdir(cacheRoot, { recursive: true });
const tempDir = await mkdtemp(join(cacheRoot, 'ck-judge-test-'));
const outfile = join(tempDir, 'bundle.mjs');

await build({
  stdin: {
    contents: `
      export { default as roastHandler } from './api/judge/roast.ts';
      export { default as verdictHandler } from './api/judge/verdict.ts';
      export { default as ttsHandler } from './api/judge/tts.ts';
      export { resetProviderCooldowns } from './backend/judge/_providers.ts';
      export { resetTtsState } from './backend/judge/tts.ts';
    `,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile,
});

const { roastHandler, verdictHandler, ttsHandler, resetProviderCooldowns, resetTtsState } = await import(
  pathToFileURL(outfile).href
);

const playerNames = { player1: 'Rohan', player2: 'Kabir' };
const caseText = 'Raat 2 baje kitchen ki aakhiri Maggi kisne khayi?';

const sampleTurns = [
  {
    roomId: 'room-1',
    player: 'player1',
    transcript: 'Main toh so raha tha bhai, maine Maggi dekhi bhi nahi!',
    submittedAt: '2026-12-25T00:01:00.000Z',
    judgeRoasts: [
      { player: 'player1', line: 'Rohan ki neend selective hai.' },
      { player: 'player2', line: 'Kabir bhi chup baitha hai.' },
    ],
    reactionKey: 'weak_excuse',
  },
  {
    roomId: 'room-1',
    player: 'player2',
    transcript: 'Mere haath mein sirf chammach tha, packet Rohan ke paas tha!',
    submittedAt: '2026-12-25T00:02:00.000Z',
    judgeRoasts: [
      { player: 'player1', line: 'Rohan ka blanket sus hai.' },
      { player: 'player2', line: 'Kabir ka spoon defence weak hai.' },
    ],
    reactionKey: 'contradiction',
  },
];

const KEY_VARS = [
  'GEMINI_API_KEY',
  'GEMINI_MODEL',
  'GEMINI_FALLBACK_MODEL',
  'GEMINI_TTS_MODEL',
  'GEMINI_TTS_FALLBACK_MODEL',
  'GEMINI_TTS_VOICE',
  'GROQ_API_KEY',
  'GROQ_MODEL',
  'CEREBRAS_API_KEY',
  'CEREBRAS_MODEL',
  'OPENROUTER_API_KEY',
  'OPENROUTER_MODEL',
  'LLM_PROVIDER',
  'LLM_API_KEY',
  'LLM_MODEL',
  'LLM_BASE_URL',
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

async function invoke(handlerFn, method, bodyObj, rawBody, headers = {}) {
  const headersOut = {};
  let statusCode = 200;
  let bodyOut = '';

  const res = {
    status(code) {
      statusCode = code;
      return res;
    },
    setHeader(name, value) {
      headersOut[name] = value;
    },
    json(payload) {
      bodyOut = JSON.stringify(payload);
    },
    end(raw = '') {
      bodyOut = raw;
    },
  };

  await handlerFn(
    {
      method,
      body: rawBody !== undefined ? rawBody : bodyObj,
      headers,
    },
    res,
  );

  return {
    status: statusCode,
    headers: headersOut,
    json: bodyOut ? JSON.parse(bodyOut) : null,
  };
}

let passed = 0;
async function test(name, fn) {
  resetProviderCooldowns();
  resetTtsState();
  await fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

try {
  await test('OPTIONS preflight returns 204', async () => {
    const res = await invoke(roastHandler, 'OPTIONS');
    assert.equal(res.status, 204);
  });

  await test('GET returns 405 Method Not Allowed', async () => {
    const res = await invoke(roastHandler, 'GET');
    assert.equal(res.status, 405);
  });

  await test('Invalid JSON string returns 400', async () => {
    const res = await invoke(roastHandler, 'POST', null, '{not-json');
    assert.equal(res.status, 400);
  });

  await test('Missing playerNames returns 400', async () => {
    const res = await invoke(roastHandler, 'POST', {
      caseText,
      speaker: 'player1',
      transcript: 'Test',
    });
    assert.equal(res.status, 400);
  });

  await test('Empty transcript returns 400', async () => {
    const res = await invoke(roastHandler, 'POST', {
      caseText,
      playerNames,
      speaker: 'player1',
      transcript: '   ',
      priorTurns: [],
    });
    assert.equal(res.status, 400);
  });

  await test('Overlong transcript (>220 chars) returns 400', async () => {
    const res = await invoke(roastHandler, 'POST', {
      caseText,
      playerNames,
      speaker: 'player1',
      transcript: 'a'.repeat(221),
      priorTurns: [],
    });
    assert.equal(res.status, 400);
  });

  await test('Verdict with empty turns returns 400', async () => {
    const res = await invoke(verdictHandler, 'POST', {
      caseText,
      playerNames,
      turns: [],
    });
    assert.equal(res.status, 400);
  });

  await test('Roast without API keys defaults to Roman Hinglish mock fallback (200)', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    try {
      const res = await invoke(roastHandler, 'POST', {
        caseText,
        playerNames,
        speaker: 'player1',
        transcript: 'Main toh so raha tha bhai, maine Maggi dekhi bhi nahi!',
        priorTurns: [],
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-Judge-Source'], 'fallback');
      assert.equal(res.json.roasts.length, 2);
      assert.equal(res.json.roasts[0].player, 'player1');
      assert.equal(res.json.roasts[1].player, 'player2');
      assert.ok(typeof res.json.handoffPrompt === 'string' && res.json.handoffPrompt.includes('Kabir'));
      assert.doesNotMatch(res.json.judgeLine, /[\u0900-\u097F]/);
      assert.ok(['poor_me', 'weak_excuse', 'contradiction'].includes(res.json.reactionKey));
    } finally {
      restoreEnv(snap);
    }
  });

  await test('Verdict without API keys returns Roman Hinglish mock fallback (200)', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    try {
      const res = await invoke(verdictHandler, 'POST', {
        caseText,
        playerNames,
        turns: sampleTurns,
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-Judge-Source'], 'fallback');
      assert.ok(['player1', 'player2'].includes(res.json.winner));
      assert.ok(res.json.punishment.length > 5);
      assert.equal(res.json.roasts.length, 2);
      assert.doesNotMatch(res.json.ruling, /[\u0900-\u097F]/);
      assert.ok(['verdict_win', 'verdict_lose'].includes(res.json.reactionKey));
    } finally {
      restoreEnv(snap);
    }
  });

  await test('Explicit scriptMode="devanagari" returns Devanagari fallback', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    try {
      const res = await invoke(roastHandler, 'POST', {
        caseText,
        playerNames,
        speaker: 'player2',
        transcript: 'Meri galti nahi thi',
        priorTurns: [],
        scriptMode: 'devanagari',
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
    process.env.GEMINI_FALLBACK_MODEL = 'gemini-3.5-flash-lite';
    globalThis.fetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('The operation was aborted', 'AbortError'));
        });
      });

    const start = Date.now();
    try {
      const res = await invoke(roastHandler, 'POST', {
        caseText,
        playerNames,
        speaker: 'player1',
        transcript: 'Maine sirf paani ubaala tha',
        priorTurns: [],
      });
      const elapsed = Date.now() - start;
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-Judge-Source'], 'fallback');
      assert.ok(elapsed >= 3200 && elapsed < 3950, `Expected 3200-3950ms, got ${elapsed}ms`);
    } finally {
      globalThis.fetch = prevFetch;
      restoreEnv(snap);
    }
  });

  await test('5-provider failover: Groq bad JSON + Gemini 429 + Gemini2 429 + Cerebras 503 -> OpenRouter <think> JSON succeeds & triggers cooldown', async () => {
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
        assert.equal(body.max_completion_tokens, 400);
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
                        { player: 'player1', line: 'Rohan, neend mein bhi Maggi yaad rehti hai kya?' },
                        { player: 'player2', line: 'Kabir, tumhara spoon evidence pakda gaya.' },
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
      const res = await invoke(roastHandler, 'POST', {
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
      assert.equal(res.json.roasts[0].player, 'player1');
      assert.equal(res.json.roasts[1].player, 'player2');
      assert.ok(typeof res.json.handoffPrompt === 'string' && res.json.handoffPrompt.includes('Kabir'));

      visited.length = 0;
      const res2 = await invoke(roastHandler, 'POST', {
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

  await test('Invalid Gemini winner ("Both") falls back cleanly to mockVerdict (200)', async () => {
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
                        { player: 'player1', line: 'Rohan natak band karo.' },
                        { player: 'player2', line: 'Kabir tum bhi.' },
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
      const res = await invoke(verdictHandler, 'POST', {
        caseText,
        playerNames,
        turns: sampleTurns,
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-Judge-Source'], 'fallback');
      assert.ok(['player1', 'player2'].includes(res.json.winner));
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
                        { player: 'player1', line: 'Rohan excuse weak hai.' },
                        { player: 'player2', line: 'Kabir tum bhi suspect ho.' },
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
      const ipHeaders = { 'x-real-ip': '203.0.113.99' };
      for (let i = 0; i < 20; i += 1) {
        const res = await invoke(
          roastHandler,
          'POST',
          {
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
        roastHandler,
        'POST',
        {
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

  await test('TTS OPTIONS preflight returns 204 and GET returns 405', async () => {
    const optRes = await invoke(ttsHandler, 'OPTIONS');
    assert.equal(optRes.status, 204);
    const getRes = await invoke(ttsHandler, 'GET');
    assert.equal(getRes.status, 405);
  });

  await test('TTS empty or overlong text returns 400', async () => {
    const emptyRes = await invoke(ttsHandler, 'POST', { text: '   ' });
    assert.equal(emptyRes.status, 400);
    const longRes = await invoke(ttsHandler, 'POST', { text: 'a'.repeat(451) });
    assert.equal(longRes.status, 400);
  });

  await test('TTS missing GEMINI_API_KEY returns 200 fallback:true', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    try {
      const res = await invoke(ttsHandler, 'POST', {
        text: 'Order, order! Aman ka point note ho gaya.',
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-TTS-Source'], 'fallback');
      assert.equal(res.json.fallback, true);
      assert.equal(res.json.reason, 'missing_api_key');
    } finally {
      restoreEnv(snap);
    }
  });

  await test('TTS Gemini WAV synthesis succeeds with male voice and caches repeat lines', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    const prevFetch = globalThis.fetch;
    let fetchCalls = 0;
    let requestedVoice = '';
    process.env.GEMINI_API_KEY = 'fake-gemini';

    globalThis.fetch = async (_url, init) => {
      fetchCalls += 1;
      const bodyJson = JSON.parse(String(init?.body || '{}'));
      requestedVoice = bodyJson?.generationConfig?.speechConfig?.voiceConfig?.prebuiltVoiceConfig?.voiceName || '';
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    inlineData: {
                      mimeType: 'audio/wav',
                      data: 'UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=',
                    },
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
      const first = await invoke(ttsHandler, 'POST', {
        text: 'Order, order! Rohit, aapki kya raai hai ispe?',
      });
      assert.equal(first.status, 200);
      assert.equal(first.headers['X-TTS-Source'], 'live');
      assert.equal(first.json.fallback, false);
      assert.equal(first.json.mimeType, 'audio/wav');
      assert.equal(first.json.voice, 'en-in-advisor-3');
      assert.equal(requestedVoice, 'en-in-advisor-3');
      assert.ok(typeof first.json.audioBase64 === 'string' && first.json.audioBase64.length > 10);
      assert.equal(fetchCalls, 1);

      const second = await invoke(ttsHandler, 'POST', {
        text: 'Order, order! Rohit, aapki kya raai hai ispe?',
      });
      assert.equal(second.status, 200);
      assert.equal(second.headers['X-TTS-Source'], 'cache');
      assert.equal(second.json.audioBase64, first.json.audioBase64);
      assert.equal(fetchCalls, 1);
    } finally {
      globalThis.fetch = prevFetch;
      restoreEnv(snap);
    }
  });

  await test('TTS upstream 429 on primary fails over to fallback TTS model and converts L16 PCM to WAV', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    const prevFetch = globalThis.fetch;
    const hitModels = [];
    process.env.GEMINI_API_KEY = 'fake-gemini';

    globalThis.fetch = async (url) => {
      const m = /models\/([^:]+):generateContent/.exec(String(url))?.[1] || '';
      hitModels.push(m);
      if (m === 'gemini-3.8-flash-lite-tts') {
        return new Response('rate limited', { status: 429 });
      }
      if (m === 'gemini-3.8-flash-tts') {
        return new Response('rate limited', { status: 429 });
      }
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    inlineData: {
                      mimeType: 'audio/L16;codec=pcm;rate=24000',
                      data: Buffer.from([1, 2, 3, 4]).toString('base64'),
                    },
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
      const res = await invoke(ttsHandler, 'POST', {
        text: 'Final faisla! Winner hain Aman!',
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-TTS-Source'], 'live');
      assert.equal(res.json.fallback, false);
      assert.equal(res.json.model, 'gemini-2.5-flash-preview-tts');
      assert.equal(res.json.voice, 'Orus');
      assert.equal(res.json.mimeType, 'audio/wav');
      const wavBuf = Buffer.from(res.json.audioBase64, 'base64');
      assert.equal(wavBuf.subarray(0, 4).toString('ascii'), 'RIFF');
      assert.equal(wavBuf.length, 48);
      assert.deepEqual(hitModels, [
        'gemini-3.8-flash-lite-tts',
        'gemini-3.8-flash-tts',
        'gemini-2.5-flash-preview-tts',
      ]);
    } finally {
      globalThis.fetch = prevFetch;
      restoreEnv(snap);
    }
  });

  await test('TTS all models 429 falls back cleanly to 200 fallback:true', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    const prevFetch = globalThis.fetch;
    process.env.GEMINI_API_KEY = 'fake-gemini';
    globalThis.fetch = async () => new Response('rate limited', { status: 429 });

    try {
      const res = await invoke(ttsHandler, 'POST', {
        text: 'Final faisla! Winner hain Aman!',
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-TTS-Source'], 'fallback');
      assert.equal(res.json.fallback, true);
    } finally {
      globalThis.fetch = prevFetch;
      restoreEnv(snap);
    }
  });

  console.log(`\nAll ${passed} judge tests passed.`);
} finally {
  await rm(tempDir, { recursive: true, force: true });
}
