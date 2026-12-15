# StudioSpark

**AI Creative Release Studio (YouTube Idea Machine)** — a full-stack React + Vite + Vercel serverless application that helps music and film studios turn a structured release brief into publish-ready YouTube content powered by Google's Gemini API.

---

## Problem Statement

Music labels, independent artists, and film studios regularly prepare YouTube premieres, visualizers, trailers, and short films under tight launch timelines. Writing varied title angles, platform-ready descriptions, and relevant hashtags from scratch—while keeping tone and positioning aligned with the project—creates repetitive creative overhead.

StudioSpark solves this by turning a validated Music or Film release brief into a focused, editable YouTube launch package with zero fabricated metadata.

---

## Key Features

- **Structured Music & Film Release Brief:** Dynamic `Music` / `Film` toggle with tailored genre/category presets (plus custom category support), required creative context, and progressively disclosed optional fields (`Artist/Director`, `Release Context`, `Language`, `Creative Direction`, `Keywords`, `Call to Action`).
- **Genuine Gemini Structured JSON Integration:** Server-side `@google/genai` integration enforcing a strict JSON response schema for:
  1. One AI-recommended title with concise creative reasoning.
  2. Five distinct, editable YouTube title options with preferred-title selection.
  3. An editable YouTube description with live character count.
  4. Relevant, editable `#hashtags` (add, remove, deduplicate, normalize).
  5. A concise creative direction summary.
- **Targeted Section Regeneration:** Regenerate `Titles`, `Description`, `Hashtags`, or the full package independently while preserving your edits in other sections—and preserving existing content if a regeneration request fails.
- **Persistent Browser History & Draft Recovery:** Saves generated sessions, original briefs, user edits, and preferred title selections in versioned `localStorage` (`studiospark:history:v1`), restores unfinished brief drafts across reloads, and recovers gracefully from corrupted or unavailable storage.
- **Safe Copy & File Export:** Copy individual items or the complete package with immediate feedback, and export as sanitized `.md` or `.txt` files derived from the release title.

---

## Technology Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **AI & Backend:** Official Google Gen AI SDK (`@google/genai`), Vercel Node.js Serverless Function (`api/generate.js`)
- **Persistence:** Browser `localStorage` (no database or authentication required)
- **Testing & Quality:** Node.js built-in test runner (`node --test`), ESLint 9

---

## Prerequisites

- **Node.js 24+** (verified on `v24.13.0`)
- **npm** (`11+` recommended)
- A **Google Gemini API key**

---

