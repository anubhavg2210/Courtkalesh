# Court Kalesh — Complete MVP PRD & 2-Developer Build Blueprint

## Is document ka purpose

Ye PRD coding assistants mein seedha paste karke do developers ko parallel kaam karne dene ke liye hai. Isme **Hindi-first product**, dono players ko roast karne wala judge, aur **real meme voice clips** core requirements hain. AI-generated robotic voice aur fake emoji-only meme substitutes main experience nahi honge.

## 1. Product overview

**Naam:** Court Kalesh  
**Concept:** Indian roommates apna chhota ghar ka kalesh—last Maggi, AC temperature, bartan, chips, Wi-Fi bill—mock courtroom mein laate hain. Dono apni baat voice/text mein rakhte hain. AI judge har turn ke baad **dono participants ko alag personalized roast** deta hai. Screen par roast text aata hai aur event ke hisaab se real meme voice/video reaction chalta hai. Aakhir mein dramatic verdict aur harmless punishment hota hai.

**Audience:** College roommates, flatmates, friends, aur hackathon demo audience.  
**Language:** Hindi-first, Devanagari default; optional Roman Hindi input/display. Natural Hinglish slang allowed.

## 2. MVP scope

- Responsive web app, phone-first, laptop par bhi usable.
- Ek courtroom session, do named players.
- Pass-and-play on one phone is first guaranteed mode.
- Optional 4-letter online room code; do-phone realtime mode comes after local loop.
- Ek case prompt, har player ka ek short statement, har statement ke baad dono ko AI roast, ek final verdict/punishment.
- Push-to-talk speech recognition with editable transcript; typed input always works.
- **Seven curated local meme reactions:** visual GIF/WebP/MP4 plus real short voice/audio cue for each reaction key where available; separate short gavel sound.
- TTS mute toggle is optional fallback/accessibility only. Real meme voice clips are the default sound payoff.
- Shareable final judgment card and replay case.

### Not in MVP

Login/accounts, payment, points/leaderboards, persistent public history, always-on microphone, user-uploaded media, video generation, and a large meme editor.

## 3. Game flow

1. Setup screen: enter two player names and the dispute, choose sample case, choose pass-and-play or online room.
2. Player 1 gets a short turn. Push-to-talk or type; transcript can be edited before submit.
3. On submit, instantly show the `judge_buffering` reaction while the judge request runs.
4. Judge response contains a roast for **Player 1 and Player 2**, even though only Player 1 spoke. Show both as separate named cards; play the mapped real meme voice reaction.
5. Player 2 gets the same short turn. Repeat: both named roast cards plus a relevant meme reaction.
6. Judge returns winner, short ruling, safe/funny punishment, both final roasts, and final meme key.
7. Verdict card offers share and replay.

## 4. UX and visual direction

- Fun, dramatic Indian courtroom arcade; don’t make it look like a chatbot or admin dashboard.
- Dark plum/near-black base, hot pink, haldi yellow, cyan highlights, cream text.
- Judge character centered, roommates on left/right, current speaker clearly active.
- Setup has sample dispute pills: “AC 18 vs 24”, “Sink mein bartan”, “Last Maggi”, “Wi-Fi bill split”.
- Court screen: case title, round progress, player name/avatar cards, voice/text input, editable transcript, both roast cards, reaction animation/audio, mute toggle.
- Verdict screen: winner, dramatic ruling, punishment, real meme reaction, share/replay controls.
- Thumb-friendly controls, readable type, no horizontal scrolling. Respect reduced-motion preference.
- UI and AI judge copy default to Hindi in Devanagari. Roman Hindi can be a user preference. Don’t put all interface copy in English.

## 5. Real meme media requirements

