import {
  buildDefaultHandoffPrompt,
  getMockRoast,
  type JudgeScriptMode,
} from '../../shared/mockJudge';
import type {
  PlayerRoast,
  PlayerSlot,
  RoastRequest,
  RoastResponse,
  Turn,
} from '../../shared/types';
import {
  cleanText,
  getClientIp,
  isIpRateLimited,
  isPlainObject,
  isPlayerSlot,
  isReactionKey,
  isSafeOutputText,
  readJsonBody,
  runProviderWaterfall,
  setCommonHeaders,
  type ApiRequest,
  type ApiResponse,
} from './_providers';

const MAX_CASE_LENGTH = 220;
const MAX_NAME_LENGTH = 40;
const MAX_TRANSCRIPT_LENGTH = 220;
const MAX_PRIOR_TURNS = 6;
const MAX_LINE_LENGTH = 280;

const JUDGE_SYSTEM_PROMPT = `You are Judge Kalesh, a sharp, funny, dramatic Indian mock-courtroom judge settling petty roommate disputes.
Language: natural, casual Roman Hindi / Hinglish by default (only use Devanagari Hindi if explicitly requested in scriptInstruction). Use familiar desi slang where it improves the joke.

CRITICAL GROUNDING RULES:
1. Read caseText, speaker, transcript, AND every priorTurn carefully.
2. Write TWO DISTINCT, personalized roasts: one for player1 and one for player2.
3. Reference SPECIFIC words, claims, excuses, or contradictions from what the players ACTUALLY said. Do NOT write generic lines that could fit any case.
4. NEVER invent, guess, or fabricate something a player said. Check spokenStatus:
   - If a player HAS spoken, roast a specific detail/logic flaw/habit in their actual statement.
   - If a player has NOT spoken yet, roast ONLY what is known (their name, their silent/waiting stance, or their role in the case) without pretending they made an argument or excuse.
5. Roast weak logic and harmless roommate habits only. Never attack identity, caste, religion, appearance, body, health, sexuality, trauma, or real vulnerability.
6. Keep each roast short and punchy (about 1 sentence / under 22 words). Keep judgeLine short too (under 18 words).
7. Also write handoffPrompt (1 conversational spoken sentence, under 28 words): tell speakerName their point is noted, tell nextSpeakerName by name what speakerName just accused/teased them about, and ask "aapki kya raai hai ispe?" so the debate continues naturally in voice.
8. Never threaten, humiliate, or create a real-world legal claim.
9. Return strict JSON only. Do not add markdown, code fences, or extra commentary.
10. Use only the allowed reactionKey enum: "court_open" | "poor_me" | "weak_excuse" | "contradiction" | "judge_buffering" | "verdict_win" | "verdict_lose". Prefer "poor_me", "weak_excuse", or "contradiction" for turn roasts. The frontend plays the real local meme voice mapped to that key; you do not generate or imitate voices.

Required JSON schema:
{
  "roasts": [
    { "player": "player1", "line": "string" },
    { "player": "player2", "line": "string" }
  ],
  "judgeLine": "string",
  "handoffPrompt": "string",
  "reactionKey": "weak_excuse"
}`;

function isValidTurn(value: unknown): value is Turn {
  if (!isPlainObject(value)) return false;
  if (!isPlayerSlot(value.player)) return false;
  if (!cleanText(value.transcript, MAX_TRANSCRIPT_LENGTH)) return false;
  if (!isReactionKey(value.reactionKey)) return false;
  if (typeof value.roomId !== 'string' || typeof value.submittedAt !== 'string') return false;
  if (!Array.isArray(value.judgeRoasts)) return false;
  for (const roast of value.judgeRoasts) {
    if (!isPlainObject(roast) || !isPlayerSlot(roast.player) || typeof roast.line !== 'string') {
      return false;
    }
  }
  return true;
}

function parseRoastRequest(
  raw: unknown,
): { ok: true; data: RoastRequest; scriptOverride?: JudgeScriptMode } | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const caseText = cleanText(raw.caseText, MAX_CASE_LENGTH);
  if (!caseText) {
    return {
      ok: false,
      error: `caseText must be a non-empty string up to ${MAX_CASE_LENGTH} characters.`,
    };
  }

  if (!isPlainObject(raw.playerNames)) {
    return { ok: false, error: 'playerNames object is required.' };
  }

  const player1 = cleanText(raw.playerNames.player1, MAX_NAME_LENGTH);
  const player2 = cleanText(raw.playerNames.player2, MAX_NAME_LENGTH);
  if (!player1 || !player2) {
    return {
      ok: false,
      error: `player1 and player2 names must be non-empty strings up to ${MAX_NAME_LENGTH} characters.`,
    };
  }

  if (!isPlayerSlot(raw.speaker)) {
    return { ok: false, error: 'speaker must be "player1" or "player2".' };
  }

  const transcript = cleanText(raw.transcript, MAX_TRANSCRIPT_LENGTH);
  if (!transcript) {
    return {
      ok: false,
      error: `transcript must be a non-empty string up to ${MAX_TRANSCRIPT_LENGTH} characters.`,
    };
  }

  const priorTurnsRaw = raw.priorTurns === undefined ? [] : raw.priorTurns;
  if (!Array.isArray(priorTurnsRaw) || priorTurnsRaw.length > MAX_PRIOR_TURNS) {
    return { ok: false, error: 'priorTurns must be a valid turn array.' };
  }

  const priorTurns: Turn[] = [];
  for (const item of priorTurnsRaw) {
    if (!isValidTurn(item)) {
      return { ok: false, error: 'priorTurns contains an invalid turn object.' };
    }
    priorTurns.push({
      roomId: item.roomId,
      player: item.player,
      transcript: item.transcript.trim(),
      submittedAt: item.submittedAt,
      judgeRoasts: item.judgeRoasts,
      reactionKey: item.reactionKey,
    });
  }

  const scriptOverride =
    raw.scriptMode === 'devanagari' || raw.scriptMode === 'roman' ? raw.scriptMode : undefined;

  return {
    ok: true,
    data: {
      caseText,
      playerNames: { player1, player2 },
      speaker: raw.speaker,
      transcript,
      priorTurns,
    },
    scriptOverride,
  };
}