## Installation & Environment Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example`:

   ```bash
   cp .env.example .env.local
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Configure `.env.local`:

   ```env
   # Required server-side Gemini API key (never prefix with VITE_)
   GEMINI_API_KEY=your_gemini_api_key_here

   # Configurable server-side Gemini model ID (supports aliases: hydrogen, neon, carbon, argon)
   GEMINI_MODEL=gemini-3.5-flash

   # Optional server request timeout in ms (default: 9000, clamped to max 9500ms)
   GEMINI_TIMEOUT_MS=9000
   ```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite dev server with the local `/api/generate` Node middleware |
| `npm test` | Runs all automated unit and API tests via `node --test tests/*.test.js` |
| `npm run lint` | Runs ESLint across `src/`, `api/`, `shared/`, `tests/`, and `vite.config.js` |
| `npm run build` | Builds the production frontend bundle into `dist/` |
| `npm run preview` | Serves the built `dist/` bundle locally for static preview |

---

## Architecture & Important Folders

```text
StudioSpark/
├── api/
│   └── generate.js                # Vercel POST /api/generate handler (validation, rate limit, Gemini SDK)
├── shared/
│   └── releaseContract.js         # Shared isomorphic brief validators, schemas, and output validation
├── src/
│   ├── components/
│   │   ├── ui/                    # Reusable primitives (Badge, Button, IconButton, InputField, SegmentedControl, Spinner, ToastNotice, Typography)
│   │   ├── AppHeader.jsx          # 60px studio header with History trigger, New Release, and Export menu
│   │   ├── BriefSummaryPanel.jsx  # Live brief summary & compact Stage 2 editorial brief column
│   │   ├── EmptyResultsState.jsx  # Minimal editorial zero-state introduction
│   │   ├── ErrorState.jsx         # Categorized retryable/dismissible error banner
│   │   ├── GeneratedResultsView.jsx # Editorial release manuscript (recommended pick, titles, description, hashtags, export)
│   │   ├── HistoryDrawer.jsx      # Slide-over generation history drawer with inline delete confirmations
│   │   ├── LoadingState.jsx       # Accessible generation skeleton with cancel control
│   │   ├── ReleaseBriefPanel.jsx  # Dynamic Music/Film brief composer with inline validation
│   │   └── ResultWorkspace.jsx    # State router for idle, loading, error, and generated views
│   ├── hooks/
│   │   └── useStudioShell.js      # Centralized workspace state, API orchestration, debounced persistence
│   ├── services/
│   │   └── releaseApi.js          # fetch('/api/generate') client with timeout, abort, and error mapping
│   ├── utils/
│   │   ├── briefWorkflow.js       # Form state transitions & field-error helpers
│   │   ├── dateFormat.js          # Relative & localized session timestamp formatting
│   │   ├── exportPackage.js       # Safe filenames and Markdown/plain-text download formatters
│   │   ├── resultWorkspace.js     # Immutable title/description/hashtag editing & section merge helpers
│   │   └── storage.js             # Versioned localStorage persistence, draft recovery & quota trimming
│   ├── App.jsx                    # Two-stage editorial brief composer & release manuscript workspace
│   ├── index.css                  # Tailwind CSS v4 + Archival Studio Press @theme tokens & motion
│   └── main.jsx                   # React root
├── tests/                         # Node built-in test suite (validation, API handler, client API, storage, export)
├── .env.example                   # Environment variable template
├── eslint.config.js               # ESLint 9 flat config
├── vercel.json                    # Serverless maxDuration (10s) & security headers
└── vite.config.js                 # Vite + React + Tailwind v4 + dev-only /api/generate middleware
```

---

## Local Development

Run:

```bash
npm run dev
```

During local development, `vite.config.js` loads `.env.local` exclusively in Node via `loadEnv` and routes `/api/generate` to the exact handler in `api/generate.js`. The `dist/` client bundle never sees `GEMINI_API_KEY` or `GEMINI_MODEL`.

---

## Vercel Deployment

1. Import the repository into Vercel (framework preset: **Vite**, output directory: `dist`).
2. Add environment variables in **Project Settings → Environment Variables**:
   - `GEMINI_API_KEY` — your Gemini API key.
   - `GEMINI_MODEL` — e.g., `gemini-3.5-flash` or `gemini-3.5-flash-lite` (depending on account model availability).
3. Deploy. [vercel.json](vercel.json) configures `api/generate.js` with `maxDuration: 10` and sets `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`.

---

## Security & Known Limitations

- **Server-Side Credentials Only:** `GEMINI_API_KEY` and `GEMINI_MODEL` must **never** be prefixed with `VITE_`. All Gemini requests run through `POST /api/generate`, which enforces a `16 KB` payload cap, `application/json` content type, full server-side brief validation, and schema validation on AI responses.
- **Timeout Ceiling:** `api/generate.js` defaults to `9,000ms` (and clamps any `GEMINI_TIMEOUT_MS` override to `9,500ms`) so upstream timeouts return a structured JSON `504` before Vercel's `10s` serverless limit terminates the invocation.
- **Per-Instance Rate Limiting:** `api/generate.js` applies an in-memory sliding-window limit (`15` requests per `60s` per client IP) to guard against accidental bursts. Because serverless instances do not share memory across cold starts or concurrent workers, this is not a distributed rate limiter.
- **Browser-Local Persistence:** Saved sessions and unfinished drafts live solely in the user's browser `localStorage` (capped at `25` sessions) with no cross-device sync or user accounts.