- Meme images/video/voice clips must be actual media files placed in `public/memes/`; do not replace requested memes with emoji, generated placeholder images, synthetic celebrity voices, or plain text cards.
- Frontend must have a strict `reactionKey -> {visual, audio, label}` map. Each reaction plays its selected local assets; preload the likely next clip and never wait for audio before rendering roast text.
- If a required asset file is absent, show a **development missing-asset notice** listing the exact filename. Do not silently pretend an emoji is the requested meme.
- Keep each reaction audio short (about 0.5–2.5 seconds), normalize clip volume, and make mute available. Let the roast text remain visible during playback.
- The AI selects a reaction key. It does not imitate a celebrity or invent a voice.
- Team-requested candidates include “Bolo Zubaan Kesari” and “Udta Hi Phiroon” escape/celebration style. Confirm which exact “Udta…” clip the team means before mapping it.
- Research candidates and discovery links live in `MEME_LIBRARY_RESEARCH.md`. Those links are a catalog/search starting point; actual selected media files still need to be supplied by the team.

### Seven required core keys/files

| Reaction key | Visual file | Audio file | Use |
|---|---|---|---|
| `court_open` | `court_open.webp` | `court_open.mp3` | Start case / judge entrance |
| `poor_me` | `poor_me.gif` | `poor_me.mp3` | Player presents self as helpless victim |
| `weak_excuse` | `weak_excuse.gif` | `weak_excuse.mp3` | Weak or suspicious excuse |
| `contradiction` | `contradiction.gif` | `contradiction.mp3` | Judge notices conflicting claims |
| `judge_buffering` | `judge_buffering.gif` | `judge_buffering.mp3` | Immediate while AI responds |
| `verdict_win` | `verdict_win.gif` | `verdict_win.mp3` | Winner / final ruling |
| `verdict_lose` | `verdict_lose.gif` | `verdict_lose.mp3` | Loser / punishment reaction |

Also include `gavel.mp3`. If a separate audio file isn’t selected for a key, Dev A must report it as missing rather than substitute synthetic or emoji-only content.

## 6. Tech stack and architecture

- **Frontend:** React + TypeScript + Vite + Tailwind CSS.
- **Speech input:** browser-native `SpeechRecognition`, language `hi-IN` (test Roman/Hinglish speech on target phones), typed fallback, editable transcript. Hide or disable mic gracefully if unsupported.
- **Optional judge TTS:** `window.speechSynthesis` only as accessibility fallback; real meme voice clips are the default reaction voice.
- **AI judge:** fast JSON-capable LLM via server-side endpoints. Never expose provider key in `VITE_*` or browser bundle.
- **Realtime optional layer:** Supabase Realtime Broadcast + Presence; no database tables required for the first room-sync MVP.
- **Media:** local files in `/public/memes/`, explicit event mapping and fallback errors.
- **Deployment:** Vercel serverless functions or Supabase Edge Functions; choose one and keep API shape stable.

## 7. Suggested repository structure

```text
court-kalesh/
├── public/
│   └── memes/                         # Dev A: selected real meme visual/audio files
│       ├── court_open.webp
│       ├── court_open.mp3
│       ├── poor_me.gif
│       ├── poor_me.mp3
│       ├── weak_excuse.gif
│       ├── weak_excuse.mp3
│       ├── contradiction.gif
│       ├── contradiction.mp3
│       ├── judge_buffering.gif
│       ├── judge_buffering.mp3
│       ├── verdict_win.gif
│       ├── verdict_win.mp3
│       ├── verdict_lose.gif
│       ├── verdict_lose.mp3
│       └── gavel.mp3
├── src/
│   ├── shared/
│   │   ├── types.ts                   # Shared contract; lock on day 1
│   │   └── mockJudge.ts               # Deterministic Hindi fallbacks + cases
│   ├── components/                    # Dev A
│   │   ├── SetupScreen.tsx
│   │   ├── Courtroom.tsx
│   │   ├── TurnInput.tsx
│   │   ├── MemeOverlay.tsx
│   │   └── VerdictCard.tsx
│   ├── lib/
│   │   ├── memeMap.ts                 # Dev A: key -> local visual/audio/label
│   │   ├── speech.ts                  # Dev A: STT + optional TTS/mute
│   │   ├── judgeClient.ts             # Dev A: API + mock fallback
│   │   └── realtime.ts                # Dev B: Supabase Broadcast wrapper
│   ├── App.tsx                        # Dev A: state machine
│   └── main.tsx
├── api/
│   └── judge/
│       ├── roast.ts                   # Dev B
│       └── verdict.ts                 # Dev B
├── .env.example
└── package.json
```

