# StudioSpark

**AI-Powered YouTube Release Studio for Music Labels & Film Teams**

StudioSpark is a full-stack editorial workspace built with **React 19**, **Vite 6**, **Tailwind CSS v4**, and **Vercel Serverless Functions** powered by Google’s official **`@google/genai`** SDK. It turns a structured Music or Film release brief into a complete, publish-ready YouTube launch package—titles backed by five distinct creative strategies, description copy, discovery hashtags, live Watch/Search previews, and 16:9 artwork controls—with zero hardcoded outputs or client-exposed credentials.

---

## Why StudioSpark

Music releases, music videos, trailers, and short films share tight launch windows where packaging content for YouTube creates repetitive friction. Generic AI tools dump uneditable chat walls or lose user edits on retry.

StudioSpark approaches the problem as a focused creative workstation (**Archival Studio Press**):

- **Editorial Precision over Dashboard Clutter:** Warm paper surfaces (`#F7F4EC` / `#FFFEFA`), deep cobalt selection accents (`#1E3A8A`), **Newsreader** display headings paired with **Inter** UI copy and **JetBrains Mono** telemetry, and WCAG AA contrast tokens (`--text-muted: #605e57`, `--status-warning: #8a5306`).
- **One Clear Title Selection Model:** Every output surface—the hero **Export Title**, the **Five Title Strategies** rows, the live **YouTube Release Preview**, clipboard copy, and `.md` / `.txt` exports—stays synchronized to a single active selection without competing labels.
- **Interaction & Edit Safety:** Custom user edits in titles, descriptions, or hashtags are tracked against the original AI baseline; regenerating an edited scope triggers an explicit confirmation dialog naming affected sections, while archive deletions support a reversible **Undo** action.
- **No Fabricated Data:** Starts empty (with optional **Try sample brief** presets for quick evaluation), validates inputs on both client and server, enforces a strict Gemini JSON schema, and surfaces categorized, retryable errors rather than mocking responses.

---

## Core Features

### 1. Music & Film Release Brief Composer
- Segmented **Music** (`Single, EP, Album`) and **Film** (`Short, Trailer, Feature`) switcher with medium-specific labels, genre/category lists, custom category support, and quick mood suggestion chips.
- Progressively disclosed optional creative details (`Artist / Director`, `Release Context`, `Creative Direction`, `Keywords`, `Call to Action`, `Language`).
- Unsaved brief drafts persist automatically in `localStorage` and clear once saved or reset.

### 2. Strategic Gemini Copy Generation (`POST /api/generate`)
- Produces structured JSON validated server-side via [releaseContract.js](shared/releaseContract.js):
  1. **Five Distinct Title Strategies:** `Search-focused`, `Emotional`, `Curiosity-driven`, `Artistic / Editorial`, and `Genre / Audience-focused`, each with concise rationale and an **AI Pick** recommendation.
  2. **Unified Title Counters:** `N / 100 characters` indicators with YouTube’s `70`-character search truncation marker (`>70` amber advisory, `>100` export validation block while preserving user text).
  3. **Hook-First YouTube Description:** Auto-sizing editor with `5,000`-character count and `140`-character above-the-fold hook telemetry.
  4. **Normalized Hashtags:** Interactive tag chips (add, remove, deduplicate, `15`-tag cap).
- Targeted section regeneration (**Regenerate Titles**, **Regenerate Description**, **Regenerate Hashtags**, or **Regenerate All**) with bounded transient-error retry (`500`/`502`/`503`) and safe request cancellation (`AbortController`).

### 3. Live YouTube Release Preview & AI Artwork (`POST /api/generate-thumbnail`)
- **Watch Page Mode:** 16:9 stage, up to **3** hashtags surfaced directly above the editable video title (matching YouTube Watch Page conventions), channel metadata, and expandable description (`…more` / `Show less`) with word-boundary truncation.
- **Search Result Mode:** Search snippet card with ~70-character truncated title preview, channel metadata, and description snippet (without artificial chip rows).
- **StudioSpark Thumbnail Controls:** Generate fresh brief-matched 16:9 artwork via `/api/generate-thumbnail` (with per-request `variationSeed` for **New Variation**), or upload/drag-and-drop `PNG`, `JPG`, `WebP`, or `GIF` files with loading/error states, `URL.revokeObjectURL` cleanup, and zero `localStorage` image bloat.

