import { getMockVerdict, type JudgeScriptMode } from '../../shared/mockJudge';
import type {
  PlayerRoast,
  PlayerSlot,
  Turn,
  VerdictRequest,
  VerdictResponse,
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
const MAX_TURNS = 6;
const MAX_LINE_LENGTH = 320;

const VERDICT_SYSTEM_PROMPT = `You are Judge Kalesh, a sharp, funny, dramatic Indian mock-courtroom judge delivering the final verdict for a petty roommate dispute.
Language: natural, casual Roman Hindi / Hinglish by default (only use Devanagari Hindi if explicitly requested in scriptInstruction). Use familiar desi slang where it improves the joke.

CRITICAL GROUNDING RULES:
1. Analyze caseText and EVERY turn statement from BOTH players before deciding.
2. Pick one winner ("player1" or "player2") with a concrete, funny reason referencing what the players ACTUALLY said (who gave the better logic vs weaker excuse).
3. Give a short, dramatic ruling (1 sentence) grounded in their actual arguments.
4. NEVER invent or fabricate statements a player did not make.
5. Punishment MUST be silly, safe, and reversible household task (make chai, replace chips, wash two plates, fill water bottles, stay away from AC remote).
6. Return TWO DISTINCT, personalized final roasts — one for player1 and one for player2 — each referring to their actual statement or habit from the case (under 22 words each).
7. Roast weak logic and harmless roommate habits only. Never attack identity, caste, religion, appearance, body, health, sexuality, trauma, or real vulnerability.
8. Never threaten, humiliate, or create a real-world legal claim.
9. Return strict JSON only. Do not add markdown, code fences, or extra commentary.
10. reactionKey must be "verdict_win" or "verdict_lose". The frontend plays the real local meme voice mapped to that key.

Required JSON schema:
{
  "winner": "player1",
  "ruling": "string",
  "punishment": "string",
  "roasts": [
    { "player": "player1", "line": "string" },
    { "player": "player2", "line": "string" }
  ],
  "reactionKey": "verdict_win"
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

function parseVerdictRequest(
  raw: unknown,
): { ok: true; data: VerdictRequest; scriptOverride?: JudgeScriptMode } | { ok: false; error: string } {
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

  if (!Array.isArray(raw.turns) || raw.turns.length < 1 || raw.turns.length > MAX_TURNS) {
    return { ok: false, error: `turns must be an array with 1 to ${MAX_TURNS} turns.` };
  }

  const turns: Turn[] = [];
  for (const item of raw.turns) {
    if (!isValidTurn(item)) {
      return { ok: false, error: 'turns contains an invalid turn object.' };
    }
    turns.push({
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
      turns,
    },
    scriptOverride,
  };
}

function detectScriptMode(request: VerdictRequest, override?: JudgeScriptMode): JudgeScriptMode {
  if (override) return override;
  const sample = [
    request.caseText,
    request.playerNames.player1,
    request.playerNames.player2,
    ...request.turns.map((turn) => turn.transcript),
  ].join(' ');

  return /[\u0900-\u097F]/.test(sample) ? 'devanagari' : 'roman';
}

function normalizeVerdictResponse(raw: unknown): VerdictResponse | null {
  if (!isPlainObject(raw)) return null;
  if (!isPlayerSlot(raw.winner)) return null;

  const ruling = cleanText(raw.ruling, MAX_LINE_LENGTH);
  const punishment = cleanText(raw.punishment, MAX_LINE_LENGTH);
  if (!ruling || !punishment || !isSafeOutputText(ruling) || !isSafeOutputText(punishment)) {
    return null;
  }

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
  if (!p1Line || !p2Line) return null;

  if (raw.reactionKey !== 'verdict_win' && raw.reactionKey !== 'verdict_lose') {
    return null;
  }

  const roasts: PlayerRoast[] = [
    { player: 'player1', line: p1Line },
    { player: 'player2', line: p2Line },
  ];

  return {
    winner: raw.winner,
    ruling,
    punishment,
    roasts,
    reactionKey: raw.reactionKey,
  };
}

function buildVerdictUserPrompt(request: VerdictRequest, scriptMode: JudgeScriptMode): string {
  const compactTurns = request.turns.map((turn) => ({
    player: turn.player,
    name: request.playerNames[turn.player],
    transcript: turn.transcript,
  }));

  const scriptInstruction =
    scriptMode === 'devanagari'
      ? 'Write ruling, punishment, and both final roasts in short natural Hindi (Devanagari).'
      : 'Write ruling, punishment, and both final roasts in short, casual Roman Hindi / Hinglish.';

  return JSON.stringify({
    caseText: request.caseText,
    playerNames: request.playerNames,
    turns: compactTurns,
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

  const parsed = parseVerdictRequest(rawBody);
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const requestData = parsed.data;
  const scriptMode = detectScriptMode(requestData, parsed.scriptOverride);
  const rateLimited = isIpRateLimited(getClientIp(req));

  if (!rateLimited) {
    const live = await runProviderWaterfall(
      VERDICT_SYSTEM_PROMPT,
      buildVerdictUserPrompt(requestData, scriptMode),
      normalizeVerdictResponse,
      380,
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
  res.status(200).json(getMockVerdict(requestData, scriptMode));
}