## 8. Shared TypeScript contract

Lock this on day 1 so the two developers’ AI coding tools don’t invent incompatible shapes.

```ts
export type ReactionKey =
  | 'court_open'
  | 'poor_me'
  | 'weak_excuse'
  | 'contradiction'
  | 'judge_buffering'
  | 'verdict_win'
  | 'verdict_lose';

export type PlayerSlot = 'player1' | 'player2';
export type RoomStatus = 'setup' | 'p1_turn' | 'p2_turn' | 'verdict';

export interface Room {
  id: string;
  joinCode: string;
  status: RoomStatus;
  player1Name: string;
  player2Name: string;
  currentTurn: PlayerSlot;
  caseText: string;
  createdAt: string;
}

export interface PlayerRoast {
  player: PlayerSlot;
  line: string;
}

export interface Turn {
  roomId: string;
  player: PlayerSlot;
  transcript: string;
  submittedAt: string;
  judgeRoasts: PlayerRoast[]; // must contain both players
  reactionKey: ReactionKey;
}

export interface Verdict {
  roomId: string;
  winner: PlayerSlot;
  ruling: string;
  punishment: string;
  roasts: PlayerRoast[]; // final roast for both players
  reactionKey: 'verdict_win' | 'verdict_lose';
  createdAt: string;
}

export interface RoastRequest {
  caseText: string;
  playerNames: { player1: string; player2: string };
  speaker: PlayerSlot;
  transcript: string;
  priorTurns: Turn[];
}

export interface RoastResponse {
  roasts: PlayerRoast[]; // exactly one roast for each player
  judgeLine: string;
  reactionKey: ReactionKey;
}

export interface VerdictRequest {
  caseText: string;
  playerNames: { player1: string; player2: string };
  turns: Turn[];
}

export interface VerdictResponse {
  winner: PlayerSlot;
  ruling: string;
  punishment: string;
  roasts: PlayerRoast[];
  reactionKey: 'verdict_win' | 'verdict_lose';
}

export type RealtimeEvent =
  | { type: 'CASE_OPENED'; payload: Room }
  | { type: 'TURN_SUBMITTED'; payload: Turn }
  | { type: 'VERDICT_READY'; payload: Verdict }
  | { type: 'GAME_RESET' };
```

## 9. Developer task split

### Developer A — Frontend, game UI, voice, memes, demo UX

**Goal:** Build a complete pass-and-play game with `mockJudge.ts`, with real local meme files playing from the strict map.

- `SetupScreen.tsx`: names, dispute, sample pills, pass-and-play/online option, Court start.
- `Courtroom.tsx`: case title, active turn, transcripts, both judge roast cards, round progress.
- `TurnInput.tsx`: 220-character editable transcript, live counter, push-to-talk, typed fallback.
- `MemeOverlay.tsx` and `memeMap.ts`: all seven reaction keys mapped to real local visuals/audio plus a clear missing-file report.
- Play `judge_buffering` immediately on submit; after response show two roast cards and play the selected meme voice clip. Do not use AI-generated voice as the main reaction.
- `speech.ts`: Web Speech API STT with `hi-IN`; optional TTS fallback and mute toggle; unsupported browser must not crash.
- `VerdictCard.tsx`: winner, ruling, punishment, both final roasts, final meme, share/copy and replay.
- `judgeClient.ts`: call `/api/judge/roast` and `/api/judge/verdict`, 4.5-second timeout, mock fallback.
- Keep frontend work inside `src/components/`, `src/lib/memeMap.ts`, `src/lib/speech.ts`, `src/lib/judgeClient.ts`, `src/App.tsx`, and `public/memes/`.