function detectScriptMode(request: RoastRequest, override?: JudgeScriptMode): JudgeScriptMode {
  if (override) return override;
  const sample = [
    request.caseText,
    request.playerNames.player1,
    request.playerNames.player2,
    request.transcript,
    ...request.priorTurns.map((turn) => turn.transcript),
  ].join(' ');

  return /[\u0900-\u097F]/.test(sample) ? 'devanagari' : 'roman';
}

function normalizeRoastResponse(
  raw: unknown,
  requestData: RoastRequest,
  scriptMode: JudgeScriptMode,
): RoastResponse | null {
  if (!isPlainObject(raw)) return null;
  if (!Array.isArray(raw.roasts) || raw.roasts.length !== 2) return null;

  const byPlayer = new Map<PlayerSlot, string>();
  for (const item of raw.roasts) {
    if (!isPlainObject(item) || !isPlayerSlot(item.player)) return null;
    const line = cleanText(item.line, MAX_LINE_LENGTH);
    if (!line || !isSafeOutputText(line) || byPlayer.has(item.player)) return null;
    byPlayer.set(item.player, line);
  }

  const p1Line = byPlayer.get('player1');
  const p2Line = byPlayer.get('player2');
  const judgeLine = cleanText(raw.judgeLine, MAX_LINE_LENGTH);
  if (!p1Line || !p2Line || !judgeLine || !isSafeOutputText(judgeLine)) return null;

  const rawHandoff = cleanText(raw.handoffPrompt, MAX_LINE_LENGTH);
  const handoffPrompt =
    rawHandoff && isSafeOutputText(rawHandoff)
      ? rawHandoff
      : buildDefaultHandoffPrompt(requestData, scriptMode);

  const reactionKey = isReactionKey(raw.reactionKey) ? raw.reactionKey : 'weak_excuse';
  const roasts: PlayerRoast[] = [
    { player: 'player1', line: p1Line },
    { player: 'player2', line: p2Line },
  ];

  return { roasts, judgeLine, handoffPrompt, reactionKey };
}

function buildRoastUserPrompt(request: RoastRequest, scriptMode: JudgeScriptMode): string {
  const spokenSet = new Set<PlayerSlot>([request.speaker]);
  for (const turn of request.priorTurns) {
    spokenSet.add(turn.player);
  }
  const nextSpeaker: PlayerSlot = request.speaker === 'player1' ? 'player2' : 'player1';

  const compactPrior = request.priorTurns.map((turn) => ({
    player: turn.player,
    name: request.playerNames[turn.player],
    transcript: turn.transcript,
  }));

  const scriptInstruction =
    scriptMode === 'devanagari'
      ? 'Write judgeLine, handoffPrompt, and both roasts in short natural Hindi (Devanagari).'
      : 'Write judgeLine, handoffPrompt, and both roasts in short, casual Roman Hindi / Hinglish.';

  return JSON.stringify({
    caseText: request.caseText,
    playerNames: request.playerNames,
    spokenStatus: {
      player1: spokenSet.has('player1') ? 'has_spoken' : 'has_not_spoken_yet',
      player2: spokenSet.has('player2') ? 'has_spoken' : 'has_not_spoken_yet',
    },
    speaker: request.speaker,
    speakerName: request.playerNames[request.speaker],
    nextSpeaker,
    nextSpeakerName: request.playerNames[nextSpeaker],
    transcript: request.transcript,
    ...(compactPrior.length > 0 ? { priorTurns: compactPrior } : {}),
    scriptInstruction,
  });
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  setCommonHeaders(res);

  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
    return;
  }

  let rawBody: unknown;
  try {
    rawBody = await readJsonBody(req);
  } catch {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }

  const parsed = parseRoastRequest(rawBody);
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const requestData = parsed.data;
  const scriptMode = detectScriptMode(requestData, parsed.scriptOverride);
  const rateLimited = isIpRateLimited(getClientIp(req));

  if (!rateLimited) {
    const live = await runProviderWaterfall(
      JUDGE_SYSTEM_PROMPT,
      buildRoastUserPrompt(requestData, scriptMode),
      (parsed) => normalizeRoastResponse(parsed, requestData, scriptMode),
      400,
    );
    if (live) {
      res.setHeader('X-Judge-Source', 'live');
      res.setHeader('X-Judge-Provider', live.providerId);
      res.status(200).json(live.result);
      return;
    }
  }

  res.setHeader('X-Judge-Source', 'fallback');
  res.setHeader('X-Judge-Provider', rateLimited ? 'rate-limit' : 'mock-judge');
  res.status(200).json(getMockRoast(requestData, scriptMode));
}
