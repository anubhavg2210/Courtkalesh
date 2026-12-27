# Court Kalesh meme library

Source media lives in `frontend/public/memes/` and is copied to `frontend/dist/memes/` during `npm run build`.

## Playback rules

- **Judge intro sting:** `kbc-question.mp3` (5.5s cap) plays right before the judge speaks anything (court open, turn roasts, verdict speech, voice replays, and setup voice previews).
- **Turn & verdict routing (`frontend/src/lib/memeMap.ts`):**
  - `court_open` → `random/` (prefers `opener` mood).
  - `judge_buffering` → `random/` (prefers `waiting` mood).
  - `valid_point` → `winning/` (prefers `swagger`, `dramatic_win`).
  - `verdict_win` → `winning/` (prefers `celebration`).
  - `poor_me` → `losing/` (prefers `victim`).
  - `contradiction` → `losing/` (prefers `busted`).
  - `weak_excuse` → `losing/` (prefers `defeat`, `busted`, `victim`).
  - `verdict_lose` → `losing/` (prefers `defeat`).
- **Verdict mode rules (`frontend/src/components/VerdictCard.tsx`):**
  - **Pass-and-play mode:** always plays from `winning/` only.
  - **Room mode (online):** plays from `winning/` for the winner and from `losing/` for the loser.
- Clip selection is seeded from `reactionKey:triggerId` in `frontend/src/components/MemeOverlay.tsx`. Clicking **Next** shuffles across the full folder pool (`winning/`, `losing/`, or `random/`). Clips flagged `explicit: true` display a `18+` badge and are excluded from auto-play sub-moods. Clips without a custom cap default to 2.6 seconds (`MAX_CLIP_WAIT_MS` in `memeMap.ts`).

## Folders & sub-classification (52 media files total)

### Root — Judge intro sting (1 file)

- `kbc-question.mp3` — `intro` (5.5s cap)

### `winning/` (12 files — all clean)

| Sub-mood | Clips |
|---|---|
| `celebration` (5) | `7-crore-kbc.mp3`, `memekosh.com_itni-khushi.mp3`, `rom-rom-bhaiyo.mp3`, `shabash-beta.mp3`, `udta-hi-firu-ft-modi.mp3` |
| `swagger` (5) | `america-kya-kehta-tha.mp3`, `matlab-wo-alag-hi-level-ka-banda-tha.mp3`, `memekosh.com_kitne-tejaswi-log-hai.mp3`, `memekosh.com_naam-ya-daam.mp3`, `memekosh.com_tadban-tadban-sheru-bhai.mp3` |
| `dramatic_win` (2) | `hey-prabhu-hey-hari-ram-krishna-jagganath_Ew1vEwh.mp3`, `kuchu-puchu-tum-kaha-ho.mp3` |

### `losing/` (16 files)

| Sub-mood | Clips |
|---|---|
| `victim` (3, clean) | `aji-mangal.mp3`, `memekosh.com_depression-me-rehta-hu.mp3`, `memekosh.com_hum-toh-fakir-admi-hai.mp3` |
| `busted` (3, clean) | `is-ka-karan-narendar-modi.mp3`, `memekosh.com_dekh-raha-hai-binod.mp3`, `memekosh.com_jhoot-bolo-modiji.mp3` |
| `defeat` (5, clean/mild slang) | `fat-gai.mp3`, `gopgopgop.mp3`, `khopdi-tor-salay-ka.mp3`, `memekosh.com_emotional-damage.mp3`, `rahul-gandhi-khatam-tata-good-bye.mp3` |
| `explicit_roast` (5, `18+`) | `ek-jhaat-bhar-ka-aadmi.mp3`, `ma-ka-bhosda-aag.mp3`, `modi-ji-bkl.mp3`, `oh-my-god-bro-oh-hell-nah-man.mp3`, `teri-gand-mari.mp3` |

### `random/` (23 files — 22 unique playable + 1 duplicate)

| Sub-mood | Clips |
|---|---|
| `opener` (3, clean) | `carryminati abhi to ruko climax abhi bake hai.mpeg`, `Chaliye_Shuru_Karte_Hai_Meme_Video_Download_Memes_Download.mp4`, `spiderman-meme-song.mp3` |
| `waiting` (4, clean) | `modi-ji-bhojyam.mp3`, `nana pakadkar laughing.mpeg`, `ny-video-online-audio-converter.mp3` (wheeze laugh), `Tarikh_Pe_Tarikh_Sunny_Deol_Meme_Video_Download.mp4` |
| `sfx` (5, clean) | `ack.mp3` (echoing shock scream), `are-baap-re-yaad-aya.mp3`, `capcut-explosion-sound.mp3`, `fahhh_KcgAXfs.mp3`, `movie_1.mp3` (Bruh) |
| `chaos` (6, clean) | `ab-tu-gaya-beta-ab-dekh-tu-puneet.mp3`, `arey sale .mpeg`, `iss-sajjan-ko-kya-takleef-hai-bhai.mp3`, `memekosh.com_kya-bak-rahe-ho.mp3`, `mere sath anay hua hai.mpeg`, `tmp5f9yp0pe.mp3` (Paisa hi paisa hoga) |
| `explicit_roast` (4, `18+`) | `anime-girl-voice.mp3`, `cid.mp3`, `cid-le-le-mc.mp3`, `ek-gand-pe-repta-mara-n-sarak-pe-hagta-firega.mp3` |
| Duplicate (excluded) | `are-baap-re-yaad-aya (1).mp3` (identical SHA-256 to `are-baap-re-yaad-aya.mp3`) |

## Missing expected visuals

Visual placeholders referenced in `MEME_MAP` are not yet present in `frontend/public/memes/`: `court_open.webp`, `poor_me.gif`, `weak_excuse.gif`, `contradiction.gif`, `judge_buffering.gif`, `verdict_win.gif`, `verdict_lose.gif`.
