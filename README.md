<div align="center">

# StudioSpark

### AI-Powered Creative Studio for Music & Film Releases

Turn structured music and film release briefs into publish-ready YouTube titles, descriptions, hashtags, and live channel previews — built with server-side Gemini AI isolation and a clean editorial workspace.

[![Live Demo](https://img.shields.io/badge/Live_Demo-studio--spark--ashy.vercel.app-1E3A8A?style=flat-square&logo=vercel&logoColor=white)](https://studio-spark-ashy.vercel.app/)
[![React 19](https://img.shields.io/badge/React-19.1-18181B?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-1E3A8A?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Google Gen AI](https://img.shields.io/badge/Gemini-@google%2Fgenai-53524B?style=flat-square)](https://ai.google.dev/)
[![Node 24+](https://img.shields.io/badge/Node.js-24%2B-18181B?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)

[**Open Live Application**](https://studio-spark-ashy.vercel.app/) &nbsp;&bull;&nbsp; [Getting Started](#getting-started) &nbsp;&bull;&nbsp; [Tech Stack](#technology-stack) &nbsp;&bull;&nbsp; [Project Structure](#project-structure)

</div>

---

## Project Overview

Preparing YouTube premieres, music visualizers, trailers, and short films usually means rewriting titles, hooks, descriptions, and tags manually or wrestling with unstructured chat prompts. **StudioSpark** replaces generic prompt boxes with a structured release studio: teams complete one focused brief for **Music** or **Film**, inspect five distinct strategic title angles side-by-side, refine every line inline with live YouTube previews, and export launch-ready release sheets.

---

## Features

### Brief & AI Release Strategy
- **Dedicated Music & Film Workflows:** Medium-aware forms with distinct category presets (`Single`, `EP`, `Album` vs. `Short`, `Trailer`, `Feature`), creator fields (`Artist / Label` vs. `Director / Studio`), mood chips, and sample briefs.
- **Five Distinct Title Angles:** Generates five differentiated strategies (`Search-focused`, `Emotional`, `Curiosity-driven`, `Artistic / Editorial`, and `Genre / Audience-focused`) bounded to YouTube's character limits (`70`-char search target, `100`-char export guard).
- **Recommended Pick & Creative Direction:** Surfaces one highlighted **AI Pick** with selection reasoning alongside a concise editorial framing summary.
- **Publish-Ready Descriptions & Hashtags:** Generates structured descriptions (`5,000`-char limit with `140`-char opening hook tracking) and normalized `#hashtags` (`up to 15` editable chips with deduplication).

### Editing, Previews & Workspace Safety
- **Live Inline Editing & Preview Sync:** Switch the active **Export Title**, edit titles, descriptions, or hashtags inline, and inspect synchronized **Watch Page** and **Search Result** previews with optional 16:9 thumbnail uploads in browser memory.
- **Targeted Section Regeneration:** Regenerate titles, descriptions, or hashtags individually with edit-aware confirmation before overwriting customized sections, keeping previous results safe if an API request fails.
- **Copy & Package Exports:** Copy individual items or the full release package to clipboard with error feedback, or export `.md` and `.txt` release sheets using release-title-derived filenames.
- **Browser History & Undo:** Saves up to `25` generated sessions and unfinished drafts in `localStorage`, preserving all user edits when reopening sessions and offering temporary Undo after deletion.
- **Responsive Layout:** Adapts cleanly across desktop (`1280px–1440px+`) and mobile (`375px–430px`) viewports with accessible keyboard navigation and zero horizontal overflow.

---

## How It Works

```mermaid
flowchart LR
    A["1. Select Music or Film"] --> B["2. Enter Release Brief"]
    B --> C["3. Generate via /api/generate"]
    C --> D["4. Edit Titles, Copy & Tags"]
    D --> E["5. Preview, Export & Save"]
```

1. **Select Music or Film:** Choose the release medium to load tailored genres, creator labels, and mood cues.
2. **Enter a Release Brief:** Provide the release title, genre/category, mood/tone, and target audience (plus optional context, keywords, and CTA, or load a sample brief).
3. **Generate Content Using AI:** `POST /api/generate` validates the payload server-side, calls Gemini with a strict JSON schema, and validates output before rendering.
4. **Review and Edit Results:** Choose any of the five strategies as the active **Export Title**, refine copy and hashtags inline, and check **Watch Page** and **Search Result** previews.
5. **Copy, Export, or Save:** Copy sections or the complete package, download `.md` / `.txt` release files, or reopen saved sheets from the **History** drawer.

---

## Technology Stack

| Layer | Technologies | Role |
| :--- | :--- | :--- |
| **Frontend** | React 19 (`19.1.0`), Vite 6 (`6.3.5`), Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React | Two-stage editorial workspace, responsive UI primitives, and client state |
| **Backend** | Vercel Node.js Serverless (`api/generate.js`, `api/_lib/apiUtils.js`), Vite Dev Middleware | Credential isolation, `16 KB` payload guard, rate limiter, and timeout handling |
| **AI Integration** | Google Gen AI SDK (`@google/genai` `3.9.0`), Shared Contract (`shared/releaseContract.js`) | Structured JSON generation with isomorphic input/output validation |
| **Deployment & Storage** | Vercel (`vercel.json`), Browser `localStorage` (`studiospark:history:v1`) | Static SPA + serverless API deployment with local-only history and draft persistence |
| **Testing & Lint** | Node.js Test Runner (`node --test`), ESLint 9 | Zero-dependency unit, validation, storage, export, and API tests |

---

## Getting Started

### 1. Prerequisites

- **Node.js 24+** (verified on `v24.13.0`) and **npm**
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

### 2. Clone Repository

```bash
git clone https://github.com/Kawin13/StudioSpark.git
cd StudioSpark
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Copy `.env.example` into `.env.local`:

```bash
# macOS / Linux / Git Bash
cp .env.example .env.local
```

```powershell
# Windows PowerShell
Copy-Item .env.example .env.local
```

Update `.env.local` with your Gemini API credentials:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.1-flash-lite
GEMINI_TIMEOUT_MS=18000
```

### 5. Start the Development Server

```bash
npm run dev
```

Vite serves the React frontend and mounts `/api/generate` locally in Node using `.env.local`.

### 6. Open the Local Application

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Scripts Reference

| Script | Command | Purpose |
| :--- | :--- | :--- |
| Development | `npm run dev` | Runs Vite frontend + local `/api/generate` Node handler |
| Automated Tests | `npm test` | Executes `node --test tests/*.test.js` (`49` tests) |
| Lint | `npm run lint` | Runs ESLint across `src/`, `api/`, `shared/`, `tests/`, and `vite.config.js` |
| Production Build | `npm run build` | Bundles production assets into `dist/` |
| Local Preview | `npm run preview` | Previews the built `dist/` bundle |

---

## Environment Variables

Keep all credentials **server-side only** (`.env.local` locally and Vercel **Project Settings → Environment Variables** in production). Never prefix them with `VITE_` or expose keys in browser code.

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Yes | — | Server-side Google AI Studio key passed to `@google/genai` |
| `GEMINI_MODEL` | No | `gemini-3.1-flash-lite` | Text generation model ID (supports `hydrogen`, `neon`, `carbon`, `argon` aliases) |
| `GEMINI_TIMEOUT_MS` | No | `18000` | Upstream Gemini timeout in ms (clamped between `1000` and `23000` ms under Vercel's `25s` cap) |

---

## Project Structure

```text
StudioSpark/
├── api/
│   ├── _lib/apiUtils.js        # 16 KB JSON body reader, in-memory rate limiter, timeout & error mapper
│   └── generate.js             # POST /api/generate serverless handler & Gemini SDK integration
├── public/                     # Brand wordmark, standalone icon, and browser favicons
├── shared/
│   └── releaseContract.js      # Isomorphic brief validation, constants, & Gemini JSON response schemas
├── src/
│   ├── components/             # UI primitives, brief form, results editor, preview & history drawer
│   ├── hooks/useStudioShell.js # Centralized workspace state, AbortController, edit diffing & Undo
│   ├── services/releaseApi.js  # Typed frontend API client with timeout & structured error mapping
│   ├── utils/                  # Form workflow helpers, export formatters (.md/.txt), & storage
│   ├── App.jsx                 # Responsive two-stage studio shell
│   └── index.css               # Tailwind CSS v4 & Archival Studio Press theme tokens
├── tests/                      # Unit, validation, contract, storage, export, & API tests
├── .env.example                # Environment variable template
├── vercel.json                 # Serverless 25s maxDuration & security headers
└── vite.config.js              # Vite configuration & local /api/generate dev middleware
```

---

## Live Demo

- **Production URL:** [https://studio-spark-ashy.vercel.app/](https://studio-spark-ashy.vercel.app/)

---

## Known Limitations

- **Browser-Local Storage Only:** History (up to `25` sessions) and unfinished brief drafts persist locally in browser `localStorage`; there is no authentication, cloud database, or cross-device sync.
- **In-Memory Rate Limiting:** `/api/generate` tracks up to `15` requests per `60s` per IP inside serverless memory rather than a distributed store across cold starts.
- **Non-Persistent Artwork Previews:** Custom 16:9 thumbnail uploads stay in browser memory (`blob:` URLs) for the current session and are excluded from text/Markdown exports.
- **Serverless Function Window:** `vercel.json` sets `maxDuration: 25`, which requires Vercel Fluid Compute on Hobby deployments.

---

## Future Improvements *(Planned — Not Yet Implemented)*

- **Distributed Rate Limiting:** Back `/api/generate` with shared Redis/KV state across serverless instances.
- **Bundled Media Exports:** Package uploaded 16:9 cover artwork with `.md` and `.txt` release sheets in a `.zip` download.
- **Local Creator Presets:** Save reusable artist/director profiles and default boilerplate credits in browser storage.
