# ClassSpark

Turn any lesson, passage, or US state standard (CCSS / NGSS) into a live classroom whiteboard game in 30 seconds — built for **Grade 3–8** educators with **100% Zero-Student-PII** and zero student logins required.

## Key Features

- **Landing Page (`/`) & School Privacy Trust Page (`/trust`)**: US English educator positioning, 3-tier pricing (`Free`, `Teacher Pro`, `School Pack`), 1-click **Principal Request Letter & Price Quote** generator, and printable IT privacy summary.
- **AI Game Studio (`/app`)**:
  - **Demo Mode (No API Key Required)** with 3 built-in curriculum-aligned templates (*Ecosystems & Food Webs* `NGSS 5-LS2-1`, *Ratios & Proportions* `CCSS 6.RP.A.1`, *The American Revolution* `C3 D2.His.1.6-8`).
  - **BYOK OpenAI-Compatible API Mode** with strict **Zod** Structured JSON validation (`JeopardyEngineSchema.safeParse()`).
  - Explicit **Loading / Empty / Error / Recovery** UI states and inline question editing.
- **Fullscreen Battle Grid (`/play/:deckId`)**: High-contrast 4×4 Jeopardy Battle board optimized for 16:9 SMART Boards & Chromebooks, with hints, answer reveal, Daily Double 2× bonus splash, celebratory confetti, Reset Board, and Fullscreen API toggle.
- **Floating Teacher Dock**: Collapsible bottom bar featuring **Team Scoreboard** (2–6 teams), **Zero-PII Random Name Picker** (regex-blocks emails, phone numbers, SSNs, and 6+ digit IDs), **Classroom Timer** (30s/1m/3m/5m presets), and **Audio Mute Toggle** powered by offline Web Audio API synthesis.

## Tech Stack

- React 19 + TypeScript (`strict`, zero `any`, zero unsafe `as` assertions)
- Vite 6 + Tailwind CSS
- Zustand + Zod + React Router 7 + Lucide React

## Local Development

```bash
pnpm install
pnpm dev
```

## Type Check & Production Build

```bash
pnpm exec tsc --noEmit
pnpm build
```