### Developer B — Backend AI judge, guardrails, realtime

**Goal:** Fast strict-JSON Hindi-first judge endpoints and optional lightweight Supabase Broadcast sync.

- Implement `api/judge/roast.ts` and `api/judge/verdict.ts` using `LLM_API_KEY` server-side only.
- Validate POST body, reject empty/overlong transcript, use 4-second abort timeout.
- Validate model JSON strictly. Every roast response must include one short roast for each player; verdict also includes both final roasts.
- If provider output is invalid, unavailable, or times out, return a valid safe fallback from `src/shared/mockJudge.ts` with HTTP 200.
- System prompt: Hindi-first, short, friendly roast of arguments/harmless habits only; safe reversible punishment.
- Implement `src/lib/realtime.ts` helpers: create room channel, broadcast event, subscribe to events. Supabase Broadcast only; no tables for MVP.
- Keep realtime optional until local pass-and-play works.
- Own `.env.example` and deployment environment setup. Never place secrets in `VITE_*`.

## 10. Judge prompt

```text
You are Judge Kalesh, a dramatic and witty Indian mock-courtroom judge settling petty roommate disputes.
Language: short, natural Hindi in Devanagari. You may use familiar Hinglish slang where it improves the joke.

Rules:
1. Roast weak logic and harmless roommate habits only. Never attack identity, caste, religion, appearance, body, health, sexuality, trauma, or real vulnerability.
2. After every submitted turn, return one personalized short roast for EACH of the two players, including the player who did not speak.
3. Keep each roast short (about 1 sentence / under 18 words). Keep judgeLine short too.
4. Verdict punishments must be silly, safe, reversible household tasks (make chai, replace chips, wash two plates).
5. Never threaten, humiliate, or create a real-world legal claim.
6. Return strict JSON only. Do not add markdown or extra commentary.
7. Use only the allowed reactionKey enum. The frontend plays the real local meme voice mapped to that key; you do not generate or imitate voices.
```

## 11. Latency behavior

- On turn submit, immediately render the buffering meme and lock the active submit button.
- Backend timeout: 4 seconds. Frontend timeout/fallback: 4.5 seconds.
- Return compact JSON only; do not send large unrelated conversation history.
- Keep a local deterministic fallback so the game never stalls.
- Start meme audio only after response key is known, while showing roast text immediately. Audio completion must not block the next turn.

## 12. 6-hour hackathon timeline

| Milestone | Time | Definition of done |
|---|---:|---|
| Contract lock | 0:00–0:30 | `types.ts`, reaction keys, mock judge agreed and committed |
| Parallel build | 0:30–3:30 | Dev A completes pass-and-play UI; Dev B completes endpoints + realtime wrapper |
| AI hook-up | 3:30–4:30 | UI calls judge endpoints; both players’ roast cards appear; fallback verified |
| Two-phone sync | 4:30–5:15 | Optional room code and turn state sync on two phones |
| Meme assets + polish | 5:15–6:00 | Seven real meme visuals/voice cues added; Android Chrome/iPhone Safari smoke demo and 60-second rehearsal |

If time is tight, preserve the complete one-phone loop, real meme playback, and both-player roasts before spending time on two-phone sync.

## 13. Copy-paste prompt for Developer A

Use [DEV_A_ANTIGRAVITY_PROMPT.md](./DEV_A_ANTIGRAVITY_PROMPT.md), which scopes Antigravity to frontend/game experience and requires real local meme media rather than placeholders.

## 14. Meme research

Use [MEME_LIBRARY_RESEARCH.md](./MEME_LIBRARY_RESEARCH.md) for researched candidates, event mapping, source catalogs, and starter asset-manifest guidance. It is a curated research pack, not an exhaustive internet archive.
