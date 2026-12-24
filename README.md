# Court Kalesh

Indian roommate mock-courtroom party game with Hinglish/Hindi voice & text turns, double roasts from Judge Kalesh, real local meme reactions, and optional 2-phone Supabase Realtime room sync.

## Project Structure

```text
Courtkalesh/
├── frontend/                   # React + Vite + Tailwind web client
│   ├── public/memes/           # Local meme audio & visual clips
│   ├── src/
│   │   ├── components/         # SetupScreen, Courtroom, TurnInput, MemeOverlay, VerdictCard
│   │   ├── lib/                # copy, judgeClient, memeMap, realtime, speech
│   │   ├── App.tsx             # Pass-and-play + 2-phone realtime game state machine
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── tsconfig.app.json
│   ├── tsconfig.node.json
│   └── vite.config.ts          # Proxies /api -> local backend dev server
├── backend/                    # Server-side AI Judge API & local dev HTTP server
│   ├── judge/
│   │   ├── _providers.ts       # Groq, Gemini (primary+fallback), Cerebras, OpenRouter failover
│   │   ├── roast.ts            # POST /api/judge/roast
│   │   └── verdict.ts          # POST /api/judge/verdict
│   ├── dev-server.mjs          # Local Node HTTP server (:3001) loading root .env
│   └── tsconfig.json
├── shared/                     # Shared TypeScript contracts & deterministic fallback judge
│   ├── mockJudge.ts
│   └── types.ts
├── api/                        # Thin Vercel serverless entrypoints re-exporting backend/
│   └── judge/
│       ├── roast.ts
│       └── verdict.ts
├── docs/                       # PRD, Dev A prompts, meme library research
├── scripts/                    # Dev launcher and automated test suites
│   ├── dev.mjs
│   ├── test-judge.mjs
│   └── test-realtime.mjs
├── .env.example
├── package.json
├── tsconfig.json
└── vercel.json
```

## Setup & Commands

1. Copy `.env.example` to `.env` and add any server-side LLM keys (`GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, etc.) and optional Supabase Realtime keys (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run both frontend (`http://localhost:5173`) and local backend (`http://127.0.0.1:3001`) together:
   ```bash
   npm run dev
   ```
4. Build & verify:
   ```bash
   npm run build
   npm test
   ```
