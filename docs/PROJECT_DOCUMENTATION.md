# Court Kalesh — Complete Project Documentation & Presentation (PPT) Blueprint

> **Purpose of this document:** This is the single-source-of-truth technical and product reference for **Court Kalesh** (`v0.1.0`), structured so any team member can build a complete, accurate, visually compelling PowerPoint / Google Slides presentation (hackathon pitch, project demo, or technical review deck) without digging through source code.

---

## Table of Contents

1. [Executive Summary & Pitch Narrative](#1-executive-summary--pitch-narrative)
2. [Problem, Audience & Unique Value Proposition](#2-problem-audience--unique-value-proposition)
3. [Implemented Features & Innovations](#3-implemented-features--innovations)
4. [Complete User Journey & Game State Machine](#4-complete-user-journey--game-state-machine)
5. [System Architecture & Tech Stack](#5-system-architecture--tech-stack)
6. [Backend APIs, Multi-Provider AI Failover & TTS](#6-backend-apis-multi-provider-ai-failover--tts)
7. [Frontend Architecture, UI Design & Speech/Meme Engine](#7-frontend-architecture-ui-design--speechmeme-engine)
8. [Realtime Two-Phone Multiplayer Protocol (Supabase)](#8-realtime-two-phone-multiplayer-protocol-supabase)
9. [Data Contracts & Repository File Reference](#9-data-contracts--repository-file-reference)
10. [Security, Safety, Reliability & Performance Guardrails](#10-security-safety-reliability--performance-guardrails)
11. [Current Project Status, Media Checklist & Automated Tests](#11-current-project-status-media-checklist--automated-tests)
12. [Local Setup, Environment & Deployment Guide](#12-local-setup-environment--deployment-guide)
13. [Ready-to-Use PPT Deck Blueprint (13 Slides + Speaker Notes)](#13-ready-to-use-ppt-deck-blueprint-13-slides--speaker-notes)
14. [Live Demo Script & Judge Q&A Cheat Sheet](#14-live-demo-script--judge-qa-cheat-sheet)

---

## 1. Executive Summary & Pitch Narrative

- **Project Name:** Court Kalesh (`court-kalesh`, v`0.1.0`)
- **Tagline (English / Editorial):** *Your Roommate. Your Problem. Our Court.*
- **Tagline (Hinglish / Hindi):** *Ghar ke chhote jhagde, ab high-court style mein.* / *घर के छोटे झगड़े, अब हाई-कोर्ट स्टाइल में।*
- **One-Sentence Pitch:** Court Kalesh is an Indian roommate mock-courtroom party web app where two players argue everyday domestic disputes via Hinglish/Hindi voice or text, get cross-examined and double-roasted by an AI Judge ("Judge Kalesh") paired with real local Indian meme audio clips, and receive a final winner + harmless household punishment (*gharelu saza*).
- **Core Philosophy:**
  1. **Hindi/Hinglish-First Culture:** Built natively around Indian hostel/flatmate humor—Maggi at 2 AM, sink dishes "soaking" for 3 days, AC 18°C vs fan wars, Wi-Fi bill splits, and stolen phone chargers.
  2. **Arcade Drama, Not a Chatbot:** Bold dark-plum and obsidian courtroom UI with comic highlights, gavel impacts, live audio meme drops, and shareable judgment cards.
  3. **Zero-Stall Demo Reliability:** Multi-provider free LLM failover (`3.5s` backend budget, `4.5s` frontend timeout) backed by a deterministic local `mockJudge` so the courtroom never crashes or hangs—even offline or under rate limits.

---

## 2. Problem, Audience & Unique Value Proposition

### The Problem
- Everyday roommate/hostel disputes (dirty dishes, last snack packet, AC temperature, utility splits, borrowed chargers) either turn into awkward passive-aggressive silence or repetitive arguments with no fun resolution.
- Existing AI chat tools feel like sterile customer-support forms, speak stiff formal English, lack multiplayer flow, and offer no shared social payoff.

### Target Audience
- College hostel roommates and PG/flatmates in India.
- Friend groups at house parties or game nights.
- Hackathon/demo audiences looking for high-energy interactive consumer AI + voice + realtime web apps.

### Why Court Kalesh Stands Out (USP Comparison)

| Dimension | Generic AI Chatbots | **Court Kalesh** |
|---|---|---|
| **Language & Vibe** | Generic formal English | Native **Roman Hinglish** (default) + **Hindi Devanagari** live toggle with desi slang |
| **Voice Input** | English-centric or text-only | Browser `hi-IN` SpeechRecognition + automatic **Devanagari-to-Roman transliteration** |
| **Audio Payoff** | Robotic browser TTS only | **Real local Indian meme audio clips** (*Binod, Nana Patekar, CarryMinati, Emotional Damage*) + **Neural Gemini Male Hinglish Judge Voice** |
| **Multiplayer** | Single-user prompt box | **Pass & Play (1 phone)** + **2-Phone Live Room Sync** via 4-digit code (no login, no DB tables) |
| **Fairness & Privacy** | Single plain output | **Double Roast** per turn, **Strict Roast Privacy** (opponent cannot see your private roast), **Cross-Examination Handoff** |
| **Reliability** | Fails on API timeout/429 | **5-Provider LLM Waterfall** + **Deterministic Topic-Aware Fallback** (HTTP 200 guaranteed) |

---

## 3. Implemented Features & Innovations

### A. Editorial Comic Landing Page (`frontend/src/components/landing/`)
- **Visual Hook:** Underground comic courtroom aesthetic with staggered clip-line animations, mouse-reactive subtle parallax (`LandingHeroAndTicker.tsx`), drifting spotlight, illustrated Judge hero art (`/landing/judge-hero.jpg` + `JudgeFallbackSvg`), and an infinite courtroom ticker (`OBJECTION! ★ BARTAN SCAM ★ FAN WAR ★ MAGGI MISSING ★ ROOMMATE GUILTY? ★ ORDER ORDER!`).
- **Interactive Evidence Case Files (`LandingCaseFiles.tsx`):** Four clickable torn-paper evidence cards with custom SVG illustrations—*#001 The Maggi Mystery*, *#002 The Dishes Scam*, *#003 The Fan War*, *#004 The Charger Heist*—clicking any card drops that exact dispute straight into `SetupScreen`.
- **Interactive 3-Round Preview & Verdict Paper (`LandingHowAndJudgeVerdict.tsx`):** Highlights the 3-stage dramatic arc (*Emotional Drama → Cross-Examination → Pure Chaos*), preview judge quotes (`/landing/judge-menace.jpg`), and a sample stamped verdict sheet.

### B. Dual Play Modes (No Login / Zero Friction)
1. **Pass & Play (1 Phone):** Instant single-device turn-taking (`Player 1` vs `Player 2`). Works completely offline with `mockJudge` or online with AI Judge.
2. **Online Room (2 Phones Live):**
   - Host enters a **Room Tag** (e.g., *Room 302*) and gets a **4-digit room code** + copyable invite URL (`/?room=XXXX`).
   - Guest enters the 4-digit code + optional display name (auto-fills Player 2 name for the Host via Presence).
   - Powered by **Supabase Realtime Broadcast + Presence** with **zero database tables** and automatic late-joiner state synchronization.

### C. Bilingual Live Toggle (`Hinglish` / `हिन्दी`)
- Switches all UI copy, sample disputes, default player names (`Aman` / `Rohit` vs `अमन` / `रोहित`), and Judge AI response language between **Roman Hindi / Hinglish** (default) and **Devanagari Hindi** (`frontend/src/lib/copy.ts`).
- Backend also auto-detects Devanagari Unicode (`\u0900-\u097F`) if no explicit `scriptMode` is sent.

### D. Speech-to-Text + Real-Time Transliteration (`frontend/src/lib/speech.ts`, `TurnInput.tsx`)
- Push-to-talk browser `SpeechRecognition` (`hi-IN`, `interimResults: true`, `220`-character cap with live counter).
- Because browser `hi-IN` STT outputs Devanagari script, `transliterateDevanagariToRoman()` automatically converts Devanagari into readable Roman Hinglish when the app is in `roman` mode (plus a one-click *"Roman mein badlo"* button if the user pastes Hindi text).
- Graceful degradation: unsupported or permission-denied browsers never crash and keep typed input ready.

### E. AI Judge Double Roasts + Cross-Examination Handoffs (`backend/judge/roast.ts`)
- Every submitted statement triggers an AI roast containing **two distinct personalized roasts** (`player1` and `player2`), a short `judgeLine`, a contextual `reactionKey`, and a spoken `handoffPrompt`.
- **Grounding Guardrails:** System prompt explicitly checks `spokenStatus` (`has_spoken` vs `has_not_spoken_yet`) so the AI never fabricates quotes from a player who has not spoken yet.
- **Cross-Examination Handoff:** Judge Kalesh tells the current speaker their point is noted, summarizes their accusation to the opponent by name, and asks *"aapki kya raai hai ispe?"*.
- **Strict Roast Privacy (`Courtroom.tsx`, `VerdictCard.tsx`):**
  - In **2-phone online mode**, each phone sees and hears **only its own player's private roast**.
  - In **1-phone pass & play**, only the active turn speaker's roast is shown during the turn; the proceedings timeline displays player statements and reaction keys only.

### F. Two-Layer Audio Architecture: Real Meme Clips + Neural Judge Voice
1. **Layer 1 — Real Indian Meme Audio (`frontend/src/lib/memeMap.ts`, `MemeOverlay.tsx`):**
   - Immediate `judge_buffering` reaction plays the instant a turn is submitted (zero dead air).
   - Once the AI picks a `ReactionKey`, the mapped local meme clip plays first (safety timer `4500ms` so audio never blocks the UI).
   - Bonus alternate clips (e.g., *Arey saale!*, *Depression mein rehta hu*) are surfaced as replayable soundboard pills inside the meme card.
   - Missing assets are explicitly flagged via `auditMemeAssets()` in a developer notice—never silently replaced with fake emojis or synthetic placeholders.
2. **Layer 2 — Neural Male Hinglish Judge Voice (`backend/judge/tts.ts`, `frontend/src/lib/speech.ts`):**
   - After the meme clip finishes (`onMemeEnded`), Judge Kalesh speaks the private roast + cross-examination `handoffPrompt` (or final verdict + punishment) aloud.
   - Uses **Gemini Neural TTS** (`gemini-3.8-flash-lite-tts`, Indian male voice `en-in-advisor-3` with fallbacks `en-in-advisor-1`, `en-in-advisor-9`), automatically framing raw PCM (`audio/L16`) with a 44-byte WAV header and caching audio in both backend LRU (`48` entries) and client Blob URL LRU (`32` entries).
   - If Gemini TTS is unavailable or throttled, seamlessly falls back to browser `window.speechSynthesis` scored for Indian male voices (`scoreIndianMaleVoice`, pitch `0.88`) with a `HINGLISH_PHONETIC_MAP` (e.g., `kalesh -> kalaysh`, `faisla -> faislaa`).

### G. Final Verdict, Gharelu Saza & Share Card (`backend/judge/verdict.ts`, `VerdictCard.tsx`)
- Unlocked once both players have spoken (`turns.length >= 2`, up to `MAX_DEBATE_TURNS = 6`).
- Picks one winner (`player1` or `player2`—never a tie), delivers a grounded 1-sentence ruling, assigns a **safe, reversible household punishment (*gharelu saza*)** (e.g., make ginger chai, buy chips, wash two plates, fill water bottles), and displays final roasts + toggleable `verdict_win` / `verdict_lose` meme reactions.
- Includes native **Web Share API** (`navigator.share`) with clipboard copy fallback, plus **Replay Same Case** and **New Case**.

---

## 4. Complete User Journey & Game State Machine

### High-Level Flow

```mermaid
flowchart TD
    A["Landing Page (Hero, Case Files, 3-Round Preview)"] -->|"Click CTA or Case File Card"| B["Setup Screen (status: setup)"]
    B -->|"Pass & Play (1 Phone)"| C["Enter Names & Dispute / Pick Sample Pill"]
    B -->|"Online Room: Host"| D["Enter Room Tag -> Get 4-Digit Code + Link"]
    B -->|"Online Room: Guest"| E["Enter 4-Digit Code + Optional Name -> Wait Lobby"]
    D -->|"Guest Joins via Presence (Optional early start)"| C
    C -->|"Click Start Court"| F["Court Opens (status: p1_turn, reaction: court_open)"]
    E -->|"Receives CASE_OPENED"| F

    F --> G["Active Player Turn: Mic (hi-IN) or Text (<=220 chars)"]
    G -->|"Submit Turn"| H["Immediate judge_buffering Meme + POST /api/judge/roast"]
    H -->|"Response (Live AI or Mock Fallback)"| I["Play Meme Audio -> Speak Private Roast & Handoff Prompt"]
    I --> J{"Turns < 6?"}
    J -->|"Yes (Alternates P1 <-> P2)"| G
    J -->|"turns >= 2: User clicks Finalise OR turns == 6"| K["POST /api/judge/verdict (judge_buffering)"]
    K --> L["Verdict Poster (status: verdict): Winner, Ruling, Gharelu Saza, Share & Replay"]
    L -->|"Replay Same Case (Host)"| F
    L -->|"New Case / Reset"| B
```

### Room & Turn State Rules (`App.tsx` & `Courtroom.tsx`)
- `RoomStatus`: `'setup' | 'p1_turn' | 'p2_turn' | 'verdict'`
- `PlayerSlot`: `'player1' | 'player2'`
- Active turn alternates deterministically based on `turns.length % 2 === 0 ? 'player1' : 'player2'`.
- Minimum turns required before calling verdict: `2` (one statement from each roommate).
- Maximum debate turns per case: `MAX_DEBATE_TURNS = 6` (up to 3 rounds per player).
- In Online Mode:
  - Only the active player (`localSlot === activeSlot`) sees the active `TurnInput`; the opponent sees a live waiting card (`"Aman apni safai likh/bol rahe hain..."`).
  - Either player can trigger verdict once `turns.length >= 2`; if `player2` triggers it, `VERDICT_REQUESTED` tells Host (`player1`) to invoke `/api/judge/verdict` and broadcast `VERDICT_READY` so both phones display the identical verdict.
  - Only Host (`player1`) can trigger `Replay Same Case` or reset the room (`GAME_RESET`).

---

## 5. System Architecture & Tech Stack

### Architecture Diagram

```mermaid
flowchart LR
    subgraph Client["Frontend (React 19 + Vite + Tailwind v4)"]
        UI["Landing / SetupScreen / Courtroom / VerdictCard"]
        Speech["speech.ts (Web Speech STT + Transliterator + Voice Player)"]
        Meme["MemeOverlay + memeMap.ts (/public/memes/*)"]
        JudgeClient["judgeClient.ts (4.5s Timeout + mockJudge Fallback)"]
        RealtimeClient["realtime.ts (Supabase Broadcast + Presence)"]
    end

    subgraph Server["Backend (Vercel Serverless / Node dev-server.mjs :3001)"]
        RoastAPI["POST /api/judge/roast"]
        VerdictAPI["POST /api/judge/verdict"]
        TTSAPI["POST /api/judge/tts"]
        Providers["_providers.ts (5-Tier Waterfall + Safety + Rate Limit)"]
        SharedMock["shared/mockJudge.ts (Deterministic Fallback)"]
    end

    subgraph External["External Cloud Services (Zero Secrets in Browser)"]
        LLMs["Groq -> Gemini Primary -> Gemini Secondary -> Cerebras -> OpenRouter"]
        GemTTS["Gemini Neural TTS (gemini-3.8-flash-lite-tts)"]
        Supa["Supabase Realtime Channels (No DB Tables)"]
    end

    UI --> Speech
    UI --> Meme
    UI --> JudgeClient
    UI --> RealtimeClient

    JudgeClient -->|"POST JSON"| RoastAPI
    JudgeClient -->|"POST JSON"| VerdictAPI
    Speech -->|"POST text"| TTSAPI

    RoastAPI --> Providers
    VerdictAPI --> Providers
    Providers -->|"3.5s Budget"| LLMs
    Providers -->|"Timeout / Err / 429"| SharedMock
    TTSAPI --> GemTTS
    RealtimeClient <-->|"WSS Broadcast & Presence"| Supa
```

### Tech Stack Inventory (`package.json`)

| Layer | Technology / Library | Exact Version / Config | Purpose |
|---|---|---|---|
| **UI Framework** | React + React DOM | `^19.0.0` | Component state machine & interactive courtroom |
| **Language** | TypeScript | `^5.7.3` (`strict: true`) | Shared contracts across frontend, backend, and APIs |
| **Bundler / Dev** | Vite | `^6.2.0` | Frontend build (`frontend/dist`) + `/api` proxy to `:3001` |
| **Styling** | Tailwind CSS (`@tailwindcss/vite`) | `^4.0.9` | Arcade/comic utility classes + custom CSS keyframes |
| **Icons & Fonts** | `lucide-react` + Google Fonts | `^0.475.0` | Icons + *Baloo 2*, *Space Grotesk*, *Noto Sans Devanagari*, *IBM Plex Mono* |
| **Realtime Sync** | `@supabase/supabase-js` | `^2.121.0` | Broadcast & Presence channels (no DB persistence) |
| **Local Backend** | Node HTTP + `esbuild` | `^0.28.2` | Compiles & serves `backend/judge/*.ts` on `127.0.0.1:3001` |
| **Production Host** | Vercel (`vercel.json`) | Node Serverless (`maxDuration: 10`) | Hosts static SPA + `/api/judge/*` serverless functions |

---

## 6. Backend APIs, Multi-Provider AI Failover & TTS

### Endpoints

1. **`GET /api/health`** *(Local `dev-server.mjs` only)*
   - Returns `{ "ok": true }` (`200`).
2. **`POST /api/judge/roast`** (`backend/judge/roast.ts`, re-exported at `api/judge/roast.ts`)
   - **Input (`RoastRequest` + optional `scriptMode`):** `caseText` (<=220 chars), `playerNames` (`player1`, `player2` <=40 chars each), `speaker` (`player1 | player2`), `transcript` (<=220 chars), `priorTurns` (<=6 turns).
   - **Output (`RoastResponse`):** `roasts` (array of 2 `PlayerRoast`s), `judgeLine`, `handoffPrompt`, `reactionKey`.
   - **Response Headers:** `X-Judge-Source: live | fallback`, `X-Judge-Provider: <providerId>:<model> | mock-judge | rate-limit`.
3. **`POST /api/judge/verdict`** (`backend/judge/verdict.ts`, re-exported at `api/judge/verdict.ts`)
   - **Input (`VerdictRequest` + optional `scriptMode`):** `caseText`, `playerNames`, `turns` (`1` to `6` turns).
   - **Output (`VerdictResponse`):** `winner` (`player1 | player2`), `ruling`, `punishment`, `roasts` (array of 2 `PlayerRoast`s), `reactionKey` (`verdict_win | verdict_lose`).
4. **`POST /api/judge/tts`** (`backend/judge/tts.ts`, re-exported at `api/judge/tts.ts`)
   - **Input:** `{ "text": string }` (<=450 chars).
   - **Output (Live / Cache):** `{ "fallback": false, "audioBase64": string, "mimeType": string, "voice": string, "model": string }` with `X-TTS-Source: live | cache`.
   - **Output (Fallback):** `200` `{ "fallback": true, "reason": "missing_api_key | rate_limited | upstream_cooldown | upstream_429 | synthesis_unavailable" }` with `X-TTS-Source: fallback`.

### 5-Provider (+ Legacy) LLM Waterfall (`backend/judge/_providers.ts`)

Providers are assembled dynamically from server-side environment variables (any blank key is skipped automatically):

| Priority | Provider ID | Default Model | Transport / Optimization | Attempt Timeout Cap |
|---|---|---|---|---|
| **1** | `groq` | `qwen/qwen3.8-27b` | OpenAI-compatible + `json_object` (~500–750ms) | `1400ms` |
| **2** | `gemini-primary` | `gemini-3.5-flash-lite` | Gemini REST + `responseMimeType: application/json` + `thinkingLevel: MINIMAL` | `2500ms` |
| **3** | `gemini-secondary` | `gemini-3.1-flash-lite` | Separate Gemini quota bucket + `thinkingLevel: MINIMAL` | `2500ms` |
| **4** | `cerebras` | `qwen-3.8-27b` | OpenAI-compatible + `max_completion_tokens` + `json_object` | `1400ms` |
| **5** | `openrouter` | `openrouter/free` | OpenAI-compatible free router | `1400ms` |
| **6** | `legacy-*` | Configurable (`LLM_PROVIDER`) | Supports `openai`, `gemini`, `anthropic`, `groq`, `openai_compatible` | `1400ms` / `2500ms` |
| **Fallback** | `mockJudge` | Deterministic TypeScript | Topic-bucketed & hash-seeded local engine (`shared/mockJudge.ts`) | `<1ms` |

**Failover & Cooldown Rules:**
- **Total Waterfall Budget:** `TOTAL_BUDGET_MS = 3500ms` (`SINGLE_PROVIDER_MAX_MS = 3400ms`, `MIN_ATTEMPT_BUDGET_MS = 350ms`) so responses always complete safely before the frontend `4500ms` timeout and Vercel `10s` limit.
- **Smart Cooldowns:**
  - HTTP `429` (rate limit): `60s` cooldown.
  - HTTP `401 / 402 / 403 / 404` (auth or bad model): `300s` (5 min) cooldown.
  - Transient errors / malformed JSON / safety failure: `15s` cooldown.
- **JSON Cleaning (`extractJsonObject`):** Strips `<think>...</think>` reasoning tags and Markdown ```` ```json ```` code fences before parsing and brace-slicing.

### Deterministic Topic-Aware Mock Judge (`shared/mockJudge.ts`)
When no API keys are present, rate-limited, or all providers fail/timeout:
- **Topic Bucketing (`pickTopicBucket`):** Detects `ac`, `dishes`, `food`, `wifi`, or `general` keywords from `caseText`.
- **Reaction Detection (`detectReactionKey`):** Scans Hinglish & Hindi trigger words for `poor_me` (*bechara, hamesha main, meri galti*), `contradiction` (*jhoot, saboot, cctv, pehle*), or defaults to `weak_excuse`.
- **Verdict Scoring (`getMockVerdict`):** Rewards clearer, longer arguments (capped at 160 chars, +6 bonus for sharp rhetorical `?`) with a deterministic hash tie-breaker, then assigns a topic-neutral reversible household punishment and roasts both players.

---

## 7. Frontend Architecture, UI Design & Speech/Meme Engine

### Visual Design System (`frontend/src/index.css` & `frontend/index.html`)
- **Unified Editorial Underground Comic Design (`landing-surface` + `paper-card`):**
  - **Obsidian Courtroom Surface (`landing-surface`):** `#0A080D` obsidian canvas with radial pink/yellow spotlights and 22px dot-grid texture across the Landing Page, Setup Dossier, Courtroom Arena, and Verdict screens.
  - **Dark Comic Panels (`#141119` / `#1C1721`):** Crisp borders (`border-white/15` or `#0A080D`), Haldi Yellow (`#FFD84D`), Player 1 Hot Pink (`#FF3F91`), Player 2 Electric Cyan (`#22E6FF`), and hard comic drop shadows (`shadow-[6px_6px_0_#0A080D]` / `#FF3F91`).
  - **Torn-Paper Evidence & Judgment Dossiers (`paper-card`):** Ruled cream parchment (`#F3E8D2`) with `#E3D1AE` masking tape strips, dark ink (`#16111C`), and tilted red rubber stamps (`#B61D2E` / `#C82333`) used for Landing Case Files, Setup Exhibit A complaint filing, Online Room summons tickets, Cross-Examination prompts, and the Final Stamped Court Judgment Paper (`VerdictCard`).
- **Accessibility:**
  - Global `@media (prefers-reduced-motion: reduce)` disables animations, ticker movement, and scroll-reveal transforms.
  - Keyboard focus rings (`focus-visible:ring-2`), `aria-expanded` mobile drawer, and touch-friendly (`min-h-[44px]` to `56px`) arcade buttons.

### Meme Mapping (`frontend/src/lib/memeMap.ts`)

| `ReactionKey` | Visual Asset (`/memes/...`) | Primary Audio Clip (`/memes/...`) | Bonus Alternate Audio | Courtroom Trigger |
|---|---|---|---|---|
| `court_open` | `court_open.webp` | `carryminati abhi to ruko climax abhi bake hai.mpeg` | — | Case start / replay |
| `poor_me` | `poor_me.gif` | `mere sath anay hua hai.mpeg` | `memekosh.com_depression-me-rehta-hu.mp3` | Player plays victim card |
| `weak_excuse` | `weak_excuse.gif` | `memekosh.com_kya-bak-rahe-ho.mp3` | `arey sale .mpeg` | Flimsy or vague excuse |
| `contradiction` | `contradiction.gif` | `memekosh.com_dekh-raha-hai-binod.mp3` | `arey sale .mpeg` | Conflicting claim / evidence caught |
| `judge_buffering` | `judge_buffering.gif` | `nana pakadkar laughing.mpeg` | — | Immediate loading state on submit |
| `verdict_win` | `verdict_win.gif` | `memekosh.com_itni-khushi.mp3` | — | Winner celebration |
| `verdict_lose` | `verdict_lose.gif` | `memekosh.com_emotional-damage.mp3` | `memekosh.com_depression-me-rehta-hu.mp3` | Loser / punishment reaction |
| *(Gavel cue)* | — | `gavel.mp3` *(SFX)* | — | Played before `court_open` & initial verdict |

*(Note: `checkAssetExists()` performs `HEAD` checks guarding against Vite SPA `text/html` fallbacks and treats both `audio/*` and `video/mpeg` as valid audio because `.mpeg` files are often served as `video/mpeg`.)*

---

## 8. Realtime Two-Phone Multiplayer Protocol (Supabase)

Implemented in `frontend/src/lib/realtime.ts` using **Supabase Realtime Broadcast + Presence** on channel `court-kalesh:<JOIN_CODE>` (no PostgreSQL tables or auth sessions required).

### Channel Events (`RealtimeEvent`)

| Event Type | Sender | Payload | Purpose |
|---|---|---|---|
| `ROOM_CREATED` | Host (`player1`) | `RoomLobbyInfo` (`joinCode`, `roomTag`) | Shares lobby tag with Guest before case starts |
| `CASE_OPENED` | Host (`player1`) | `Room` | Opens courtroom or replays same case on both phones |
| `TURN_SUBMITTED` | Active Player | `Turn` | Syncs statement, reaction key, handoff, and private roasts |
| `VERDICT_REQUESTED` | Guest (`player2`) | `{ requestedBy: 'player2' }` | Asks Host to run `/api/judge/verdict` |
| `VERDICT_READY` | Host (`player1`) | `Verdict` | Broadcasts final ruling, winner, punishment, and roasts |
| `GAME_RESET` | Host (`player1`) | *(none)* | Returns both phones cleanly to Setup |
| `SYNC_REQUEST` | Guest (`player2`) | `{ requester: 'player2' }` | Requests full snapshot on reconnect/late join |

### Late-Joiner Synchronization
- When `player2` subscribes or joins Presence, `joinRoomChannel()` emits `SYNC_REQUEST` and Host's presence `join` listener invokes `pushHostSnapshot()` (debounced by `LATE_SYNC_DEBOUNCE_MS = 400ms`), replaying `ROOM_CREATED` (if in lobby) or `CASE_OPENED` + all `TURN_SUBMITTED` items + `VERDICT_READY` (if finished).
- Duplicate turns are deduplicated in `App.tsx` by checking `(player, submittedAt)`.
- If channel subscription errors (`CHANNEL_ERROR` / `TIMED_OUT`), a diagnostic check pings `${url}/auth/v1/settings` to surface clear invalid-key errors (`HTTP 401/403`).

---

## 9. Data Contracts & Repository File Reference

### Core TypeScript Contracts (`shared/types.ts`)
- **`Room`:** `{ id, joinCode, roomTag?, status: 'setup' | 'p1_turn' | 'p2_turn' | 'verdict', player1Name, player2Name, currentTurn: 'player1' | 'player2', caseText, createdAt }`
- **`Turn`:** `{ roomId, player, transcript, submittedAt, judgeRoasts: PlayerRoast[], reactionKey, judgeLine?, handoffPrompt? }`
- **`Verdict`:** `{ roomId, winner, ruling, punishment, roasts: PlayerRoast[], reactionKey: 'verdict_win' | 'verdict_lose', createdAt }`

### Repository Map

```text
d:\Courtkalesh\
├── api/judge/                   # Thin Vercel serverless re-exports
│   ├── roast.ts                 # Re-exports backend/judge/roast.ts
│   ├── verdict.ts               # Re-exports backend/judge/verdict.ts
│   └── tts.ts                   # Re-exports backend/judge/tts.ts
├── backend/
│   ├── dev-server.mjs           # Local HTTP server (:3001), loads root .env, bundles handlers via esbuild
│   ├── tsconfig.json
│   └── judge/
│       ├── _providers.ts        # 5-provider waterfall, cooldowns, JSON extraction, safety, IP rate limit
│       ├── roast.ts             # POST /api/judge/roast handler + grounding prompt
│       ├── verdict.ts           # POST /api/judge/verdict handler + verdict prompt
│       └── tts.ts               # POST /api/judge/tts Gemini neural male voice + WAV framing + LRU cache
├── shared/
│   ├── types.ts                 # Locked TypeScript interfaces & RealtimeEvent union
│   └── mockJudge.ts             # SAMPLE_CASES, DEFAULT_PLAYER_NAMES, getMockRoast, getMockVerdict
├── frontend/
│   ├── index.html               # Google Fonts (Baloo 2, Space Grotesk, Noto Sans Devanagari, IBM Plex Mono)
│   ├── vite.config.ts           # Proxies /api -> 127.0.0.1:3001, outputs to frontend/dist
│   ├── public/
│   │   ├── landing/             # judge-hero.jpg, judge-menace.jpg
│   │   └── memes/               # 9 real Indian meme audio files + README.md checklist
│   └── src/
│       ├── main.tsx             # React StrictMode mount
│       ├── index.css            # Tailwind v4 + arcade/comic surfaces + keyframe animations + reduced motion
│       ├── App.tsx              # Root game state machine, audio/TTS sequencing, realtime orchestration
│       ├── lib/
│       │   ├── copy.ts          # Full Devanagari & Roman Hinglish copy dictionaries
│       │   ├── judgeClient.ts   # Fetch wrapper (4.5s timeout) + schema guard + mockJudge fallback
│       │   ├── memeMap.ts       # Strict ReactionKey -> asset map, auditMemeAssets(), playMemeAudio()
│       │   ├── realtime.ts      # Supabase Broadcast & Presence wrapper + late-joiner sync
│       │   └── speech.ts        # Web Speech hi-IN STT, Devanagari->Roman transliterator, neural/browser TTS
│       └── components/
│           ├── SetupScreen.tsx  # Pass & Play vs Online Room (Create/Join), player names, sample pills
│           ├── Courtroom.tsx    # Top HUD, Fighter cards, Judge bench, private roast card, handoff, timeline
│           ├── TurnInput.tsx    # Push-to-talk mic, 220-char textarea, live Devanagari->Roman conversion
│           ├── MemeOverlay.tsx  # Visual + primary/bonus audio player + missing-asset dev report
│           ├── VerdictCard.tsx  # Winner spotlight, win/lose meme switcher, ruling, gharelu saza, Web Share
│           └── landing/         # 8 modular landing page files + custom inline SVG artwork
├── scripts/
│   ├── dev.mjs                  # Spawns backend (:3001) + frontend (:5173) concurrently
│   ├── test-judge.mjs           # 19 automated tests for roast, verdict, TTS, failover, rate limit, timeouts
│   └── test-realtime.mjs        # 4 automated mock hub tests + optional live Supabase WebSocket test
├── docs/
│   ├── PRD.md                   # Original MVP Product Requirements & 2-dev split
│   ├── DEV_A_MODULE_PROMPTS.md  # Sequential module build prompts
│   ├── MEME_LIBRARY_RESEARCH.md # Curated Indian meme discovery pack
│   └── PROJECT_DOCUMENTATION.md # This complete PPT-ready documentation
├── .env.example                 # Safe template documenting all env vars
├── vercel.json                  # Vite build + /api/judge/*.ts (10s maxDuration) + SPA rewrite
└── package.json                 # Monorepo scripts (dev, build, typecheck, test)
```

---

## 10. Security, Safety, Reliability & Performance Guardrails

- **Zero API Key Exposure:** All LLM keys (`GROQ_API_KEY`, `GEMINI_API_KEY`, `CEREBRAS_API_KEY`, `OPENROUTER_API_KEY`, `LLM_API_KEY`) live strictly server-side in `backend/judge/` and are **never** prefixed with `VITE_*`. Only public Supabase `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are exposed to the browser.
- **CORS & Caching:** `ALLOWED_ORIGIN` env override (defaults to `*` in dev) and `Cache-Control: no-store` on all dynamic API responses.
- **Input Validation:** Strict type, length, and character-control stripping (`cleanText`): `caseText` <= 220, `playerNames` <= 40, `transcript` <= 220, `priorTurns` <= 6, `tts.text` <= 450. Malformed JSON returns HTTP `400`, wrong HTTP methods return `405`.
- **Content Safety (`BLOCKED_OUTPUT_PATTERNS` + System Prompts):**
  - Prompt explicitly forbids targeting identity, caste, religion, body, health, sexuality, trauma, or real legal threats; punishments must be silly, safe, and reversible.
  - Regex guard blocks leaked URLs, env var names, internal prompt keywords (`systemInstruction`, `requiredSchema`), and slurs/self-harm phrases—automatically dropping unsafe model output and falling back to `mockJudge`.
- **IP Rate Limiting (Graceful):**
  - Judge Roast/Verdict: `20` requests / `60s` per IP → serves `200` `mockJudge` fallback with `X-Judge-Provider: rate-limit`.
  - Neural TTS: `30` requests / `60s` per IP → serves `200` `{ fallback: true, reason: "rate_limited" }` so client uses browser TTS.
- **Latency Budgets:**
  - Instant `judge_buffering` visual/audio feedback on click.
  - Backend AI timeout: `3500ms` total across waterfall.
  - Frontend fetch timeout: `4500ms`.
  - TTS fetch timeout: `4500ms` (backend) / `5000ms` (client).
  - Audio safety cap: `4500ms` (`MAX_CLIP_WAIT_MS`) so a stuck clip never freezes the Judge voice or next turn.

---

## 11. Current Project Status, Media Checklist & Automated Tests

### Automated Verification Status (Verified via `npm test`)
- **TypeScript Check (`npm run typecheck` / `tsc -b`):** Passes with 0 errors across frontend, backend, api, and shared modules.
- **Judge & TTS API Suite (`npm run test:judge`):** **19 / 19 tests passing**, covering:
  - HTTP `OPTIONS` (`204`), `GET` (`405`), invalid JSON (`400`), missing fields (`400`), overlong transcripts (`400`), empty turns (`400`).
  - Roman Hinglish default fallback (`200`) and Devanagari override fallback (`200`).
  - Slow provider abort (`>3.4s`) recovering cleanly to `200` fallback under `4s`.
  - Full **5-provider failover chain** (Groq bad JSON → Gemini primary `429` → Gemini secondary `429` → Cerebras `503` → OpenRouter `<think>` + Markdown JSON success) + subsequent cooldown bypass verification.
  - Invalid winner schema (`"Both"`) rejection & fallback.
  - Per-IP rate limiter (`20/min`) triggering `mockJudge` without calling upstream LLM.
  - TTS validation (`400`), missing key fallback (`200 fallback:true`), live WAV synthesis with male voice (`en-in-advisor-3`) + cache hit (`X-TTS-Source: cache`), and upstream `429` fallback.
- **Realtime Suite (`npm run test:realtime`):** **4 / 4 offline mock-hub tests passing** (`isRealtimeConfigured` safe disable, 4-digit join code generation/normalization, early `ROOM_CREATED` lobby sync, full `CASE_OPENED`/`TURN_SUBMITTED`/`VERDICT_REQUESTED`/`VERDICT_READY`/`SYNC_REQUEST`/`GAME_RESET` + late-joiner sync), plus **1 live Supabase smoke check** runnable via `node --env-file=.env scripts/test-realtime.mjs`.

### Media Asset Readiness (`frontend/public/`)
- **Landing Artwork (`frontend/public/landing/`):** `judge-hero.jpg` and `judge-menace.jpg` are **present and live** (with SVG fallbacks built in).
- **Meme Audio (`frontend/public/memes/`):** **9 real Indian meme audio files are present and live** (all 7 primary reaction keys covered + 2 bonus alternate clips).
- **Pending Meme Assets (8 of 15 required slots):**
  - 7 meme visual files (`court_open.webp`, `poor_me.gif`, `weak_excuse.gif`, `contradiction.gif`, `judge_buffering.gif`, `verdict_win.gif`, `verdict_lose.gif`) and `gavel.mp3` are not yet placed in `frontend/public/memes/`—the app detects this automatically via `auditMemeAssets()` and shows an explicit dev checklist notice while keeping gameplay and all 9 audio clips 100% functional.

---

## 12. Local Setup, Environment & Deployment Guide

### Local Quick Start
```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (copy template)
cp .env.example .env

# 3. Start both frontend (http://localhost:5173) and backend (http://127.0.0.1:3001)
npm run dev

# 4. Run full verification suite (typecheck + 19 judge tests + 4 realtime tests)
npm test

# 5. Production build (outputs to frontend/dist)
npm run build
```

### Environment Variables (`.env.example`)
- **Backend AI Keys (Optional — works with `mockJudge` even if all blank):**
  - `GROQ_API_KEY`, `GROQ_MODEL` (default `qwen/qwen3.8-27b`)
  - `GEMINI_API_KEY`, `GEMINI_MODEL` (`gemini-3.5-flash-lite`), `GEMINI_FALLBACK_MODEL` (`gemini-3.1-flash-lite`)
  - `GEMINI_TTS_MODEL` (`gemini-3.8-flash-lite-tts`), `GEMINI_TTS_VOICE` (`en-in-advisor-3`)
  - `CEREBRAS_API_KEY`, `CEREBRAS_MODEL` (`qwen-3.8-27b`)
  - `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` (`openrouter/free`)
  - Legacy overrides: `LLM_PROVIDER`, `LLM_API_KEY`, `LLM_MODEL`, `LLM_BASE_URL`
  - Security: `ALLOWED_ORIGIN`
- **Frontend Realtime Keys (Optional — Pass & Play works without them):**
  - `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

---

## 13. Ready-to-Use PPT Deck Blueprint (13 Slides + Speaker Notes)

Use this slide-by-slide blueprint directly when creating the PowerPoint / Google Slides deck.

### Slide Theme & Branding Cheat Sheet (Match the App in PowerPoint/Slides)
- **Dark Slide Backgrounds:** Obsidian `#0A080D` with subtle dot-grid texture across all screens, Card fill `#141119` / `#1C1721` with crisp `1–2px` borders and hard offset shadows.
- **Primary Accents:** Courtroom Yellow / Haldi Gold `#FFD84D` (headlines, brush highlights, primary CTAs), Hot Pink `#FF3F91` (Player 1, comic drop shadows, stamps), Electric Cyan `#22E6FF` (Player 2, live audio deck).
- **Evidence & Verdict Paper Cards:** Warm Parchment `#F3E8D2` with dark ink `#16111C`, masking tape `#E3D1AE`, and Red Rubber Stamp `#B61D2E` (`EXHIBIT A`, `CROSS-EXAM`, `GUILTY`, `WINNER`).
- **Fonts:** *Space Grotesk* (headings & slide titles), *Baloo 2* (Hindi/arcade callouts), *Noto Sans Devanagari* (Devanagari text), *IBM Plex Mono* (case numbers, stats, architecture labels).

### Slide 1: Title Slide
- **Title:** **COURT KALESH** — *Your Roommate. Your Problem. Our Court.*
- **Subtitle:** AI-Powered Hinglish Mock-Courtroom Party Game with Real Meme Reactions & 2-Phone Live Sync
- **Visual Suggestion:** Hero screenshot of `LandingPage` (`/landing/judge-hero.jpg`) + comic yellow badge `CASE NO. 420`.
- **Metadata Footer:** Team Name | Tech Stack Badges (`React 19`, `TypeScript`, `Multi-LLM AI`, `Gemini Neural TTS`, `Supabase Realtime`, `Vercel`)
- **Speaker Notes:** *"Every hostel room and shared flat has fights that are too petty for real life—like who ate the last Maggi at 2 AM or why dishes are 'soaking' for three days. Court Kalesh turns those everyday roommate kalesh into a dramatic, voice-first Indian mock courtroom."*

---

### Slide 2: Problem Statement & Opportunity
- **Title:** The Roommate Drama Problem
- **Bullet Points:**
  - **Everyday Micro-Conflicts:** AC temperature wars, unwashed sink dishes, stolen chargers, Wi-Fi bill splits, missing snacks.
  - **Why Current Tools Fail:** Serious apps feel clinical; generic AI chats respond in sterile English and lack multiplayer energy, audio punchlines, or cultural context.
  - **Target Users:** College hostelers, flatmates, friend groups, and casual mobile party gamers across India.
- **Visual Suggestion:** 4 comic evidence cards (*Maggi Mystery*, *Dishes Scam*, *Fan War*, *Charger Heist*) side-by-side with a "Before (Endless WhatsApp Fight) vs After (Court Kalesh Verdict)" callout.
- **Speaker Notes:** *"Instead of passive-aggressive group texts, roommates want something fast, loud, funny in Hinglish, and settled in 60 seconds with a harmless punishment."*

---

### Slide 3: Solution Overview — Meet Judge Kalesh
- **Title:** What Is Court Kalesh?
- **Bullet Points:**
  - **3-Round Mock Trial:** Two players state their case (up to 6 turns total, 220 chars per turn) via **voice or text**.
  - **Double Roasts & Cross-Examination:** After every turn, Judge Kalesh roasts **both** players individually and asks the opponent to respond by name.
  - **Real Meme Audio Payoff:** Paired with 7 curated reaction keys playing real Indian meme voice clips.
  - **Final Verdict & Gharelu Saza:** Declares one clear winner + reversible chore punishment + shareable card.
- **Visual Suggestion:** 3-panel screenshot carousel: Setup Screen → Active Courtroom → Verdict Poster.
- **Speaker Notes:** *"It’s designed like an arcade courtroom—not a chatbot. Even if only Player 1 speaks, Judge Kalesh roasts both Player 1 and Player 2, plays a real meme drop, and speaks directly to Player 2 for cross-examination."*

---

### Slide 4: End-to-End User Flow & Game State Machine
- **Title:** 60-Second Game Loop (`setup → p1_turn → p2_turn → verdict`)
- **Bullet Points:**
  1. **Landing & Case Selection:** Pick an evidence card or write a custom dispute; choose **Pass & Play (1 Phone)** or **Online Room (4-digit code)**.
  2. **Argument & Voice Capture:** Speak in `hi-IN` (auto-transliterated to Roman Hinglish if selected) or type.
  3. **Instant Buffering:** `judge_buffering` meme plays immediately while AI thinks (`<3.5s`).
  4. **Meme Drop + Spoken Roast:** Meme audio plays first → Judge speaks private roast + cross-exam question.
  5. **Verdict & Share:** Once both have spoken (`>= 2` turns), finalize winner, *gharelu saza*, and share via Web Share API.
- **Visual Suggestion:** Convert the Mermaid flowchart from [Section 4](#4-complete-user-journey--game-state-machine) into a clean horizontal timeline diagram.
- **Speaker Notes:** *"Notice there is zero login, zero onboarding friction, and zero dead air—the moment you hit submit, the buffering meme engages the room while our AI backend runs."*

---

### Slide 5: Key UX Innovations (What Makes It Fun & Fair)
- **Title:** Built for Live Rooms: Privacy, Hinglish & Voice
- **Bullet Points:**
  - **Strict Roast Privacy:** In 2-phone mode, your phone only shows & speaks **your** private roast—preventing spoilers and fueling curiosity.
  - **Live Script Toggle (`Hinglish` ↔ `हिन्दी`):** Complete bilingual UI + AI response switching without restarting.
  - **Devanagari → Roman Transliterator:** Custom dependency-free transliterator converts browser `hi-IN` speech recognition output into clean Hinglish automatically.
  - **Accessibility & Polish:** Reduced-motion support, one-tap mute/TTS toggles, mobile-first touch targets.
- **Visual Suggestion:** Split comparison showing Phone 1 (Aman's Private Roast) vs Phone 2 (Rohit's Private Roast) + Hinglish/Devanagari toggle highlight.
- **Speaker Notes:** *"Web Speech API in India outputs Devanagari even when young users text in Hinglish. We wrote a zero-dependency Devanagari-to-Roman transliterator so spoken Hinglish looks natural right in the editable box."*

---

### Slide 6: System Architecture Overview
- **Title:** Modular Full-Stack Architecture
- **Bullet Points:**
  - **Frontend (`frontend/`):** React 19 + TypeScript + Vite 6 + Tailwind CSS v4 (Landing + Game State Machine).
  - **Shared Contracts (`shared/`):** Single locked `types.ts` + deterministic `mockJudge.ts` shared across client and server.
  - **Backend (`backend/` + `api/`):** Dual-target design—runs on local Node HTTP (`dev-server.mjs` with `esbuild`) AND deploys as thin Vercel serverless functions (`api/judge/*.ts`).
  - **Stateless Multiplayer:** Supabase Realtime Broadcast + Presence (`@supabase/supabase-js`)—**0 database tables required**.
- **Visual Suggestion:** Clean block diagram from [Section 5](#5-system-architecture--tech-stack) showing Client, Vercel/Node Server, Multi-LLM Cloud, Gemini TTS, and Supabase Realtime.
- **Speaker Notes:** *"By sharing `shared/types.ts` and `shared/mockJudge.ts` across both frontend and backend, client-side validation and server-side fallbacks can never drift out of sync."*

---

### Slide 7: Multi-Provider AI Failover & Reliability Engine
- **Title:** Zero-Cost, Zero-Stall 5-Tier LLM Waterfall
- **Bullet Points:**
  - **Ordered Provider Waterfall (`_providers.ts`):**
    1. **Groq** (`qwen/qwen3.8-27b`) — fastest primary (~500–750ms)
    2. **Gemini Primary** (`gemini-3.5-flash-lite`, `thinkingLevel: MINIMAL`)
    3. **Gemini Secondary** (`gemini-3.1-flash-lite`, separate quota bucket)
    4. **Cerebras** (`qwen-3.8-27b`)
    5. **OpenRouter** (`openrouter/free`)
  - **Strict Timeouts:** `3.5s` total backend budget (`1.4s`/`2.5s` per attempt) inside a `4.5s` client timeout.
  - **Smart Cooldowns:** `60s` on HTTP 429, `300s` on auth/model errors, `15s` on malformed output.
  - **Guaranteed HTTP 200 Fallback:** If all providers fail or rate-limit, `mockJudge.ts` serves topic-aware Hinglish roasts seamlessly.
- **Visual Suggestion:** Waterfall funnel diagram (`Groq → Gemini 3.5 → Gemini 3.1 → Cerebras → OpenRouter → mockJudge`) with latency & cooldown badges.
- **Speaker Notes:** *"Hackathon demos die when a single free API hits a 429 rate limit. Our waterfall automatically detects 429s, puts that provider in a 60-second cooldown, fails over within 3.5 seconds, and guarantees a 200 response via our deterministic topic-aware judge."*

---

### Slide 8: Prompt Engineering & Content Safety Guardrails
- **Title:** Grounded Humor Without Hallucinations or Toxicity
- **Bullet Points:**
  - **Anti-Hallucination Grounding:** Prompt receives `spokenStatus` (`has_spoken` vs `has_not_spoken_yet`) so Judge Kalesh never invents fake quotes from the waiting player.
  - **Safe Comedy Boundaries:** Roasts target weak logic and harmless habits (Maggi, AC, chai, dishes)—explicitly banning caste, religion, body, health, identity, or legal threats.
  - **Programmatic Output Sanitization (`BLOCKED_OUTPUT_PATTERNS`):** Strips `<think>` reasoning tags, validates strict 2-player JSON schemas, and blocks URLs, leaked env var names, or unsafe terms before reaching the UI.
  - **Abuse Protection:** Per-IP rate limits (`20 req/min` AI Judge, `30 req/min` TTS) degrade gracefully to fallback instead of error screens.
- **Visual Suggestion:** "Request → Prompt Grounding → JSON Extraction → Schema & Safety Filter → Safe Output" pipeline graphic.

---

### Slide 9: Two-Layer Audio System — Meme Soundboard + Neural Hinglish TTS
- **Title:** Real Meme Punchlines + Neural Male Judge Voice
- **Bullet Points:**
  - **Layer 1 — Real Local Meme Media (`memeMap.ts`):**
    - 7 strict `ReactionKey`s mapped to 9 real local Indian meme clips (CarryMinati, Binod, CID *Kya bak rahe ho*, Nana Patekar, *Mere saath anyaay*, *Itni khushi*, *Emotional Damage*, *Arey saale*, *Depression*).
    - Self-auditing asset loader (`auditMemeAssets()`) reports missing visuals instead of substituting fake emojis.
  - **Layer 2 — Neural Judge Voice (`POST /api/judge/tts`):**
    - Speaks after meme clip ends (`onMemeEnded`), powered by **Gemini Neural TTS** (`gemini-3.8-flash-lite-tts`, Indian male `en-in-advisor-3`) with raw PCM-to-WAV header framing.
    - Dual LRU caches (48 server-side, 32 client Blob URLs) + automatic fallback to scored Indian male browser `speechSynthesis` with Hinglish phonetic tuning.
- **Visual Suggestion:** Timeline bar showing: `[Turn Submit] -> [Gavel/Buffering Meme] -> [Reaction Meme Clip (0–4.5s)] -> [Neural Judge Voice Roast & Handoff]`.

---

### Slide 10: Two-Phone Realtime Sync Architecture
- **Title:** Serverless 2-Phone Multiplayer with Zero Database
- **Bullet Points:**
  - **How It Works (`realtime.ts`):** Uses Supabase Realtime **Broadcast + Presence** over ephemeral channel `court-kalesh:<4-digit-code>`.
  - **7 Sync Events:** `ROOM_CREATED`, `CASE_OPENED`, `TURN_SUBMITTED`, `VERDICT_REQUESTED`, `VERDICT_READY`, `GAME_RESET`, `SYNC_REQUEST`.
  - **Resilient UX:**
    - One-click `?room=XXXX` invite links.
    - Auto-populates Guest's name into Host's setup form via Presence.
    - **Late-Joiner Recovery:** Host replays lobby or full match snapshot (`CASE_OPENED` + `turns` + `verdict`) on reconnect/join.
- **Visual Suggestion:** Two phone mockups connected by a WebSocket sync arrow showing Host (`player1`) ↔ Supabase Channel ↔ Guest (`player2`).

---

### Slide 11: Testing, Verification & Engineering Quality
- **Title:** Tested End-to-End with Automated Verification
- **Bullet Points:**
  - **Type Safety:** `npm run typecheck` (`tsc -b` strict mode across frontend, backend, api, shared) — **0 errors**.
  - **Backend & Failover Test Suite (`test-judge.mjs`):** **19 / 19 tests passing**, verifying 5-provider failover, `<3.4s` timeout aborts, `<think>` JSON extraction, IP rate limiting, Devanagari mode, and Gemini TTS WAV caching.
  - **Realtime Test Suite (`test-realtime.mjs`):** **4 / 4 offline hub tests passing**, verifying lobby sync, late-joiner state recovery, verdict requests, and reset flows (+ live Supabase smoke test support).
  - **Production Readiness:** Clean Vite production build (`npm run build`) + Vercel serverless configuration (`vercel.json`).
- **Visual Suggestion:** Green checkmark dashboard card showing `TypeScript Strict: PASS`, `Judge & TTS Suite: 19/19 PASS`, `Realtime Suite: 4/4 PASS`.

---

### Slide 12: Current Status & Future Roadmap
- **Title:** Current Milestone & What’s Next
- **Bullet Points:**
  - **Ready Today:**
    - Complete landing experience, setup, Pass & Play, 2-phone Supabase sync, 5-provider AI failover, Gemini neural TTS + STT transliteration, 9 live Indian meme audio clips, and 23 automated passing tests.
  - **Immediate Next Step (Media Pack Completion):**
    - Add the 7 GIF/WebP meme visuals + `gavel.mp3` into `frontend/public/memes/` (automatically picked up by `memeMap.ts` with zero code changes).
  - **Future Roadmap:**
    - Seasonal meme trend packs & custom roommate avatars.
    - Spectator mode (3rd roommate votes/watches in the same channel).
    - Downloadable/Instagram-Story-ready PNG Judgment Poster export.
- **Visual Suggestion:** Two-column "Shipped in v0.1" vs "Next Milestones" roadmap visual.

---

### Slide 13: Closing / Live Demo Call-to-Action
- **Title:** Stop Arguing. Start Prosecuting.
- **Subtitle:** Live Demo — *Who Ate the Last Maggi at 2 AM?*
- **Bullet Points:**
  - **Try Pass & Play:** Instant courtroom on 1 phone.
  - **Try 2-Phone Live:** Scan/open `?room=XXXX` and face Judge Kalesh.
- **Visual Suggestion:** Bold comic stamp `CASE OPENED` + QR code / URL placeholder for live deployment + team credits.

---

## 14. Live Demo Script & Judge Q&A Cheat Sheet

### 60-Second Live Demo Script
1. **0:00–0:10 (Landing Page):** Show the comic courtroom landing page and click **"The Maggi Mystery"** evidence card to jump straight into setup pre-filled.
2. **0:10–0:20 (Setup):** Keep Pass & Play (or show the 4-digit Online Room code + Presence indicator if demoing 2 phones). Toggle **Hinglish / हिन्दी** once to show instant localization, then click **"Court shuru karo"**.
3. **0:20–0:35 (Player 1 Turn):** Use the **Bolo (hi-IN)** mic (or paste a dramatic Hinglish excuse like *"Main toh so raha tha bhai, Maggi maine dekhi bhi nahi!"*) and hit **Point submit karo**. Point out the instant `judge_buffering` clip followed by the real meme drop and spoken Judge cross-examination handoff!
4. **0:35–0:50 (Player 2 Turn):** Player 2 replies (*"Jhooth bol raha hai, kitchen mein iske chappal ke nishaan aur empty masala packet mila hai!"*). Show the `contradiction` (*Dekh raha hai Binod*) reaction.
5. **0:50–0:60 (Verdict & Share):** Click **"Finalise Winner & Gharelu Saza"**. Show the winner spotlight, funny chore punishment, win/lose meme switcher, and **"Faisla share karo"** button.

### Expected Judge / Reviewer Q&A
- **Q: What happens if your AI API keys hit rate limits or fail during peak traffic?**
  - *A:* Our backend runs a 5-provider failover waterfall (Groq → Gemini 3.5 Flash-Lite → Gemini 3.1 Flash-Lite → Cerebras → OpenRouter) inside a strict 3.5s budget with smart per-provider cooldowns. If every upstream provider fails or an IP hits the 20 req/min limit, `shared/mockJudge.ts` returns a topic-aware, deterministic Hinglish response with HTTP `200` so gameplay never breaks.
- **Q: Why use Supabase Broadcast without a database?**
  - *A:* Court Kalesh is an ephemeral party game—no accounts, no login friction, and no stored personal data. Supabase Broadcast + Presence syncs room state between two phones in real time with host-driven late-joiner snapshot recovery and zero schema maintenance.
- **Q: Are API keys safe from browser inspection?**
  - *A:* Yes. All AI and TTS keys reside strictly in server-side endpoints (`backend/judge/` and `api/judge/`). Only the public Supabase URL and anon key are prefixed with `VITE_`.
- **Q: Why are 8 meme files listed as pending in the dev notice?**
  - *A:* By design (per `PRD.md`), the app never fakes missing memes with emojis or scrapes copyrighted clips silently. All **9 real Indian meme audio files** are live and verified in `frontend/public/memes/`; dropping the 7 GIF/WebP visuals and `gavel.mp3` into that folder lights them up automatically via `auditMemeAssets()`.
