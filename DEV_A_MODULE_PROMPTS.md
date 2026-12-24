# Developer A — Antigravity ke liye 5 Sequential Module Prompts

## Antigravity mein kaise chalana hai

1. Project root mein `PRD.md` aur `DEV_A_MODULE_PROMPTS.md` rakho.
2. Pehle Module 1 prompt paste karo. Uska kaam complete/review hone ke baad hi Module 2 paste karo.
3. Har module ke baad Antigravity se changed files aur missing requirements ka short summary lo.
4. Har prompt ko ek hi clean scope diya hai. Antigravity ko ek module mein agle module ka kaam shuru nahi karna chahiye.

## Start se pehle ye files zaroor hon

- `PRD.md` — product scope, shared TypeScript contract, module boundaries, acceptance criteria.
- `DEV_A_MODULE_PROMPTS.md` — ye prompts.
- `MEME_LIBRARY_RESEARCH.md` — candidate meme/event mapping and discovery sources.
- `src/shared/types.ts` — Module 1 banayega; baaki modules ise follow karenge.
- `src/shared/mockJudge.ts` — Module 1 banayega; local game/fallback isi se chalega.
- `public/memes/` — real selected media files yahan rakhe jayenge. File list neeche hai.

### Real meme files ki checklist

```text
public/memes/court_open.webp
public/memes/court_open.mp3
public/memes/poor_me.gif
public/memes/poor_me.mp3
public/memes/weak_excuse.gif
public/memes/weak_excuse.mp3
public/memes/contradiction.gif
public/memes/contradiction.mp3
public/memes/judge_buffering.gif
public/memes/judge_buffering.mp3
public/memes/verdict_win.gif
public/memes/verdict_win.mp3
public/memes/verdict_lose.gif
public/memes/verdict_lose.mp3
public/memes/gavel.mp3
```

Ye exact team-selected files hain. Antigravity ko internet se clips download/scrape nahi karne; missing file par exact filename report karna hai. Chuni hui meme clip na mile toh module audio fake nahi karega. Dev mode mein missing-asset report dikhe, aur local judge text/flow phir bhi usable rahe.

---

## Module 1 — Foundation, shared contract, local judge

```text
I am Developer A for Court Kalesh. Read PRD.md and the module instructions in DEV_A_MODULE_PROMPTS.md before editing.

Do ONLY Module 1: create the React + TypeScript + Vite + Tailwind project foundation, shared data contract, sample disputes, and deterministic local mock judge. Do not build the actual setup/courtroom/verdict UI yet. Do not implement Developer B's API or Supabase realtime.

Create the agreed files:
- src/shared/types.ts: use the exact ReactionKey, PlayerSlot, RoomStatus, Room, PlayerRoast, Turn, Verdict, RoastRequest, RoastResponse, VerdictRequest, VerdictResponse, and RealtimeEvent types from PRD.md.
- src/shared/mockJudge.ts: export sample disputes plus deterministic Hindi-first roast and verdict functions. Every roast result MUST contain exactly one roast for player1 and one for player2. Verdict must also roast both players and return safe, reversible household punishment.
- Minimal App.tsx/main.tsx/CSS shell that starts and renders without errors; no actual feature screens yet.
- Tailwind and Vite config needed by this project.

Use Hindi in Devanagari by default; keep optional Roman Hindi support possible in types/state later. Keep jokes about arguments, chores, chai, snacks, AC, Wi-Fi, and remote. Never target identity, body, health, caste, religion, sexuality, trauma, or vulnerability. Keep output short.

Do not invent a different contract. At the end report created files, run command, and any dependency/setup issue. Stop after Module 1.
```

**Module 1 done when:** app shell starts, types compile, sample cases exist, and mock judge returns two named-player roast records every time.

---

## Module 2 — Setup screen and game state machine

```text
Continue Court Kalesh using PRD.md and DEV_A_MODULE_PROMPTS.md. Read the existing code and src/shared/types.ts/mockJudge.ts first.

Do ONLY Module 2: build the Hindi-first setup screen and the app's local pass-and-play state machine. Do not implement speech input, meme playback, real API calls, or Supabase.

Implement:
- SetupScreen.tsx with player 1/player 2 names, dispute text, 3–4 sample dispute chips, and Pass & Play / Online Room choice (online can be a disabled “next module/coming soon” state for now).
- Start Court action opens a local session and shows current player/turn in a simple temporary court shell.
- State transitions: setup -> p1_turn -> p2_turn -> verdict placeholder -> reset. Use the exact RoomStatus/PlayerSlot contract.
- Validate/trim names and case. Provide sensible defaults. Keep UI usable on mobile and desktop.
- Hindi Devanagari UI by default; optional Roman Hindi setting toggle is okay if simple.

Do not change shared types without asking. Do not make mock local state pretend to be online multiplayer. Do not work on meme files yet. Stop after Module 2 and report files changed plus any blockers.
```

**Module 2 done when:** host can enter names/case, select sample case, start, and progress through the local turn states/reset without backend.

---

## Module 3 — Courtroom, turn input, and voice capture

