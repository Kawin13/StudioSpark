# StudioSpark

**Your AI-powered creative studio for music and film releases.**

**Live Demo:** [https://studio-spark-ashy.vercel.app/](https://studio-spark-ashy.vercel.app/)

---

## Project Overview

StudioSpark helps independent music artists, record labels, and film teams turn structured release briefs into publication-ready YouTube launch assets. Instead of prompting a generic chat box from scratch, creators enter release context once and receive five strategic title angles, a recommended pick with reasoning, a YouTube description, and relevant hashtags that can be edited inline, previewed, saved locally, and exported.

---

## Features

- **Music & Film Release Generation:** Dedicated workflows with medium-specific categories (`Single`, `EP`, `Album` vs. `Short`, `Trailer`, `Feature`), creator labels, mood suggestions, and sample briefs.
- **Five AI-Generated Title Suggestions:** Generates five distinct discovery strategies (`Search-focused`, `Emotional`, `Curiosity-driven`, `Artistic / Editorial`, and `Genre / Audience-focused`) bounded to YouTube's character guidelines.
- **Recommended Title & Explanation:** Highlights one AI-recommended title (**AI Pick**) alongside a concise explanation and creative direction summary.
- **YouTube Description Generation:** Creates structured, editable copy with a `5,000`-character budget and `140`-character opening hook counter.
- **Hashtag Generation & Management:** Outputs normalized `#hashtags` rendered as removable chips with manual tag entry and deduplication (up to `15` tags).
- **Live Editing & YouTube Preview:** Edit any title, swap the active **Export Title**, edit the description, modify hashtags, preview **Watch Page** and **Search Result** layouts, and test optional local 16:9 thumbnail artwork.
- **Copy & Export:** Copy individual titles, descriptions, hashtags, or the complete package to the clipboard, or download `.md` and `.txt` release packages with safe filenames.
- **Saved Generation History:** Automatically persists release sheets and unfinished drafts in browser `localStorage`, supports reopening past sessions with edits preserved, and offers delete/clear confirmations with temporary Undo.
- **Responsive Interface:** Designed for desktop (`1280px–1440px+`) and mobile (`375px–430px`) with zero horizontal overflow and accessible keyboard navigation.

---

## Screenshots

No screenshot image files are committed in this repository; interactive Watch Page, Search Result, Brief Composer, and Archive views can be inspected directly on the [live deployment](https://studio-spark-ashy.vercel.app/).

---

## Technology Stack

- **Frontend:** React 19 (`19.1.0`), Vite 6 (`6.3.5`), Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **Backend:** Vercel Node.js Serverless Functions (`api/generate.js`, `api/_lib/apiUtils.js`) and Vite Node dev middleware (`vite.config.js`)
- **AI Integration:** Official Google Gen AI SDK (`@google/genai` `3.9.0`) with structured JSON schemas (`shared/releaseContract.js`)
- **Deployment:** Vercel (`vercel.json`) with browser `localStorage` persistence (no database or authentication)
- **Verification:** Node.js built-in test runner (`node --test`) and ESLint 9

---

## Getting Started

### 1. Prerequisites

- **Node.js 24+** (tested on Node `v24.13.0`) and **npm**
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

### 2. Clone the Repository

```bash
git clone https://github.com/Kawin13/StudioSpark.git
cd StudioSpark
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
# macOS / Linux / Git Bash
cp .env.example .env.local
```

```powershell
# Windows PowerShell
Copy-Item .env.example .env.local
```

Edit `.env.local` and set your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.1-flash-lite
GEMINI_TIMEOUT_MS=18000
```

### 5. Start the Development Server

```bash
npm run dev
```

Vite serves the frontend and mounts `/api/generate` in Node locally using variables loaded from `.env.local`.

### 6. Open the Local Application

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Additional Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| Lint | `npm run lint` | Runs ESLint across source, API, shared contract, and tests |
| Test | `npm test` | Runs automated tests via `node --test tests/*.test.js` |
| Build | `npm run build` | Compiles production static assets into `dist/` |
| Preview | `npm run preview` | Serves the production `dist/` build locally |

---

## Environment Variables

Store all variables strictly server-side (`.env.local` for local development and Vercel **Project Settings → Environment Variables** in production). Never prefix credentials with `VITE_` or expose them in browser code.

| Variable | Required | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Yes | — | Server-side API key passed to `@google/genai` |
| `GEMINI_MODEL` | No | `gemini-3.1-flash-lite` | Text generation model ID (also supports aliases `hydrogen`, `neon`, `carbon`, `argon`) |
| `GEMINI_TIMEOUT_MS` | No | `18000` | Upstream Gemini request timeout in ms (clamped to `1000–23000` under Vercel's `25s` function limit) |

---

## Project Structure

```text
StudioSpark/
├── api/
│   ├── _lib/apiUtils.js        # Payload limit (16 KB), rate limiter, timeout & error mapping
│   └── generate.js             # POST /api/generate serverless endpoint & Gemini SDK call
├── public/                     # Brand wordmark, standalone icon, and favicons
├── shared/
│   └── releaseContract.js      # Shared brief validation, constants, and Gemini response schemas
├── src/
│   ├── components/             # UI primitives, brief form, results manuscript, preview & history drawer
│   ├── hooks/useStudioShell.js # Workspace state, request cancellation, edit tracking, & history CRUD
│   ├── services/releaseApi.js  # Frontend fetch client with AbortController & typed errors
│   ├── utils/                  # Form workflows, export formatters, & localStorage persistence
│   ├── App.jsx                 # Responsive two-stage application shell
│   └── index.css               # Tailwind CSS v4 + design system tokens
├── tests/                      # Unit, validation, storage, export, and API handler tests
├── .env.example                # Server-side environment variable template
├── vercel.json                 # Serverless maxDuration (25s) and security headers
└── vite.config.js              # Vite config + local /api/generate Node middleware
```

---

## How It Works

1. **Select Music or Film:** Switch between Music and Film release modes with contextual categories and creator labels.
2. **Enter a Release Brief:** Fill in the release title, genre/category, mood/tone, and target audience (plus optional creative details or a sample brief).
3. **Generate Content Using AI:** `POST /api/generate` validates the brief on the server, calls Gemini with a strict JSON response schema, and validates the returned payload before rendering.
4. **Review and Edit Results:** Pick an active **Export Title** from five strategies, refine titles, description copy, and hashtags inline, and inspect the live **Watch Page** / **Search Result** preview.
5. **Copy, Export, or Save:** Copy sections or the full package to the clipboard, download `.md` or `.txt` files, or manage saved releases in the browser History drawer.

---

## Live Demo

Deployed on Vercel: [https://studio-spark-ashy.vercel.app/](https://studio-spark-ashy.vercel.app/)

---

## Known Limitations

- **Local Persistence Only:** Release history (up to `25` sessions) and unfinished drafts are stored in the current browser's `localStorage`; there is no authentication, cloud database, or cross-device sync.
- **In-Memory Rate Limiting:** `/api/generate` limits requests to `15` per `60s` per IP in serverless instance memory rather than a shared distributed store.
- **Transient Preview Artwork:** Uploaded 16:9 thumbnail images remain in browser memory only for the active session preview and are not persisted in `localStorage` or text exports.
- **Serverless Function Window:** Configured for Vercel `maxDuration: 25` (`vercel.json`), which assumes Vercel Fluid Compute support on Hobby deployments.

---

## Future Improvements *(Planned — Not Yet Implemented)*

- **Distributed Rate Limiting:** Back `/api/generate` with shared Redis/KV storage across serverless cold starts.
- **Bundled Media Exports:** Package uploaded 16:9 artwork alongside `.md` / `.txt` copy inside a downloadable `.zip` archive.
- **Saved Creator Profiles:** Store reusable channel names, artist credits, and default links locally for faster brief setup.
