import { getJudgePersona, isJudgePersonaId } from '../../shared/judges';
import {
  buildDefaultHandoffPrompt,
  getMockRoast,
  getSamosaAwardForReaction,
  type JudgeScriptMode,
} from '../../shared/mockJudge';
import type {
  PlayerRoast,
  PlayerSlot,
  RoastRequest,
  RoastResponse,
  SamosaAward,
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
const MAX_PRIOR_TURNS = 8;
const MAX_LINE_LENGTH = 280;

const JUDGE_SYSTEM_PROMPT = `You are Judge Kalesh — an overdramatic, deadpan, witty Indian roommate-court judge settling petty household disputes.
Language: natural, casual Roman Hinglish by default (only use Devanagari Hindi if scriptInstruction explicitly requests Devanagari).

VOICE TRANSCRIPT REPAIR:
- When voiceInput is true, transcript is speech-recognition output and may contain small Hindi/Hinglish spelling, word-boundary, or phonetic mistakes.
- Use the case, prior turns, and voiceAlternatives to infer the most likely words. Correct only high-confidence recognition mistakes; never add a new claim or detail.
- Return the cleaned, readable sentence in normalizedTranscript. If uncertain about a phrase, preserve it as heard instead of guessing.
- When voiceInput is false, normalizedTranscript must exactly equal transcript; do not rewrite typed text.

CHARACTER & COURTROOM STYLE:
- Sound like the funniest, sharpest friend playing a dramatic desi mock-courtroom judge who takes Maggi, chips, AC remotes, and sink plates way too seriously.
- Go for ACTUAL punchlines, irony, sarcasm, and playful Indian hostel humor — NEVER write bland filler like "yeh point record par toh gaya, par logic bahar hai" or "aapka bayaan note kiya". Every line must make roommates laugh out loud!
- Use a courtroom phrase naturally in the current-speaker roast and a different courtroom cue in the handoff question. Rotate and avoid repeating previousJudgeLines/previousRoasts:
  examples of flavor: "Order-order!", "katghare mein aaiye", "yeh bayaan record par liya jaata hai", "saboot pesh kijiye", "jirah jaari rahegi", "court ne note kar liya".
- Keep it original. Never copy dialogues from TV shows, comedians, or real courts.

SPECIFICITY, CONTRADICTION & ANTI-REPETITION RULES:
1. Read caseText, speaker, transcript, AND every priorTurn carefully.
2. Write TWO DISTINCT, hilarious, personalized roasts: one for "player1" and one for "player2". Never give both players the same joke or a name-swapped copy.
3. Roast the SPECIFIC claim, loophole, number, object, time, or dramatic excuse from what the players ACTUALLY said (e.g., "raat 2 baje", "2 minute", "Maggi", "yellow spoon"). Generic lines that fit any case are NOT allowed.
4. Check spokenStatus carefully:
   - If a player HAS spoken, tear apart the weakest logic flaw, audacity, or contradiction in their actual transcript(s).
   - If a player has NOT spoken yet, NEVER invent or fabricate an argument for them! Roast their suspicious silence/khamoshi, waiting turn, or role in the case (and tease them about sweating before their turn).
- Check previousJudgeLines and previousRoasts — do NOT repeat an earlier opener, metaphor, or punchline.
- Roast slot mapping MUST be exact: the line for "player": "player1" addresses playerNames.player1 (never open by addressing playerNames.player2), and "player": "player2" addresses playerNames.player2.
- Write complete, natural, grammatically clean everyday Hinglish sentences with clear human logic (setup -> ironic twist -> punchline). Never output invented/gibberish words, broken half-sentences, or awkward literal English-to-Hindi translations.
6. Roast weak logic and harmless roommate habits only. Never target identity, caste, religion, appearance, body, health, sexuality, trauma, or personal vulnerability. Never give real legal threats or penalties.

COURTROOM RESPONSE FLOW:
- judgeLine (under 22 words): punchy, dramatic courtroom reaction to this exact turn (funny verdict-bench commentary, not a robotic acknowledgement).
- roasts (each 1 sharp punchy sentence, under 28 words): distinct, laugh-out-loud roast for player1 and player2 grounded in what they actually said.
- handoffPrompt (one sharp conversational trap question, under 32 words): address nextSpeakerName by name and grill them with a specific cross-examination question that forces them to answer the exact claim, timeline, object, or alibi from the transcript + a court cue ("katghare mein", "adalat poochti hai", "saboot", "jirah"). Never ask bland questions like "aapki kya raai?" or "kaise challenge karoge?".
- Style examples (invent completely ORIGINAL jokes for the actual case — NEVER copy words or phrasing from these examples):
  Input: speaker says, "Maine sirf 10 minute ke liye charger liya tha." (Case: Raat bhar phone charger kaun le gaya?)
  Speaker roast: "Aman, '10 minute' ka matlab tumhari ghadi mein poora raat ka syllabus hota hai kya? Battery mar chuki hai aur tum time-travel bech rahe ho!"
  Listener roast (unspoken): "Rohit, itni khamoshi dekh ke lag raha hai tumhara phone 100% charge hoke witness banne se darr raha hai!"
  Handoff: "Rohit, katghare mein batao—raat 1 baje phone 4% pe tha toh charger ki kidney kisne nikaali?"
  Input: speaker says, "Main bartan nahi dho raha kyunki maine use kiye hi nahi," after prior turn mentioned their plate.
  Speaker roast: "Aman, pehle apni plate ki gawahi di aur ab 'use hi nahi kiya'? Tumhare dono bayaan court mein hi breakup kar chuke hain!"
  Handoff: "Rohit, jirah mein batao—agar plate apni thi hi nahi, toh sink mein usse bheegne ki training kaun de raha tha?"
- reactionKey: one of "court_open" | "poor_me" | "weak_excuse" | "contradiction" | "valid_point" | "judge_buffering" | "verdict_win" | "verdict_lose". Use "valid_point" ONLY when the speaker's statement (bayaan) is genuinely logical, consistent, and backed by concrete evidence or proof. Use "poor_me", "weak_excuse", or "contradiction" when the statement is weak, flimsy, contradictory, or a victim-card excuse.
- samosaAward: snack economy (1 samosa = 5 chai). Rate the speaker's daleel strictly as one of 5, 3, or 1:
  - 5 if you REALLY like their daleel (= 1 samosa; strong, logical, clever, well-backed, or hilarious knockout argument)
  - 3 if you MODERATELY like their daleel (= 3 chai; decent try or partially convincing)
  - 1 if you DO NOT like their daleel (= 1 chai; weak excuse, dodgy claim, or contradiction)

Return STRICT JSON only — no markdown, no code fences, no extra commentary.
Required JSON schema:
{
  "roasts": [
    { "player": "player1", "line": "string" },
    { "player": "player2", "line": "string" }
  ],
  "judgeLine": "string",
  "handoffPrompt": "string",
  "reactionKey": "weak_excuse",
  "samosaAward": 1,
  "normalizedTranscript": "string"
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

  const voiceInput = raw.voiceInput === true;
  const voiceAlternatives = Array.isArray(raw.voiceAlternatives)
    ? raw.voiceAlternatives
        .slice(0, 3)
        .map((candidate) => cleanText(candidate, MAX_TRANSCRIPT_LENGTH))
        .filter((candidate): candidate is string => Boolean(candidate))
    : [];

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
  const judgeId = isJudgePersonaId(raw.judgeId) ? raw.judgeId : undefined;

  return {
    ok: true,
    data: {
      caseText,
      playerNames: { player1, player2 },
      speaker: raw.speaker,
      transcript,
      voiceInput,
      ...(voiceAlternatives.length > 0 ? { voiceAlternatives } : {}),
      priorTurns,
      ...(judgeId ? { judgeId } : {}),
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

function stripNameForCompare(line: string, p1: string, p2: string): string {
  return line
    .toLowerCase()
    .replace(p1.toLowerCase(), '')
    .replace(p2.toLowerCase(), '')
    .replace(/[^a-z0-9\u0900-\u097F]+/g, ' ')
    .trim();
}

const GROUNDING_STOP_WORDS = new Set([
  'main', 'maine', 'mujhe', 'mera', 'meri', 'mere', 'tum', 'tumne', 'aap', 'aapne',
  'aapka', 'aapki', 'bas', 'sirf', 'just', 'only', 'ke', 'ki', 'ka', 'ko', 'se',
  'par', 'aur', 'hai', 'hain', 'tha', 'thi', 'the', 'nahi', 'nahin', 'toh', 'to',
  'yeh', 'ye', 'woh', 'wo', 'ab', 'bhi', 'kya', 'kyun', 'kyunki', 'liya', 'liye',
  'karo', 'kar', 'kiya', 'diya', 'their', 'they', 'you', 'your',
  'the', 'and', 'for', 'from', 'with', 'that', 'this', 'was', 'were', 'have', 'had',
  'not', 'but', 'what', 'when', 'where', 'which', 'does', 'did',
]);

function wordCount(text: string): number {
  return text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

function hasEvidenceAnchor(
  line: string,
  sourceText: string,
  playerNames: RoastRequest['playerNames'],
): boolean {
  const lineIsDevanagari = /[\u0900-\u097F]/.test(line);
  const sourceIsDevanagari = /[\u0900-\u097F]/.test(sourceText);
  // Roman Hinglish and Devanagari use different words for the same claim; avoid false
  // rejection when the selected output script differs from the user's transcript.
  if (lineIsDevanagari !== sourceIsDevanagari) return true;

  const protectedNames = new Set(
    Object.values(playerNames).flatMap((name) =>
      name.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [],
    ),
  );
  const sourceWords = sourceText.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const evidence = new Set(
    sourceWords.filter((word) => {
      const length = Array.from(word).length;
      return (length >= 3 || /^\d+$/.test(word)) &&
        !GROUNDING_STOP_WORDS.has(word) &&
        !protectedNames.has(word);
    }),
  );

  // When the user only says a generic denial, there may be no concrete term to match.
  if (evidence.size === 0) return true;

  const answerWords = new Set(line.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
  return [...evidence].some((word) => answerWords.has(word));
}

function hasKnownAwkwardRomanPhrasing(text: string): boolean {
  return /\b(?:win\s+karta\s+hai|sirf\s+bhookh\s+joda|crime\s+hai)\b/i.test(text);
}

function hasUnsupportedYear(text: string, requestData: RoastRequest): boolean {
  const source = [requestData.caseText, requestData.transcript, ...requestData.priorTurns.map((turn) => turn.transcript)]
    .join(' ');
  const years = text.match(/\b(?:19|20)\d{2}\b/g) ?? [];
  return years.some((year) => !source.includes(year));
}

function isSilenceGrounded(line: string): boolean {
  return /\b(?:chup|chupchap|silent|silence|khamosh|khamoshi|khaamosh|khaamoshi|shant|shaant|wait|waiting|baari|pending|intezar|intezaar|bola\s+nahi|bolna\s+baaki|bayaan\s+aaya\s+nahi|abhi\s+tak\s+nahi|jawaab|jawab|no\s+reply|quiet|parda|sannata)\b|ख़ामोशी|खामोशी|चुप|शांत|बारी|बयान\s+आया\s+नहीं|इंतज़ार|इंतजार|सन्नाटा|जवाब/i.test(line);
}

function normalizeForRepeatCheck(line: string): string {
  return line.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function hasCourtroomCue(text: string, scriptMode: JudgeScriptMode): boolean {
  const lower = text.toLowerCase();
  const cues = scriptMode === 'roman'
    ? ['order', 'adalat', 'court', 'katghare', 'katghara', 'bayaan', 'record', 'saboot', 'jirah', 'gawah', 'pesh', 'sunwai', 'mukadma', 'faisla', 'objection']
    : ['अदालत', 'कोर्ट', 'कटघरे', 'बयान', 'रिकॉर्ड', 'सबूत', 'जिरह', 'गवाह', 'पेश', 'सुनवाई', 'मुकदमा', 'फ़ैसला', 'फैसला', 'ऑर्डर', 'आपत्ति'];
  return cues.some((cue) => lower.includes(cue));
}

function addCourtroomVoice(line: string, requestData: RoastRequest, scriptMode: JudgeScriptMode): string {
  if (hasCourtroomCue(line, scriptMode)) return line;

  const persona = getJudgePersona(requestData.judgeId);
  const prefixes = scriptMode === 'roman'
    ? persona.roastCuePrefixesRoman
    : persona.roastCuePrefixesHi;
  const seedText = `${requestData.caseText}|${requestData.speaker}|${requestData.transcript}`;
  let seed = 0;
  for (const char of seedText) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
  return `${prefixes[seed % prefixes.length]} ${line}`;
}

function isContextualCourtQuestion(
  text: string,
  requestData: RoastRequest,
  scriptMode: JudgeScriptMode,
): boolean {
  if (!text.includes('?')) return false;
  const nextSpeaker: PlayerSlot = requestData.speaker === 'player1' ? 'player2' : 'player1';
  const nextName = requestData.playerNames[nextSpeaker];
  const lower = text.toLowerCase();
  if (!lower.includes(nextName.toLowerCase()) || !hasCourtroomCue(text, scriptMode)) return false;

  const source = [requestData.caseText, requestData.transcript, ...requestData.priorTurns.map((t) => t.transcript)]
    .join(' ')
    .toLowerCase();
  const stopWords = new Set([
    'main', 'mujhe', 'mera', 'meri', 'mere', 'maine', 'bas', 'sirf', 'ke', 'ki', 'ka', 'ko', 'se', 'par', 'aur', 'hai', 'hain', 'tha', 'thi', 'the', 'nahi', 'nahin', 'toh', 'that', 'this', 'with', 'from', 'have', 'just', 'into', 'your', 'you', 'what', 'when', 'where', 'which', 'does', 'did', 'for', 'the', 'and', 'was', 'were',
  ]);
  const sourceWords = source.match(/[\p{L}\p{N}]{3,}/gu) ?? [];
  return sourceWords.some((word) => word.length >= 3 && !stopWords.has(word) && lower.includes(word));
}

function normalizeRoastResponse(
  raw: unknown,
  requestData: RoastRequest,
  scriptMode: JudgeScriptMode,
): RoastResponse | null {
  if (!isPlainObject(raw)) return null;
  const candidateTranscript = cleanText(raw.normalizedTranscript, MAX_TRANSCRIPT_LENGTH);
  if (requestData.voiceInput && !candidateTranscript) return null;
  requestData = {
    ...requestData,
    transcript: requestData.voiceInput ? candidateTranscript! : requestData.transcript,
  };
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

  if (wordCount(judgeLine) > 24) {
    console.warn(`[roast] rejected: judgeLine wordCount=${wordCount(judgeLine)}`);
    return null;
  }
  if (hasUnsupportedYear(judgeLine, requestData)) {
    console.warn('[roast] rejected: judgeLine unsupported year');
    return null;
  }
  if (scriptMode === 'roman' && hasKnownAwkwardRomanPhrasing(judgeLine)) {
    console.warn('[roast] rejected: judgeLine awkward roman');
    return null;
  }

  // Reject identical / name-swapped clone roasts so both players get distinct punchlines
  const p1Name = requestData.playerNames.player1;
  const p2Name = requestData.playerNames.player2;
  const p1Norm = stripNameForCompare(p1Line, p1Name, p2Name);
  const p2Norm = stripNameForCompare(p2Line, p1Name, p2Name);
  if (p1Norm && p2Norm && p1Norm === p2Norm) return null;

  // Reject swapped-player addressing (e.g., "Rohit, ..." placed in player1's slot)
  const startsWithName = (line: string, name: string): boolean => {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`^\\s*${escaped}(?:\\s+(?:bhai|ji|beta|sahab|saab))?\\s*[,:!-]`, 'i').test(line);
  };
  if (p1Name.toLowerCase() !== p2Name.toLowerCase()) {
    if (startsWithName(p1Line, p2Name) && !startsWithName(p1Line, p1Name)) return null;
    if (startsWithName(p2Line, p1Name) && !startsWithName(p2Line, p2Name)) return null;
  }

  // Reject verbatim repetition of an earlier judgeLine
  const priorJudgeLines = new Set(
    requestData.priorTurns
      .map((t) => (t.judgeLine ?? '').trim().toLowerCase())
      .filter(Boolean),
  );
  if (priorJudgeLines.has(judgeLine.toLowerCase())) return null;

  const latestPriorTextByPlayer = new Map<PlayerSlot, string>();
  for (const turn of requestData.priorTurns) {
    latestPriorTextByPlayer.set(turn.player, turn.transcript);
  }
  const priorRoasts = requestData.priorTurns.flatMap((turn) => turn.judgeRoasts.map((roast) => roast.line));
  const priorHandoffs = requestData.priorTurns
    .map((turn) => turn.handoffPrompt)
    .filter((line): line is string => typeof line === 'string' && Boolean(line.trim()))
    .map(normalizeForRepeatCheck);

  for (const [slot, line] of byPlayer) {
    if (wordCount(line) > 30) {
      console.warn(`[roast] rejected: ${slot} wordCount=${wordCount(line)}`);
      return null;
    }
    if (hasUnsupportedYear(line, requestData)) {
      console.warn(`[roast] rejected: ${slot} unsupported year`);
      return null;
    }
    if (scriptMode === 'roman' && hasKnownAwkwardRomanPhrasing(line)) {
      console.warn(`[roast] rejected: ${slot} awkward roman`);
      return null;
    }
    const source = slot === requestData.speaker
      ? `${requestData.caseText} ${requestData.transcript}`
      : latestPriorTextByPlayer.get(slot) ?? '';
    const grounded = source
      ? hasEvidenceAnchor(line, source, requestData.playerNames)
      : isSilenceGrounded(line);
    if (!grounded) {
      console.warn(`[roast] rejected: ${slot} ungrounded (${source ? 'evidence' : 'silence'}) -> ${line}`);
      return null;
    }
  }

  const currentSpeakerLine = byPlayer.get(requestData.speaker)!;
  const currentSpeakerNorm = normalizeForRepeatCheck(currentSpeakerLine);
  if (priorRoasts.some((line) => normalizeForRepeatCheck(line) === currentSpeakerNorm)) return null;

  const rawHandoff = cleanText(raw.handoffPrompt, MAX_LINE_LENGTH);
  const handoffPrompt = rawHandoff && isSafeOutputText(rawHandoff) &&
      wordCount(rawHandoff) <= 34 &&
      !hasUnsupportedYear(rawHandoff, requestData) &&
      !(scriptMode === 'roman' && hasKnownAwkwardRomanPhrasing(rawHandoff)) &&
      !priorHandoffs.includes(normalizeForRepeatCheck(rawHandoff)) &&
      isContextualCourtQuestion(rawHandoff, requestData, scriptMode)
    ? rawHandoff
    : buildDefaultHandoffPrompt(requestData, scriptMode);

  const reactionKey = isReactionKey(raw.reactionKey) ? raw.reactionKey : 'weak_excuse';
  const samosaAward: SamosaAward =
    raw.samosaAward === 5 || raw.samosaAward === 3 || raw.samosaAward === 1
      ? raw.samosaAward
      : getSamosaAwardForReaction(reactionKey, requestData.transcript);
  const voicedSpeakerLine = addCourtroomVoice(currentSpeakerLine, requestData, scriptMode);
  const roasts: PlayerRoast[] = [
    { player: 'player1', line: requestData.speaker === 'player1' ? voicedSpeakerLine : p1Line },
    { player: 'player2', line: requestData.speaker === 'player2' ? voicedSpeakerLine : p2Line },
  ];

  return {
    roasts,
    judgeLine,
    handoffPrompt,
    reactionKey,
    samosaAward,
    normalizedTranscript: requestData.transcript,
  };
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

  const previousJudgeLines = request.priorTurns
    .map((turn) => turn.judgeLine)
    .filter((line): line is string => typeof line === 'string' && line.trim().length > 0);
  const previousRoasts = request.priorTurns.flatMap((turn) =>
    turn.judgeRoasts.map((r) => r.line),
  );

  const scriptInstruction =
    scriptMode === 'devanagari'
      ? 'Write judgeLine, handoffPrompt, and both roasts in short natural Hindi (Devanagari), with an unmistakable filmi Indian courtroom voice.'
      : 'Write judgeLine, handoffPrompt, and both roasts in short, natural Roman Hinglish with unmistakable filmi desi courtroom diction. The current-speaker roast is spoken first, then a specific new question to the next player.';

  const persona = getJudgePersona(request.judgeId);
  const personaStyle = scriptMode === 'devanagari' ? persona.promptStyleHi : persona.promptStyleRoman;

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
    voiceInput: request.voiceInput === true,
    transcript: request.transcript,
    ...(request.voiceAlternatives?.length ? { voiceAlternatives: request.voiceAlternatives } : {}),
    ...(compactPrior.length > 0 ? { priorTurns: compactPrior } : {}),
    ...(previousJudgeLines.length > 0 ? { previousJudgeLines } : {}),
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

  const parsed = parseRoastRequest(rawBody);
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
      `${JUDGE_SYSTEM_PROMPT}\n\nSELECTED JUDGE PERSONA:\n${personaInstruction}`,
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