```text
Continue Court Kalesh. Read PRD.md, DEV_A_MODULE_PROMPTS.md, and the existing types/state/UI before editing.

Do ONLY Module 3: build the live courtroom turn experience and push-to-talk text capture. Do not implement meme playback, live AI API calls, or Supabase.

Implement:
- Courtroom.tsx showing case banner, both player cards, current speaker highlight, turn progress, transcript timeline, judge status, and an obvious submit area.
- TurnInput.tsx with push-to-talk mic, editable transcript textarea, 220-character max/counter, typed fallback, and submit action.
- lib/speech.ts wrapper around browser SpeechRecognition with `hi-IN` locale. Keep typing available if the API is unavailable or mic permission is denied; don’t crash. Stop recognition immediately after the user turn ends; no background listening.
- Mock judge response after submit: render BOTH named-player roast cards after every turn, then advance to the other player. Keep mock responses quick and deterministic.
- Use local state only; preserve module 2 setup and reset flow.

No browser TTS as the primary voice. Do not invent fake audio. Do not change the shared API contract. Stop after Module 3 and report files changed and browser limitations.
```

**Module 3 done when:** both players can speak or type one turn each, edit transcript, submit, and see two separate roast cards; the mic gracefully degrades to typing.

---

## Module 4 — Judge API client and AI roast/verdict integration

```text
Continue Court Kalesh. Read PRD.md, DEV_A_MODULE_PROMPTS.md, shared types, mockJudge.ts, and current game flow first.

Do ONLY Module 4: implement the frontend judge client and connect the existing game flow to the documented backend endpoints. Do not create or modify backend endpoints. Do not implement Supabase realtime or meme media playback.

Implement `src/lib/judgeClient.ts`:
- POST RoastRequest to `/api/judge/roast` and VerdictRequest to `/api/judge/verdict`.
- Use AbortController with a 4.5-second frontend timeout.
- Validate JSON shape and verify both player slots are present in each response's roasts. Reject malformed/missing roast results.
- On network error, timeout, invalid JSON, or invalid reaction key, silently use the matching deterministic mockJudge fallback so demo can continue.
- Do not place any LLM API key in frontend code or VITE environment variables.

Connect one judge call after each submitted turn and one for final verdict. While waiting, immediately show the existing `judge_buffering` state. Do not wait for media. Keep personalized roast text visible; do not make generated TTS the main audio.

Use the exact response interfaces in src/shared/types.ts. Don’t modify them. Stop after Module 4 and report the backend contract assumed and changed files.
```

**Module 4 done when:** local game calls both endpoints, displays both personalized roasts, handles timeout/fallback, and never exposes a secret key.

---

## Module 5 — Real meme media, verdict card, and final integration

```text
Continue Court Kalesh. Read PRD.md, MEME_LIBRARY_RESEARCH.md, DEV_A_MODULE_PROMPTS.md, and the current game flow before editing.

Do ONLY Module 5: implement the strict local meme map/player, verdict card/share flow, and integrate actual supplied meme media into the existing game. Do not scrape/download media from the internet. Do not create fake meme pictures, emoji-only substitutes, or synthetic celebrity voices.

Implement:
- `src/lib/memeMap.ts`: map all seven ReactionKey values to exact files under `/memes/`, label, and fallback caption.
- `MemeOverlay.tsx`: show the corresponding actual GIF/WebP visual and play the corresponding short MP3/voice clip. Preload likely assets; normalize volume; provide mute; audio must never block roast text or next turn.
- Play `judge_buffering` immediately on submit; after response show both roast cards and play response reaction key; on verdict play winner/loser reaction plus gavel cue as appropriate.
- `VerdictCard.tsx`: winner, ruling, harmless punishment, both final roast cards, meme reaction, Web Share API with clipboard fallback, replay.
- Missing asset handling: in development, list exact missing filenames. Never silently replace missing real meme voice with emoji/TTS. The app's typed/game flow can continue while reporting missing media.
- Use only these agreed filenames (if a file is absent, report it):
  `court_open.webp`, `court_open.mp3`, `poor_me.gif`, `poor_me.mp3`, `weak_excuse.gif`, `weak_excuse.mp3`, `contradiction.gif`, `contradiction.mp3`, `judge_buffering.gif`, `judge_buffering.mp3`, `verdict_win.gif`, `verdict_win.mp3`, `verdict_lose.gif`, `verdict_lose.mp3`, `gavel.mp3` under `public/memes/`.
- Add a Hindi Devanagari/Roman Hindi toggle only if it can be done without breaking the flow. Hindi remains default.

Important: the team must supply selected meme media files. If they are not in the workspace, do not claim actual memes are integrated—wire the exact map and report the missing list for me to provide. Keep the AI responsible for short roast text + reaction key only; play the real clip locally.

Stop after Module 5. Report exact missing media filenames, changed files, and how to run the complete local pass-and-play demo.
```

**Module 5 done when:** actual supplied meme files play for their keys, no meme loading blocks the game, verdict/share/replay works, and any absent files are explicitly listed.

---

## Module order / ownership reminder

1. Foundation and shared contract
2. Setup and local state machine
3. Courtroom, transcript, speech capture
4. Frontend judge API client
5. Real meme player and verdict/share integration

Developer A owns these prompts. Developer B owns the serverless judge endpoints and optional Supabase realtime wrapper. Avoid editing Dev B paths from these prompts.