### 4. Versioned Release Archive & Portable Export
- Persistent local history (`studiospark:history:v1`, up to `25` sessions) with monotonic sheet numbering (`Release Sheet No. 001`), original brief + AI baseline + user edits, creator display, inline delete/clear confirmations, and temporary **Undo** restoration.
- Corrupted or quota-constrained browser storage recovers cleanly without losing active work.
- One-click **Copy export title**, **Copy all content**, **Export Markdown (`.md`)**, and **Export text (`.txt`)** with release-derived safe filenames.

---

## Architecture Overview

```mermaid
flowchart LR
    UI["React 19 UI (App, Brief, Manuscript, YouTubePreview, HistoryDrawer)"]
    Hook["useStudioShell Hook (State, Edit Diffing, Undo, localStorage)"]
    Client["releaseApi.js (AbortController, 20s Timeout, Error Envelope Mapping)"]
    Contract["shared/releaseContract.js (Isomorphic Validation & Gemini JSON Schemas)"]
    GenAPI["api/generate.js (POST /api/generate)"]
    ThumbAPI["api/generate-thumbnail.js (POST /api/generate-thumbnail)"]
    SharedAPI["api/_lib/apiUtils.js (16 KB Guard, Rate Limit, 9s Timeout Cap)"]
    Gemini["Google @google/genai SDK"]

    UI <--> Hook
    Hook --> Client
    Hook <--> Contract
    Client --> GenAPI
    Client --> ThumbAPI
    GenAPI --> SharedAPI
    ThumbAPI --> SharedAPI
    GenAPI --> Contract
    ThumbAPI --> Contract
    GenAPI --> Gemini
    ThumbAPI --> Gemini
```

---

## Project Structure

```text
StudioSpark/
├── api/
│   ├── _lib/
│   │   └── apiUtils.js                 # Shared 16 KB cap, rate limiter, 9s timeout clamp, error mapper
│   ├── generate.js                     # Vercel POST /api/generate (validation, structured JSON, fallback)
│   └── generate-thumbnail.js           # Vercel POST /api/generate-thumbnail (16:9 AI artwork generation)
├── shared/
│   └── releaseContract.js              # Pure ESM brief validator, title limits, & Gemini response schemas
├── src/
│   ├── components/
│   │   ├── ui/                         # Design primitives (Badge, Button, IconButton, InputField, SegmentedControl, Spinner, ToastNotice, Typography)
│   │   ├── AppHeader.jsx               # Sticky header with Archive trigger, New Release, and mobile-accessible Export menu
│   │   ├── BriefSummaryPanel.jsx       # Live Release Spec & compact Stage 2 brief sidebar
│   │   ├── EmptyResultsState.jsx       # Restraint-focused editorial zero-state
│   │   ├── ErrorState.jsx              # Categorized inline error banner with retry & dismiss
│   │   ├── GeneratedResultsView.jsx    # Export Title hero, 5 Title Strategies, Description, Hashtags, Preview & Export footer
│   │   ├── HistoryDrawer.jsx           # Accessible slide-over archive drawer with creator info & confirmations
│   │   ├── LoadingState.jsx            # Accessible layout-stable generation skeleton with Cancel control
│   │   ├── RegenerationConfirmDialog.jsx # Edit-aware confirmation modal protecting customized sections
│   │   ├── ReleaseBriefPanel.jsx       # Music/Film brief composer with inline validation & mood chips
│   │   ├── ResultWorkspace.jsx         # Workspace state router (idle, loading, error, generated)
│   │   └── YouTubePreview.jsx          # Watch Page & Search Result preview + StudioSpark artwork controls
│   ├── hooks/
│   │   └── useStudioShell.js           # Unified workspace orchestration, edit detection, Undo & debounced storage
│   ├── services/
│   │   └── releaseApi.js               # Typed API client for copy and thumbnail generation
│   ├── utils/
│   │   ├── briefWorkflow.js            # Brief transitions, dirty tracking, and error clearing
│   │   ├── dateFormat.js               # Relative & localized archive timestamps
│   │   ├── exportPackage.js            # Filename sanitization & Markdown/Plain-Text formatters
│   │   ├── resultWorkspace.js          # Immutable edits, title length rules, edit diff summary, word truncation
│   │   └── storage.js                  # Versioned localStorage persistence, draft recovery & monotonic numbering
│   ├── App.jsx                         # Responsive two-stage workspace shell (375px–1440px+)
│   ├── index.css                       # Tailwind CSS v4 + Archival Studio Press tokens & reduced-motion rules
│   └── main.jsx                        # React mount
├── tests/
│   ├── briefWorkflow.test.js           # Form state & validation error clearing tests
│   ├── generateApi.test.js             # /api/generate handler & fallback tests
│   ├── generateThumbnailApi.test.js    # /api/generate-thumbnail handler & prompt variation tests
│   ├── releaseApi.test.js              # Client request & error envelope mapping tests
│   ├── releaseContract.test.js         # Shared contract & hashtag normalization tests
│   ├── resultWorkspace.test.js         # Length boundaries (56/70/71/100/101), edit diff & truncation tests
│   └── storageAndExport.test.js        # Corrupted storage recovery, draft persistence, sheet numbering & exports
├── .env.example                        # Server-side environment template
├── eslint.config.js                    # ESLint 9 flat configuration
├── vercel.json                         # 10s serverless maxDuration & security headers
└── vite.config.js                      # React + Tailwind v4 + local Node API bridge
```

