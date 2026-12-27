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
      export { default as polishHandler } from './api/judge/polish.ts';
      export { resetProviderCooldowns } from './backend/judge/_providers.ts';
      export {
        resetTtsState,
        setEdgeTtsSynthesizerForTest,
        setPiperTtsSynthesizerForTest,
      } from './backend/judge/tts.ts';
      export {
        cleanSpokenHinglishSentence,
        prepareEdgeHinglishText,
        prepareGeminiHinglishText,
        preparePiperHinglishText,
      } from './shared/hinglishSpeech.ts';
      export {
        PLAYER_AVATARS,
        isPlayerAvatarId,
      } from './shared/avatars.ts';
      export {
        JUDGE_PERSONAS,
        buildJudgeCourtOpenLine,
        buildJudgeVerdictSpeechLine,
      } from './shared/judges.ts';
      export { getMockRoast } from './shared/mockJudge.ts';
      export { getMockVerdict } from './shared/mockJudge.ts';
      export { buildTurnVoiceSpeech } from './frontend/src/lib/turnSpeech.ts';
      export { formatJudgeSpeechText } from './frontend/src/lib/speech.ts';
      export { playMemeAudio, duckMemeAudio, stopMemeAudio } from './frontend/src/lib/memeMap.ts';
    `,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  outfile,
});

const {
  roastHandler,
  verdictHandler,
  ttsHandler,
  polishHandler,
  resetProviderCooldowns,
  resetTtsState,
  setEdgeTtsSynthesizerForTest,
  setPiperTtsSynthesizerForTest,
  cleanSpokenHinglishSentence,
  prepareEdgeHinglishText,
  prepareGeminiHinglishText,
  preparePiperHinglishText,
  PLAYER_AVATARS,
  isPlayerAvatarId,
  JUDGE_PERSONAS,
  buildJudgeCourtOpenLine,
  buildJudgeVerdictSpeechLine,
  getMockRoast,
  getMockVerdict,
  buildTurnVoiceSpeech,
  formatJudgeSpeechText,
  playMemeAudio,
  duckMemeAudio,
  stopMemeAudio,
} = await import(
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
  'TTS_PROVIDER_ORDER',
  'DISABLE_LOCAL_PIPER',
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
  process.env.DISABLE_LOCAL_PIPER = '1';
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
  await test('Mock verdict uses grammatical, case-grounded Hinglish', async () => {
    const verdict = getMockVerdict({
      caseText: 'Chips packet kisne khatam kiya?',
      playerNames: { player1: 'Aman', player2: 'Rohit' },
      turns: [
        {
          roomId: 'room-verdict',
          player: 'player1',
          transcript: 'Maine bas 2 minute ke liye chips liye the, packet pehle se khula tha.',
          submittedAt: '2026-12-25T00:00:00.000Z',
          judgeRoasts: [],
          reactionKey: 'weak_excuse',
        },
        {
          roomId: 'room-verdict',
          player: 'player2',
          transcript: 'Packet sealed tha. Maine photo bhi li thi.',
          submittedAt: '2026-12-25T00:01:00.000Z',
          judgeRoasts: [],
          reactionKey: 'contradiction',
        },
      ],
    });
    assert.match(verdict.ruling, /^Adalat ka faisla:/);
    assert.match(verdict.ruling.toLowerCase(), /chips|packet|bayaan|daleel/);
    assert.doesNotMatch(verdict.ruling.toLowerCase(), /win karta|crime|2025/);
    assert.ok(verdict.punishment.length > 0);
  });

  await test('Hindi speech text pronounces Hinglish court words and preserves player names', async () => {
    const spoken = formatJudgeSpeechText(
      'Bina, adalat ka faisla: aap jeet gaye. AC remote aapki zimmedari hai.',
      'hi-IN',
      ['Bina'],
    );
    assert.match(spoken, /^Bina,/);
    assert.match(spoken, /अदालत का फैसला/);
    assert.match(spoken, /आप जीत गए/);
    assert.match(spoken, /AC/);
    assert.match(spoken, /ज़िम्मेदारी/);
  });

  await test('Meme audio ducks under Judge Kalesh speech', async () => {
    const previousWindow = globalThis.window;
    const previousAudio = globalThis.Audio;
    let latestAudio;
    class FakeAudio {
      constructor(path) {
        this.path = path;
        this.volume = 1;
        this.currentTime = 0;
        this.paused = false;
        latestAudio = this;
      }
      addEventListener() {}
      play() { this.paused = false; return Promise.resolve(); }
      pause() { this.paused = true; }
    }
    globalThis.window = { setTimeout, clearTimeout };
    globalThis.Audio = FakeAudio;
    try {
      playMemeAudio('/memes/test.mp3', 0.8, false);
      assert.equal(latestAudio.volume, 0.8);
      duckMemeAudio();
      assert.ok(Math.abs(latestAudio.volume - 0.096) < 0.001);
      stopMemeAudio();
      assert.equal(latestAudio.paused, true);
    } finally {
      stopMemeAudio();
      globalThis.window = previousWindow;
      globalThis.Audio = previousAudio;
    }
  });

  await test('Mock handoff asks a court-style question grounded in the current chips claim', async () => {
    const request = {
      caseText: 'Chips packet kisne khatam kiya?',
      playerNames: { player1: 'Aman', player2: 'Rohit' },
      speaker: 'player1',
      transcript: 'Maine bas 2 minute ke liye chips liye the, packet toh pehle se khula tha.',
      priorTurns: [],
    };
    const response = getMockRoast(request, 'roman');
    const currentRoast = response.roasts.find((roast) => roast.player === 'player1')?.line ?? '';
    assert.match(currentRoast.toLowerCase(), /2 minute|packet/);
    assert.match(currentRoast.toLowerCase(), /court|adalat|order|katghare|record|saboot/);
    assert.match(response.handoffPrompt ?? '', /Rohit/);
    assert.match(response.handoffPrompt ?? '', /\?/);
    assert.match((response.handoffPrompt ?? '').toLowerCase(), /chips|packet|minute/);
    assert.match((response.handoffPrompt ?? '').toLowerCase(), /adalat|katghare|saboot|jirah/);
  });

  await test('Mock handoff uses Maggi anchor (not chips packet) for Maggi ka packet cases', async () => {
    const response = getMockRoast({
      caseText: 'Raat 2 baje aakhiri Maggi ka packet kiske pet mein gaya?',
      playerNames: { player1: 'Aman', player2: 'Rohit' },
      speaker: 'player1',
      transcript: 'Rohit ne meri maggi kha li.',
      priorTurns: [],
    }, 'roman');
    assert.doesNotMatch((response.handoffPrompt ?? '').toLowerCase(), /chips/);
    assert.match((response.handoffPrompt ?? '').toLowerCase(), /maggi/);
  });

  await test('Mock handoff uses prior plate evidence when challenging a denial', async () => {
    const request = {
      caseText: 'Sink mein plate kisne chhodi?',
      playerNames: { player1: 'Aman', player2: 'Rohit' },
      speaker: 'player1',
      transcript: 'Maine bartan use hi nahi kiye.',
      priorTurns: [
        {
          roomId: 'room-plate',
          player: 'player1',
          transcript: 'Meri plate abhi sink mein rakhi hai.',
          submittedAt: '2026-12-25T00:00:00.000Z',
          judgeRoasts: [
            { player: 'player1', line: 'Aman ka plate point record par hai.' },
            { player: 'player2', line: 'Rohit abhi apni baari ka wait kar raha hai.' },
          ],
          reactionKey: 'weak_excuse',
        },
      ],
    };
    const response = getMockRoast(request, 'roman');
    assert.equal(response.reactionKey, 'contradiction');
    assert.match(response.handoffPrompt ?? '', /Rohit/);
    assert.match(response.handoffPrompt ?? '', /\?/);
    assert.match((response.handoffPrompt ?? '').toLowerCase(), /plate|sink/);
    assert.match((response.handoffPrompt ?? '').toLowerCase(), /pehle|record|bayaan|adalat|katghare|jirah/);
  });

  await test('Mock follow-up changes with the new claim and keeps the case detail in the question', async () => {
    const first = getMockRoast({
      caseText: 'AC ka bill kaun dega?',
      playerNames: { player1: 'Aman', player2: 'Rohit' },
      speaker: 'player1',
      transcript: 'AC 18 degree par chala tha, bill aadha mera nahi.',
      priorTurns: [],
    }).handoffPrompt;
    const second = getMockRoast({
      caseText: 'AC ka bill kaun dega?',
      playerNames: { player1: 'Aman', player2: 'Rohit' },
      speaker: 'player1',
      transcript: 'Remote mere paas tha, par temperature 24 degree tha.',
      priorTurns: [],
    }).handoffPrompt;
    assert.match(first ?? '', /Rohit/);
    assert.match(second ?? '', /Rohit/);
    assert.match(first ?? '', /\?/);
    assert.match(second ?? '', /\?/);
    assert.notEqual(first, second);
    assert.match(`${first} ${second}`.toLowerCase(), /18|24|ac|remote|temperature|bill/);
  });

  await test('Online clients build the same spoken current-speaker roast and handoff', async () => {
    const turn = {
      roomId: 'room-voice',
      player: 'player1',
      transcript: 'Maine bas 2 minute ke liye chips liye the.',
      submittedAt: '2026-12-25T00:00:00.000Z',
      judgeRoasts: [
        { player: 'player1', line: 'Court ne note kiya: Aman ka 2 minute wala daawa record par hai.' },
        { player: 'player2', line: 'Rohit ka private roast alag rahega.' },
      ],
      handoffPrompt: 'Rohit, katghare mein batao—chips packet ka saboot kahan hai?',
      reactionKey: 'weak_excuse',
    };
    const names = { player1: 'Aman', player2: 'Rohit' };
    const p1Speech = buildTurnVoiceSpeech(turn, names, 'roman');
    const p2Speech = buildTurnVoiceSpeech(turn, names, 'roman');
    assert.equal(p1Speech, p2Speech);
    assert.match(p1Speech, /Aman ka 2 minute wala daawa/);
    assert.match(p1Speech, /Rohit, katghare mein batao/);
    assert.doesNotMatch(p1Speech, /Rohit ka private roast alag rahega/);
  });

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
      assert.ok(['poor_me', 'weak_excuse', 'contradiction', 'valid_point'].includes(res.json.reactionKey));
    } finally {
      restoreEnv(snap);
    }
  });

  await test('Evidence-backed bayaan returns valid_point reactionKey for winning memes', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    try {
      const res = await invoke(roastHandler, 'POST', {
        caseText: 'Chips packet kisne khatam kiya?',
        playerNames,
        speaker: 'player2',
        transcript: 'Packet sealed tha, mere paas photo aur receipt hai!',
        priorTurns: [],
      });
      assert.equal(res.status, 200);
      assert.equal(res.json.reactionKey, 'valid_point');
      assert.equal(res.json.samosaAward, 5);
    } finally {
      restoreEnv(snap);
    }
  });

  await test('Chai & samosa economy awards 5 (1 samosa) for strong, 3 chai for moderate, and 1 chai for weak daleel', async () => {
    const strong = getMockRoast({
      caseText: 'Chips packet kisne khatam kiya?',
      playerNames,
      speaker: 'player1',
      transcript: 'Packet sealed tha, mere paas photo aur receipt hai!',
      priorTurns: [],
    });
    const moderate = getMockRoast({
      caseText: 'Chips packet kisne khatam kiya?',
      playerNames,
      speaker: 'player1',
      transcript: 'Main toh bechara bhookha tha, bas dekh ke nikal gaya.',
      priorTurns: [],
    });
    const weak = getMockRoast({
      caseText: 'Chips packet kisne khatam kiya?',
      playerNames,
      speaker: 'player1',
      transcript: 'Mujhe nahi pata.',
      priorTurns: [],
    });
    assert.equal(strong.samosaAward, 5);
    assert.equal(moderate.samosaAward, 3);
    assert.equal(weak.samosaAward, 1);
  });

  await test('Ungrounded live roast is rejected and falls back to a case-grounded reply', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    const prevFetch = globalThis.fetch;
    process.env.GEMINI_API_KEY = 'fake-gemini';
    process.env.GEMINI_FALLBACK_MODEL = 'gemini-3.5-flash-lite';
    globalThis.fetch = async () => new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify({
        roasts: [
          { player: 'player1', line: 'Rohan, aap toh bade funny ho!' },
          { player: 'player2', line: 'Kabir, abhi aap chup hain—court aapka bayaan sunegi.' },
        ],
        judgeLine: 'Court ne aapki baat note kar li.',
        handoffPrompt: 'Kabir, jirah mein batao—Maggi wali baat ka saboot kya hai?',
        reactionKey: 'weak_excuse',
      }) }] } }],
    }), { status: 200 });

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
      assert.match(res.json.roasts[0].line.toLowerCase(), /maggi|dekhi|so raha/);
    } finally {
      globalThis.fetch = prevFetch;
      restoreEnv(snap);
    }
  });

  await test('Generic live handoff is replaced with a case-specific court question', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    const prevFetch = globalThis.fetch;
    process.env.GEMINI_API_KEY = 'fake-gemini';
    process.env.GEMINI_FALLBACK_MODEL = 'gemini-3.5-flash-lite';
    globalThis.fetch = async () => new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify({
        roasts: [
          { player: 'player1', line: 'Rohan, Maggi ka zikr karke neend wali safai de rahe ho?' },
          { player: 'player2', line: 'Kabir, aap abhi chup hain—court aapka bayaan sunegi.' },
        ],
        judgeLine: 'Court ne naya bayaan note kiya.',
        handoffPrompt: 'Kabir, aapki kya raai hai?',
        reactionKey: 'weak_excuse',
      }) }] } }],
    }), { status: 200 });

    try {
      const res = await invoke(roastHandler, 'POST', {
        caseText,
        playerNames,
        speaker: 'player1',
        transcript: 'Main toh so raha tha bhai, maine Maggi dekhi bhi nahi!',
        priorTurns: [],
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-Judge-Source'], 'live');
      assert.match(res.json.handoffPrompt, /Kabir/);
      assert.match(res.json.handoffPrompt, /\?/);
      assert.match(res.json.handoffPrompt.toLowerCase(), /maggi/);
      assert.match(res.json.handoffPrompt.toLowerCase(), /adalat|katghare|saboot|jirah/);
    } finally {
      globalThis.fetch = prevFetch;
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
        const userPrompt = JSON.parse(body.messages[1].content);
        const player2Turn = userPrompt.speaker === 'player2';
        const mockContent = player2Turn
          ? {
              roasts: [
                { player: 'player1', line: 'Rohan, abhi aap chup hain—court aapka bayaan bhi sunegi.' },
                { player: 'player2', line: 'Kabir, "bahar gaya" bol rahe ho, par gate ka gawah kahan hai?' },
              ],
              judgeLine: 'Court ne naya bayaan note kiya.',
              handoffPrompt: 'Rohan, jirah mein batao—Kabir bahar kab gaya tha?',
              reactionKey: 'weak_excuse',
            }
          : {
              roasts: [
                { player: 'player1', line: 'Rohan, Maggi ka zikr karke neend wali safai de rahe ho?' },
                { player: 'player2', line: 'Kabir, aap abhi chup hain—court aapka bayaan bhi sunna chahti hai.' },
              ],
              judgeLine: 'Court mein jhooth ki smell aa rahi hai!',
              handoffPrompt: 'Kabir, jirah mein batao—Rohan so raha tha toh Maggi kisne dekhi?',
              reactionKey: 'contradiction',
            };
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content:
                    '<think>analyzing Hinglish dispute</think>\n```json\n' +
                    JSON.stringify(mockContent) +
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
        transcript: 'Main toh so raha tha bhai, maine Maggi dekhi bhi nahi!',
        priorTurns: [],
      });
      assert.deepEqual(visited, [
        'gemini-primary',
        'gemini-secondary',
        'openrouter',
      ]);
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-Judge-Source'], 'live');
      assert.equal(res.headers['X-Judge-Provider'], 'openrouter:openrouter/free');
      assert.equal(res.json.roasts[0].player, 'player1');
      assert.equal(res.json.roasts[1].player, 'player2');
      assert.ok(typeof res.json.handoffPrompt === 'string' && res.json.handoffPrompt.includes('Kabir'));
      assert.match(res.json.handoffPrompt, /\?/);
      assert.match(res.json.handoffPrompt.toLowerCase(), /maggi/);
      assert.match(res.json.handoffPrompt.toLowerCase(), /adalat|katghare|saboot|jirah/);
      assert.match(res.json.roasts[0].line.toLowerCase(), /court|adalat|order|katghare|record|saboot/);
      assert.match(res.json.roasts[0].line.toLowerCase(), /maggi/);
      assert.match(res.json.roasts[1].line.toLowerCase(), /chup|bayaan/);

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
                        { player: 'player1', line: 'Rohan, "statement" record par hai—court ne sirf title suna!' },
                        { player: 'player2', line: 'Kabir, abhi aap chup hain; court aapka bayaan sunegi.' },
                      ],
                      judgeLine: 'Court ne statement record kiya.',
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

  await test('TTS missing GEMINI_API_KEY with TTS_PROVIDER_ORDER=gemini returns 200 fallback:true', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    process.env.TTS_PROVIDER_ORDER = 'gemini';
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
    process.env.TTS_PROVIDER_ORDER = 'gemini';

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
    process.env.TTS_PROVIDER_ORDER = 'gemini';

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

  await test('TTS all Gemini models 429 and Edge unavailable falls back cleanly to 200 fallback:true', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    const prevFetch = globalThis.fetch;
    process.env.GEMINI_API_KEY = 'fake-gemini';
    process.env.TTS_PROVIDER_ORDER = 'gemini,edge';
    globalThis.fetch = async () => new Response('rate limited', { status: 429 });
    setEdgeTtsSynthesizerForTest(async () => {
      throw new Error('Edge offline in test');
    });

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

  await test('TTS Gemini 429 fails over to free Edge Neural TTS with selected Judge persona', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    const prevFetch = globalThis.fetch;
    process.env.GEMINI_API_KEY = 'fake-gemini';
    process.env.TTS_PROVIDER_ORDER = 'gemini,edge';
    globalThis.fetch = async () => new Response('rate limited', { status: 429 });

    let capturedPersona = null;
    setEdgeTtsSynthesizerForTest(async (persona) => {
      capturedPersona = persona;
      return {
        audioBase64: Buffer.from('ID3edge-audio').toString('base64'),
        mimeType: 'audio/mpeg',
      };
    });

    try {
      const res = await invoke(ttsHandler, 'POST', {
        text: 'Deviyon aur sajjano, saboot pesh kijiye!',
        judgeId: 'nyayadhish',
        scriptMode: 'roman',
        protectedWords: ['Aman', 'Rohit'],
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-TTS-Source'], 'live');
      assert.equal(res.headers['X-TTS-Provider'], 'edge');
      assert.equal(res.json.fallback, false);
      assert.equal(res.json.provider, 'edge');
      assert.equal(res.json.mimeType, 'audio/mpeg');
      assert.equal(res.json.voice, 'hi-IN-MadhurNeural');
      assert.equal(capturedPersona.id, 'nyayadhish');
      assert.equal(capturedPersona.edgePitch, '-10Hz');
    } finally {
      globalThis.fetch = prevFetch;
      restoreEnv(snap);
    }
  });

  await test('TTS TTS_PROVIDER_ORDER=edge,gemini routes to Edge first and caches separately per Judge persona', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    const prevFetch = globalThis.fetch;
    process.env.GEMINI_API_KEY = 'fake-gemini';
    process.env.TTS_PROVIDER_ORDER = 'edge,gemini';
    let geminiCalls = 0;
    globalThis.fetch = async () => {
      geminiCalls += 1;
      return new Response('should not run', { status: 500 });
    };

    let edgeCalls = 0;
    setEdgeTtsSynthesizerForTest(async (persona) => {
      edgeCalls += 1;
      return {
        audioBase64: Buffer.from(`edge-${persona.id}`).toString('base64'),
        mimeType: 'audio/mpeg',
      };
    });

    try {
      const r1 = await invoke(ttsHandler, 'POST', {
        text: 'Order, order! Saboot pesh kijiye.',
        judgeId: 'kalesh',
      });
      const r2 = await invoke(ttsHandler, 'POST', {
        text: 'Order, order! Saboot pesh kijiye.',
        judgeId: 'warden',
      });
      const r3 = await invoke(ttsHandler, 'POST', {
        text: 'Order, order! Saboot pesh kijiye.',
        judgeId: 'kalesh',
      });
      assert.equal(geminiCalls, 0);
      assert.equal(edgeCalls, 2);
      assert.equal(r1.headers['X-TTS-Source'], 'live');
      assert.equal(r2.headers['X-TTS-Source'], 'live');
      assert.equal(r3.headers['X-TTS-Source'], 'cache');
      assert.notEqual(r1.json.audioBase64, r2.json.audioBase64);
      assert.equal(r1.json.audioBase64, r3.json.audioBase64);
      assert.equal(r2.json.voice, 'en-IN-PrabhatNeural');
    } finally {
      globalThis.fetch = prevFetch;
      restoreEnv(snap);
    }
  });

  await test('prepareEdgeHinglishText normalizes Hinglish for hi-IN, protects names, XML-escapes, and transliterates Devanagari for en-IN', async () => {
    const out = prepareEdgeHinglishText(
      'Faisla: Kabir & Aman <katghare> mein 18°C pe aaiye!',
      'hi-IN-MadhurNeural',
      ['Kabir', 'Aman'],
    );
    assert.match(out, /फैसला:/);
    assert.match(out, /Kabir &amp; Aman/);
    assert.match(out, /&lt;कटघरे&gt;/);
    assert.match(out, /18 degree/);
    assert.match(out, /आइए!/);

    const enInFromHi = prepareEdgeHinglishText(
      'हॉस्टल में सन्नाटा! अमन, सबूत पेश करो!',
      'en-IN-PrabhatNeural',
      ['Aman'],
    );
    assert.doesNotMatch(enInFromHi, /[\u0900-\u097F]/);
    assert.match(enInFromHi, /saboot/i);
  });

  await test('TTS defaults to consistent edge provider without hitting Gemini or 15s Edge cooldown after a transient drop', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    const prevFetch = globalThis.fetch;
    process.env.GEMINI_API_KEY = 'fake-gemini';
    let geminiCalls = 0;
    globalThis.fetch = async () => {
      geminiCalls += 1;
      return new Response('should stay on edge', { status: 500 });
    };

    let attempt = 0;
    setEdgeTtsSynthesizerForTest(async () => {
      attempt += 1;
      if (attempt === 1) {
        throw new Error('transient socket close');
      }
      return {
        audioBase64: Buffer.from('edge-recovered').toString('base64'),
        mimeType: 'audio/mpeg',
      };
    });

    try {
      const first = await invoke(ttsHandler, 'POST', {
        text: 'Bhaiyon aur behno, test 1.',
        judgeId: 'mantri',
      });
      assert.equal(first.status, 200);
      assert.equal(first.json.fallback, true);
      assert.equal(first.json.reason, 'edge_unavailable');

      // Second request immediately retries Edge (NO 15s upstream_cooldown trap) and stays off Gemini
      const second = await invoke(ttsHandler, 'POST', {
        text: 'Bhaiyon aur behno, test 2.',
        judgeId: 'mantri',
      });
      assert.equal(second.status, 200);
      assert.equal(second.json.fallback, false);
      assert.equal(second.json.provider, 'edge');
      assert.equal(geminiCalls, 0);
    } finally {
      globalThis.fetch = prevFetch;
      restoreEnv(snap);
    }
  });

  await test('TTS lockProvider keeps full conversation on preferred edge voice even under gemini,edge config', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    const prevFetch = globalThis.fetch;
    process.env.GEMINI_API_KEY = 'fake-gemini';
    process.env.TTS_PROVIDER_ORDER = 'gemini,edge';
    let geminiCalls = 0;
    globalThis.fetch = async () => {
      geminiCalls += 1;
      return new Response('gemini should not hijack locked edge session', { status: 200 });
    };

    setEdgeTtsSynthesizerForTest(async () => ({
      audioBase64: Buffer.from('locked-edge-audio').toString('base64'),
      mimeType: 'audio/mpeg',
    }));

    try {
      const res = await invoke(ttsHandler, 'POST', {
        text: 'Chai-sabha ka faisla poora hua!',
        judgeId: 'mantri',
        preferredProvider: 'edge',
        lockProvider: true,
      });
      assert.equal(res.status, 200);
      assert.equal(res.json.fallback, false);
      assert.equal(res.json.provider, 'edge');
      assert.equal(geminiCalls, 0);
    } finally {
      globalThis.fetch = prevFetch;
      restoreEnv(snap);
    }
  });

  await test('preparePiperHinglishText maps both Hindi words and Hinglish English terms to Indian Devanagari phonetics', async () => {
    const out = preparePiperHinglishText(
      'Final faisla! Winner hain Aman! Rohit ki room safai aur Maggi packet record par hai.',
    );
    assert.match(out, /फ़ाइनल फैसला/);
    assert.match(out, /विनर हैं अमन/);
    assert.match(out, /रोहित की रूम सफ़ाई और मैगी पैकेट रिकॉर्ड पर है/);
    assert.doesNotMatch(out, /[A-Za-z]/);
  });

  await test('TTS piper provider keeps full conversation on deterministic local Indian voice without switching providers', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    delete process.env.DISABLE_LOCAL_PIPER;
    process.env.TTS_PROVIDER_ORDER = 'piper,edge';

    let capturedModel = '';
    setPiperTtsSynthesizerForTest(async (persona) => {
      capturedModel = persona.piperModel;
      return {
        audioBase64: Buffer.from('RIFFpiper-wav').toString('base64'),
        mimeType: 'audio/wav',
      };
    });
    setEdgeTtsSynthesizerForTest(async () => {
      throw new Error('Edge should never run when Piper succeeds');
    });

    try {
      const res = await invoke(ttsHandler, 'POST', {
        text: 'Bhaiyon aur behno, chai ke saath hisaab hoga!',
        judgeId: 'mantri',
        preferredProvider: 'piper',
        lockProvider: true,
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers['X-TTS-Source'], 'live');
      assert.equal(res.headers['X-TTS-Provider'], 'piper');
      assert.equal(res.json.fallback, false);
      assert.equal(res.json.provider, 'piper');
      assert.equal(res.json.voice, 'hi_IN-pratham-medium');
      assert.equal(res.json.mimeType, 'audio/wav');
      assert.equal(capturedModel, 'pratham');
    } finally {
      restoreEnv(snap);
    }
  });

  await test('Roast & Verdict honor judgeId persona in fallback & live prompts', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    try {
      const roastRes = await invoke(roastHandler, 'POST', {
        caseText,
        playerNames,
        speaker: 'player1',
        transcript: 'Maine sirf 2 minute ke liye chips liye the.',
        priorTurns: [],
        judgeId: 'nyayadhish',
      });
      assert.equal(roastRes.status, 200);
      assert.ok(roastRes.json.roasts.length === 2);

      const verdictRes = await invoke(verdictHandler, 'POST', {
        caseText,
        playerNames,
        turns: sampleTurns,
        judgeId: 'nyayadhish',
      });
      assert.equal(verdictRes.status, 200);
      assert.match(verdictRes.json.ruling, /Deviyon aur sajjano/i);
    } finally {
      restoreEnv(snap);
    }
  });

  await test('Full conversation speech helpers customize openings, turn handoffs, and verdicts per Judge persona', async () => {
    const openNyayadhish = buildJudgeCourtOpenLine('nyayadhish', 'Aman', 'Rohit', 'roman');
    const openWarden = buildJudgeCourtOpenLine('warden', 'Aman', 'Rohit', 'roman');
    assert.match(openNyayadhish, /Deviyon aur sajjano/i);
    assert.match(openWarden, /Silence in hostel/i);
    assert.match(openNyayadhish, /Aman/);
    assert.match(openWarden, /Rohit/);

    const fallbackTurnSpeech = buildTurnVoiceSpeech(
      {
        roomId: 'r-1',
        player: 'player1',
        transcript: 'Maine AC band rakha tha.',
        submittedAt: '2026-12-27T00:00:00.000Z',
        judgeRoasts: [{ player: 'player1', line: 'Aman ka AC point note hua.' }],
        reactionKey: 'weak_excuse',
      },
      { player1: 'Aman', player2: 'Rohit' },
      'roman',
      'warden',
    );
    assert.match(fallbackTurnSpeech, /Silence in hostel/i);
    assert.match(fallbackTurnSpeech, /Rohit/);

    const verdictSpeech = buildJudgeVerdictSpeechLine(
      'nyayadhish',
      'Aman',
      'Rohit',
      'A'.repeat(200),
      'B'.repeat(200),
      'roman',
    );
    assert.ok(verdictSpeech.length <= 420);
  });

  await test('prepareGeminiHinglishText adapts Hindi Devanagari mapping for multilingual voices while keeping en-in Roman', async () => {
    const standardVoiceText = prepareGeminiHinglishText(
      'Deviyon aur sajjano, Aman ka faisla lock kiya jaye!',
      'Charon',
      ['Aman'],
    );
    assert.match(standardVoiceText, /देवियो और सज्जनो/);
    assert.match(standardVoiceText, /Aman/);
    assert.match(standardVoiceText, /फैसला/);
    assert.match(standardVoiceText, /lock/);

    const enInVoiceText = prepareGeminiHinglishText(
      'Order! Aman ka faisla aur kalesh 18°C pe.',
      'en-in-advisor-3',
      ['Aman'],
    );
    assert.match(enInVoiceText, /faislaa/);
    assert.match(enInVoiceText, /kalaysh/);
    assert.match(enInVoiceText, /18 degree/);
  });

  await test('cleanSpokenHinglishSentence & /api/judge/polish auto-correct dictated Hindi/Hinglish sentences', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    try {
      const cleaned = cleanSpokenHinglishSentence(
        'mene a c remote nhi liya magi magi kyu khayi',
        'roman',
        140,
      );
      assert.match(cleaned, /^Maine AC remote nahi liya/i);
      assert.doesNotMatch(cleaned, /\bmagi magi\b/i);
      assert.match(cleaned, /\?$/);

      const getRes = await invoke(polishHandler, 'GET');
      assert.equal(getRes.status, 405);

      const postRes = await invoke(polishHandler, 'POST', {
        text: 'mene magi nhi khayi kyu bayaan maana jaye',
        scriptMode: 'roman',
        kind: 'case',
        maxLength: 140,
      });
      assert.equal(postRes.status, 200);
      assert.equal(postRes.headers['X-Judge-Source'], 'fallback');
      assert.match(postRes.json.cleanedText, /Maggi/i);
      assert.match(postRes.json.cleanedText, /\?$/);
    } finally {
      restoreEnv(snap);
    }
  });

  await test('PLAYER_AVATARS and JUDGE_PERSONAS provide themed avatars for players and all 5 judges', async () => {
    assert.equal(PLAYER_AVATARS.length, 8);
    assert.equal(isPlayerAvatarId('red_shades'), true);
    assert.equal(isPlayerAvatarId('circuit'), true);
    assert.equal(isPlayerAvatarId('unknown_avatar'), false);
    assert.equal(JUDGE_PERSONAS.length, 5);
    assert.deepEqual(
      JUDGE_PERSONAS.map((j) => j.id),
      ['kalesh', 'nyayadhish', 'mantri', 'warden', 'mama'],
    );
    const bhopali = JUDGE_PERSONAS.find((j) => j.id === 'mama');
    assert.equal(bhopali.nameRoman, 'Soorma Bhopali');
    assert.match(buildJudgeCourtOpenLine('mama', 'Aman', 'Rohit', 'roman'), /Arre miyaan/i);
  });

  await test('TTS handles long final verdict (>200 chars) in the chosen Judge persona without dropping to fallback', async () => {
    const snap = snapshotEnv();
    clearProviderEnv();
    setEdgeTtsSynthesizerForTest(async (persona, text) => ({
      audioBase64: Buffer.from(`${persona.id}:${text}`).toString('base64'),
      mimeType: 'audio/mpeg',
    }));

    try {
      const longVerdict = buildJudgeVerdictSpeechLine(
        'mantri',
        'Aman',
        'Rohit',
        'Dono roommates ke bayaano aur saboot ko dekhte hue adalat ne paaya ki Rohit ka bayaan record se match nahi hua.',
        'Aaj raat poore room ki safai aur garam adrak wali chai banani padegi!',
        'roman',
      );
      assert.ok(longVerdict.length > 200);
      const res = await invoke(ttsHandler, 'POST', {
        text: longVerdict,
        judgeId: 'mantri',
        scriptMode: 'roman',
        protectedWords: ['Aman', 'Rohit'],
      });
      assert.equal(res.status, 200);
      assert.equal(res.json.fallback, false);
      assert.equal(res.json.provider, 'edge');
      assert.equal(res.json.voice, 'hi-IN-MadhurNeural');
    } finally {
      restoreEnv(snap);
    }
  });

  console.log(`\nAll ${passed} judge tests passed.`);
} finally {
  await rm(tempDir, { recursive: true, force: true });
}
