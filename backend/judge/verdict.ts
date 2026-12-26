import { getJudgePersona, isJudgePersonaId } from '../../shared/judges';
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
const MAX_RULING_LENGTH = 240;
const MAX_PUNISHMENT_LENGTH = 180;
const MAX_FINAL_ROAST_LENGTH = 120;

const VERDICT_SYSTEM_PROMPT = `You are Judge Kalesh — an overdramatic, deadpan, witty Indian roommate-court judge delivering the final verdict.
Language: natural, casual Roman Hinglish by default (only use Devanagari Hindi if scriptInstruction explicitly requests Devanagari).

CHARACTER & VERDICT FLOW:
- Open ruling naturally with courtroom finality (e.g., "Adalat ka faisla:", "Faisla sunaaya jaata hai:", or similar original wording — never copied from TV/comedians/real courts).
- Write fluent, grammatically natural Indian Hinglish that a roommate would actually say aloud. This is comedy dialogue, not a literal translation from English.
- Use standard, consistent Roman spellings: "jeet gaye", "kyunki", "faisla", "saboot", "zimmedari". Avoid broken constructions such as "Rohit win karta hai" or random English grammar mixed into Hindi.
- Keep the ruling to 1–2 short sentences (maximum about 40 words), punishment to one clear sentence, and each roast to one short sentence (maximum 18 words). Remove repeated introductions and filler.
- Every sentence must make sense on its own and connect to the dispute. Do not add random years, trends, unrelated metaphors, or claims that are not in the case/transcripts. Never call an ordinary roommate action a crime.
- Analyze caseText and EVERY turn statement from BOTH players before deciding.
- Cite a SPECIFIC reason/evidence/contradiction from their actual statements (who made better sense vs whose excuse fell apart).
- Pick one winner ("player1" or "player2").
- Punishment MUST be silly, safe, reversible household chore tied to the case when possible (make chai, buy sealed chips, wash pending plates, fill water bottles, stay away from AC remote).
- Return TWO DISTINCT, personalized final roasts — one for "player1" (addressing playerNames.player1) and one for "player2" (addressing playerNames.player2) — never swapped, never identical or name-swapped clones, never repeating previousRoasts verbatim, each grounded in what they actually said (under 22 words each).
- NEVER fabricate statements a player did not make. Roast weak logic and harmless roommate habits only — never identity, caste, religion, appearance, body, health, sexuality, trauma, or personal vulnerability. No real legal threats.
- reactionKey must be "verdict_win" or "verdict_lose".

Naturalness example (use the writing quality, never copy this example into an unrelated case):
Input facts: Aman says "Maine bas 2 minute ke liye chips liye the." Rohit says Aman finished the packet.
Good ruling: "Adalat ka faisla: Rohit jeet gaye—Aman ke 'bas 2 minute' wale bayaan ke baad khaali packet milna solid saboot hai."
Good punishment: "Aman, kal Rohit ke liye sealed chips packet laana aapki zimmedari hai."
Bad style to avoid: "Rohit win karta hai kyunki Aman ne sirf bhookh joda" or an unrelated line like "2025 mein crime hai."

Return STRICT JSON only — no markdown, no code fences, no extra commentary.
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
  const judgeId = isJudgePersonaId(raw.judgeId) ? raw.judgeId : undefined;

  return {
    ok: true,
    data: {
      caseText,
      playerNames: { player1, player2 },
      turns,
      ...(judgeId ? { judgeId } : {}),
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

function stripNameForCompare(line: string, p1: string, p2: string): string {
  return line
    .toLowerCase()
    .replace(p1.toLowerCase(), '')
    .replace(p2.toLowerCase(), '')
    .replace(/[^a-z0-9\u0900-\u097F]+/g, ' ')
    .trim();
}

function hasUnsupportedYear(text: string, requestData?: VerdictRequest): boolean {
  if (!requestData) return false;
  const source = [
    requestData.caseText,
    ...requestData.turns.map((turn) => turn.transcript),
  ].join(' ');
  const years = text.match(/\b(?:19|20)\d{2}\b/g) ?? [];
  return years.some((year) => !source.includes(year));
}

function hasKnownAwkwardRomanPhrasing(text: string): boolean {
  return /\b(?:win\s+karta\s+hai|sirf\s+bhookh\s+joda|crime\s+hai)\b/i.test(text);
}

function normalizeVerdictResponse(
  raw: unknown,
  requestData?: VerdictRequest,
  scriptMode: JudgeScriptMode = 'roman',
): VerdictResponse | null {
  if (!isPlainObject(raw)) return null;
  if (!isPlayerSlot(raw.winner)) return null;

  const ruling = cleanText(raw.ruling, MAX_RULING_LENGTH);
  const punishment = cleanText(raw.punishment, MAX_PUNISHMENT_LENGTH);
  if (!ruling || !punishment || !isSafeOutputText(ruling) || !isSafeOutputText(punishment)) {
    return null;
  }
  if (hasUnsupportedYear(`${ruling} ${punishment}`, requestData)) return null;
  if (
    scriptMode === 'roman' &&
    hasKnownAwkwardRomanPhrasing(`${ruling} ${punishment}`)
  ) return null;

  if (!Array.isArray(raw.roasts) || raw.roasts.length !== 2) return null;
  const byPlayer = new Map<PlayerSlot, string>();
  for (const item of raw.roasts) {
    if (!isPlainObject(item) || !isPlayerSlot(item.player)) return null;
    const line = cleanText(item.line, MAX_FINAL_ROAST_LENGTH);
    if (!line || !isSafeOutputText(line) || byPlayer.has(item.player)) return null;
    if (hasUnsupportedYear(line, requestData)) return null;
    if (scriptMode === 'roman' && hasKnownAwkwardRomanPhrasing(line)) return null;
    byPlayer.set(item.player, line);
  }

  const p1Line = byPlayer.get('player1');
  const p2Line = byPlayer.get('player2');
  if (!p1Line || !p2Line) return null;

  // Reject identical / name-swapped clone final roasts, verbatim prior roasts, & swapped-player addressing
  if (requestData) {
    const p1Name = requestData.playerNames.player1;
    const p2Name = requestData.playerNames.player2;
    const p1Norm = stripNameForCompare(p1Line, p1Name, p2Name);
    const p2Norm = stripNameForCompare(p2Line, p1Name, p2Name);
    if (p1Norm && p2Norm && p1Norm === p2Norm) return null;

    const priorNorms = new Set(
      requestData.turns.flatMap((t) =>
        t.judgeRoasts.map((r) => stripNameForCompare(r.line, p1Name, p2Name)),
      ),
    );
    if (priorNorms.has(p1Norm) || priorNorms.has(p2Norm)) return null;

    const startsWithName = (line: string, name: string): boolean => {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`^\\s*${escaped}(?:\\s+(?:bhai|ji|beta|sahab|saab))?\\s*[,:!-]`, 'i').test(line);
    };
    if (p1Name.toLowerCase() !== p2Name.toLowerCase()) {
      if (startsWithName(p1Line, p2Name) && !startsWithName(p1Line, p1Name)) return null;
      if (startsWithName(p2Line, p1Name) && !startsWithName(p2Line, p2Name)) return null;
    }
  }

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
  const previousRoasts = request.turns.flatMap((turn) =>
    turn.judgeRoasts.map((r) => r.line),
  );

  const scriptInstruction =
    scriptMode === 'devanagari'
      ? 'Write ruling, punishment, and both final roasts in short natural Hindi (Devanagari).'
      : 'Write ruling, punishment, and both final roasts in short, natural Roman Hinglish with desi courtroom flavor.';

  const persona = getJudgePersona(request.judgeId);
  const personaStyle = scriptMode === 'devanagari' ? persona.promptStyleHi : persona.promptStyleRoman;

  return JSON.stringify({
    caseText: request.caseText,
    playerNames: request.playerNames,
    turns: compactTurns,
    ...(previousRoasts.length > 0 ? { previousRoasts: previousRoasts.slice(-4) } : {}),
    judgePersona: personaStyle,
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
    const persona = getJudgePersona(requestData.judgeId);
    const personaInstruction =
      scriptMode === 'devanagari' ? persona.promptStyleHi : persona.promptStyleRoman;
    const live = await runProviderWaterfall(
      `${VERDICT_SYSTEM_PROMPT}\n\nSELECTED JUDGE PERSONA:\n${personaInstruction}`,
      buildVerdictUserPrompt(requestData, scriptMode),
      (parsed) => normalizeVerdictResponse(parsed, requestData, scriptMode),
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
