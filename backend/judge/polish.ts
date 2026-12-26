import { cleanSpokenHinglishSentence } from '../../shared/hinglishSpeech';
import {
  cleanText,
  getClientIp,
  isIpRateLimited,
  isPlainObject,
  isSafeOutputText,
  readJsonBody,
  runProviderWaterfall,
  setCommonHeaders,
  type ApiRequest,
  type ApiResponse,
} from './_providers';

const MAX_INPUT_LENGTH = 240;

const POLISH_SYSTEM_PROMPT = `You clean up messy Hindi / Roman Hinglish speech-to-text transcriptions for a lighthearted roommate court app.
Rules:
1. Repair speech-recognition typos, broken word boundaries, repeated filler stutters, and basic grammar/punctuation ONLY.
2. NEVER invent new facts, names, accusations, or claims. Keep the user's exact meaning.
3. Match the requested script strictly:
   - "roman": crisp natural Roman Hinglish (capitalized start, proper punctuation like "?" or ".").
   - "devanagari": natural Hindi in Devanagari script with proper punctuation ("?" or "।").
4. Keep output concise and within maxLength characters.
Return STRICT JSON only: { "cleanedText": "string" }`;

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

  if (!isPlainObject(rawBody)) {
    res.status(400).json({ error: 'Request body must be a JSON object.' });
    return;
  }

  const rawText = cleanText(rawBody.text, MAX_INPUT_LENGTH);
  if (!rawText) {
    res.status(400).json({ error: `text must be a non-empty string up to ${MAX_INPUT_LENGTH} characters.` });
    return;
  }

  const scriptMode = rawBody.scriptMode === 'devanagari' ? 'devanagari' : 'roman';
  const maxLength =
    typeof rawBody.maxLength === 'number' && Number.isFinite(rawBody.maxLength)
      ? Math.max(40, Math.min(220, Math.round(rawBody.maxLength)))
      : 140;
  const alternatives = Array.isArray(rawBody.alternatives)
    ? rawBody.alternatives
        .slice(0, 3)
        .map((item) => cleanText(item, MAX_INPUT_LENGTH))
        .filter((item): item is string => Boolean(item))
    : [];
  const kind = rawBody.kind === 'turn' ? 'turn' : 'case';

  const localCleaned = cleanSpokenHinglishSentence(rawText, scriptMode, maxLength);
  const rateLimited = isIpRateLimited(getClientIp(req));

  if (!rateLimited) {
    const userPrompt = JSON.stringify({
      text: localCleaned || rawText,
      rawText,
      ...(alternatives.length > 0 ? { alternatives } : {}),
      kind,
      scriptMode,
      maxLength,
    });

    const live = await runProviderWaterfall<{ cleanedText: string }>(
      POLISH_SYSTEM_PROMPT,
      userPrompt,
      (parsed) => {
        if (!isPlainObject(parsed) || typeof parsed.cleanedText !== 'string') return null;
        const candidate = cleanText(parsed.cleanedText, maxLength);
        if (!candidate || !isSafeOutputText(candidate)) return null;
        return {
          cleanedText: cleanSpokenHinglishSentence(candidate, scriptMode, maxLength) || candidate,
        };
      },
      180,
    );

    if (live) {
      res.setHeader('X-Judge-Source', 'live');
      res.setHeader('X-Judge-Provider', live.providerId);
      res.status(200).json({
        cleanedText: live.result.cleanedText,
        changed: live.result.cleanedText !== rawText,
        source: 'live',
      });
      return;
    }
  }

  res.setHeader('X-Judge-Source', 'fallback');
  res.setHeader('X-Judge-Provider', 'local-cleaner');
  res.status(200).json({
    cleanedText: localCleaned || rawText.slice(0, maxLength),
    changed: (localCleaned || rawText) !== rawText,
    source: 'fallback',
  });
}