---

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **AI & Serverless:** Google Gen AI SDK (`@google/genai`), Node.js 24+ ESM Serverless Functions (`api/generate.js`, `api/generate-thumbnail.js`)
- **Persistence:** Versioned Browser `localStorage` (`studiospark:history:v1`)
- **Quality & Testing:** Node built-in test runner (`node --test` — **54 automated tests**), ESLint 9

---

## Getting Started

### Prerequisites

- **Node.js 24+** (`v24.13.0` verified)
- **npm 11+**
- A **Google Gemini API key**

### Local Setup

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

3. Configure server-only variables in `.env.local`:

   ```env
   # Required server-side Gemini API key (never prefix with VITE_)
   GEMINI_API_KEY=your_gemini_api_key_here

   # Primary text model (also supports aliases: hydrogen, neon, carbon, argon)
   GEMINI_MODEL=gemini-3.1-flash-lite

   # Optional image model for POST /api/generate-thumbnail (requires AI Studio image quota/billing)
   GEMINI_IMAGE_MODEL=gemini-3.1-flash-lite-image

   # Optional server request timeout in ms (default: 9000, clamped to max 9500ms)
   GEMINI_TIMEOUT_MS=9000
   ```

4. Start the local development server:

   ```bash
   npm run dev
   ```

   `vite.config.js` loads `.env.local` only in Node and mounts both `/api/generate` and `/api/generate-thumbnail` locally without exposing server variables to `dist/`.

---

## Available Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Runs Vite dev server + local Node middleware for `/api/generate` and `/api/generate-thumbnail` |
| `npm test` | Executes all **54** automated unit and API tests via `node --test tests/*.test.js` |
| `npm run lint` | Runs ESLint across source, API handlers, shared contract, tests, and Vite config |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Serves the production build locally for inspection |

---

## Vercel Deployment

1. Import the repository into Vercel using the **Vite** framework preset (`dist` output directory).
2. Add Environment Variables in **Project Settings → Environment Variables**:
   - `GEMINI_API_KEY` *(Required)*
   - `GEMINI_MODEL` *(Recommended: `gemini-3.1-flash-lite`)*
   - `GEMINI_IMAGE_MODEL` *(Optional: `gemini-3.1-flash-lite-image`)*
   - `GEMINI_TIMEOUT_MS` *(Optional: `9000`)*
3. Deploy. [vercel.json](vercel.json) configures both serverless routes with `maxDuration: 10` and applies `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`.

---

## Security & Known Limitations

- **Zero Client-Exposed Secrets:** `GEMINI_API_KEY`, `GEMINI_MODEL`, and `GEMINI_IMAGE_MODEL` are never prefixed with `VITE_` and remain strictly server-side.
- **Strict Payload & Output Validation:** Both endpoints enforce `POST`, `application/json`, a `16 KB` body limit, `validateReleaseBrief`, and schema validation on Gemini output before returning JSON to the UI.
- **Serverless Timeout Alignment:** Requests default to `9,000ms` (clamped at `9,500ms`) so slow upstream calls return a clean retryable `504` before Vercel Hobby’s `10s` execution limit.
- **Gemini Image Generation Quota:** `/api/generate-thumbnail` requires a Gemini API key with image-model quota/billing enabled in Google AI Studio; on free-tier keys with `0` image quota, StudioSpark surfaces the `429` error cleanly while allowing manual `PNG`/`JPG`/`WebP` uploads.
- **Per-Instance Rate Limiting:** An in-memory sliding-window limiter (`15` requests / `60s` per client IP) protects endpoints against bursts without external Redis dependencies.
- **Local-Only Persistence:** History sessions and drafts stay in browser `localStorage` (no account system or remote database).
