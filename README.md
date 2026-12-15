<div align="center">

# StudioSpark — YouTube Release Studio

**Turn music and film release briefs into publication-ready YouTube content.**

An editorial AI release studio built for independent music labels, artists, and film teams to compose structured release briefs, compare five strategic title angles, edit YouTube copy in real time, preview Watch Page and Search Result layouts, and export launch packages safely.

[![React 19](https://img.shields.io/badge/React-19.1-18181B?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Vite 6](https://img.shields.io/badge/Vite-6.3-1E3A8A?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-1E3A8A?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Gemini API](https://img.shields.io/badge/Google-@google/genai-53524B?style=flat-square)](https://ai.google.dev/)
[![Vercel Serverless](https://img.shields.io/badge/Deploy-Vercel_Serverless-18181B?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com/)

[Repository](https://github.com/Kawin13/StudioSpark) &middot; **Live Demo:** *Not yet linked in repository — deploy via [Vercel](#deployment) or run locally via `npm run dev`*

</div>

---

## Table of Contents

- [Product Overview](#product-overview)
- [Product Screenshots](#product-screenshots)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Installation & Local Setup](#installation--local-setup)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Testing & Quality](#testing--quality)
- [Deployment](#deployment)
- [Current Limitations](#current-limitations)
- [Future Improvements](#future-improvements)
- [Contribution & Licensing](#contribution--licensing)
- [Author](#author)

---

## Product Overview

Creative teams preparing YouTube premieres, official visualizers, trailers, and short films often rewrite titles, video descriptions, and discovery hashtags manually across releases. Generic chat interfaces slow this workflow down with unstructured outputs, fabricated release claims, and risky overwrite behavior when regenerating copy.

**StudioSpark** treats YouTube release preparation as an editorial production desk rather than a prompt box:

- **Built for Music & Film Studios:** Separates Music (`Single, EP, Album`) and Film (`Short, Trailer, Feature`) workflows with domain-specific categories, creator labels, and mood cues.
- **Structured AI Output Only:** Enforces strict server-side Gemini JSON schemas so every generation returns five distinct strategic title angles, a recommended **AI Pick** with rationale, a hook-first description, and normalized hashtags—without inventing credits, dates, or URLs.
- **Unified Editing & Safety:** Editing a title or switching the active **Export Title** updates the hero, preview, clipboard copy, and exported files simultaneously, while edit-aware confirmation dialogs and temporary **Undo** protect customized work from accidental loss.

---

## Product Screenshots

No screenshot image files are currently tracked inside this repository (`docs/screenshots/` is excluded in [`.gitignore`](.gitignore)). To complete visual documentation on GitHub, capture and commit the six views listed below:

<table>
  <thead>
    <tr>
      <th width="50%">Screen &amp; Capture Scope</th>
      <th width="50%">What to Verify in the Capture</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Brief Composer</strong><br /><code>Status: Screenshot needed</code></td>
      <td>Two-column composer (<code>Create your next release.</code>) showing the Music/Film switcher, required brief fields, mood chips, optional creative details accordion, disabled/enabled <code>Generate Ideas</code> hierarchy, and live <code>Release Spec</code> panel.</td>
    </tr>
    <tr>
      <td><strong>2. Generated Release Sheet</strong><br /><code>Status: Screenshot needed</code></td>
      <td>Stage 2 manuscript showing the sticky left <code>Release Brief</code> summary (<code>Edit Brief</code>, <code>Regenerate All</code>), unified <strong>Export Title</strong> hero in Newsreader serif, and <code>Creative Direction</code> summary.</td>
    </tr>
    <tr>
      <td><strong>3. Five Title Strategies</strong><br /><code>Status: Screenshot needed</code></td>
      <td>All five numbered strategy rows (<code>Search-focused</code>, <code>Emotional</code>, <code>Curiosity-driven</code>, <code>Artistic / Editorial</code>, <code>Genre / Audience-focused</code>), <code>AI Pick</code> indicator, inline editors, and <code>N / 100 characters</code> indicators with the <code>70</code>-character marker.</td>
    </tr>
    <tr>
      <td><strong>4. YouTube Search Result Preview</strong><br /><code>Status: Screenshot needed</code></td>
      <td>16:9 thumbnail card, ~70-character truncated title preview, channel identity line, description snippet, and <code>N / 100 characters</code> indicator without invented chip rows.</td>
    </tr>
    <tr>
      <td><strong>5. YouTube Watch Page Preview</strong><br /><code>Status: Screenshot needed</code></td>
      <td>StudioSpark thumbnail controls separated above the player frame, 16:9 artwork preview, up to 3 hashtags above the editable title, creator row, and expandable <code>…more</code> / <code>Show less</code> description.</td>
    </tr>
    <tr>
      <td><strong>6. Release Archive / History</strong><br /><code>Status: Screenshot needed</code></td>
      <td>Slide-over <code>Saved Releases</code> drawer showing persistent sheet numbering (<code>Release Sheet No. 001</code>), Music/Film badges, creator attribution, <code>Active</code> / <code>Open</code> controls, and inline delete/clear confirmations.</td>
    </tr>
  </tbody>
</table>

---

## Key Features

- **Dedicated Music & Film Workflows:** Switching between `Music` and `Film` updates category options (`CATEGORY_OPTIONS`), field labels (`Artist or label` vs. `Director or studio`), mood suggestions, and AI prompt framing while clearing incompatible genre presets.
- **Context-Aware Brief & Sample Presets:** Collects required release fields (`title`, `genre`, `mood`, `targetAudience`) and optional creative guidance (`creator`, `releaseContext`, `language`, `creativeDirection`, `keywords`, `callToAction`) with per-field validation and **Try sample brief** presets that populate inputs without fabricating history.
- **Five Distinct Title Strategies:** Generates five differentiated title angles (`01 Search-focused`, `02 Emotional`, `03 Curiosity-driven`, `04 Artistic / Editorial`, `05 Genre / Audience-focused`) with short per-title rationales so teams can compare intent rather than choosing between superficial rewrites.
- **Unified Export Title Synchronization:** Replaces ambiguous multi-badge selection with one `Active for export` selection model; inline edits synchronize across the **Export Title** hero, title list, **Watch Page** / **Search Result** previews, clipboard actions, and file exports.
- **Standardized Title & Description Telemetry:** Consistent `N / 100 characters` indicators mark YouTube’s `70`-character search truncation guideline in amber (`71–100`) and block invalid export above `100` characters without discarding user edits. Descriptions track `5,000` max characters and a `140`-character hook counter.
- **Hashtag Workspace:** Displays normalized `#hashtags` as removable chips, supports comma/Enter tag entry up to 15 tags with case-insensitive deduplication, and copies tags in one click.
- **YouTube Watch Page & Search Result Previews:** Switches cleanly between **Watch Page** (showing up to 3 description hashtags above the title and an expandable description fold) and **Search Result** (showing thumbnail, truncated title, channel metadata, and description snippet).
- **16:9 Thumbnail Upload & AI Artwork Endpoint:** Supports local click/drag-and-drop `PNG`, `JPG`, `WebP`, and `GIF` previews with loading/error handling and `URL.createObjectURL` cleanup, plus a server-side `/api/generate-thumbnail` endpoint for variation-seeded AI artwork when image quota is enabled on `GEMINI_API_KEY`.
- **Edit-Safe Regeneration & Undo History:** Detects whether the user customized titles, description, or hashtags since the AI baseline; prompts via [`RegenerationConfirmDialog.jsx`](src/components/RegenerationConfirmDialog.jsx) before replacing edited scopes, preserves previous results on API failures, and supports 8-second reversible **Undo** after deleting or clearing archive sessions.
- **Accessible Copy & Export:** Provides per-item copy, **Copy all content**, **Export Markdown (`.md`)**, and **Export text (`.txt`)** using release-title-derived safe filenames, explicit clipboard fallback alerts, and a mobile header **Export** menu (`44px` touch target).

---

## How It Works

```mermaid
flowchart LR
    A["1. Select Music or Film"] --> B["2. Complete Brief & Context"]
    B --> C["3. POST /api/generate"]
    C --> D["4. Review 5 Title Strategies & Copy"]
    D --> E["5. Edit Inline & Preview Watch / Search"]
    E --> F["6. Copy Package or Export .md / .txt"]
```

1. **Enter Release Details:** Choose **Music** or **Film**, enter the release title, genre/category, mood/tone, and target audience, and optionally expand creative context fields.
2. **Generate Structured Package:** Submitting sends the validated brief to `POST /api/generate`, displaying layout-stable loading skeletons with a **Cancel** control (`AbortController`).
3. **Select & Refine Titles:** Review the **AI Pick** and all five title strategies, choose any row as the active **Export Title**, and edit titles, description text, or hashtags inline.
4. **Preview & Add Artwork:** Inspect **Watch Page** and **Search Result** previews side-by-side with live title sync, upload local 16:9 artwork, or request AI-generated artwork via `/api/generate-thumbnail`.
5. **Reopen, Copy, or Export:** Copy individual fields or the entire package, download `.md` / `.txt` release sheets, or reopen and refine saved sheets from the **History** archive drawer.

---

## Technology Stack

| Layer | Technology | Role in StudioSpark |
| :--- | :--- | :--- |
| **Frontend** | React 19 (`19.1.0`), Vite 6 (`6.3.5`) | Component UI architecture, fast HMR, and dev-only Node middleware bridge |
| **Styling & UI** | Tailwind CSS v4 (`@tailwindcss/vite` `4.1.4`), Lucide React (`0.511.0`) | Archival Studio Press `@theme` tokens (`Newsreader`, `Inter`, `JetBrains Mono`) and consistent crisp iconography |
| **Backend** | Vercel Node.js Serverless Functions (`api/*.js`) | Isolates AI credentials, validates payloads (`16 KB`), enforces rate limits, and caps timeouts under `10s` |
| **AI Integration** | Google Gen AI SDK (`@google/genai` `3.9.0`) | Structured JSON copy generation (`gemini-3.1-flash-lite`) and 16:9 thumbnail image generation (`gemini-3.1-flash-lite-image`) |
| **Persistence** | Browser `localStorage` (`studiospark:history:v1`) | Stores up to 25 versioned release sheets, unfinished drafts, and monotonic sheet numbers locally |
| **Deployment** | Vercel (`vercel.json`) | Static Vite bundle (`dist/`) + serverless Node endpoints with security headers |
| **Testing & Lint** | Node built-in test runner (`node --test`), ESLint 9 (`9.25.1`) | Zero-bloat unit, contract, API handler, and storage tests plus React/Hooks linting |

---

## Architecture

StudioSpark separates pure domain contracts (`shared/`), serverless AI gateways (`api/`), stateful workspace orchestration (`src/hooks/useStudioShell.js`), and presentational UI components (`src/components/`):

```mermaid
flowchart TB
    Browser["Browser (React 19 + Tailwind CSS v4)"]
    Shell["useStudioShell.js\nWorkspace State, Edit Diffing, Undo, localStorage"]
    ApiClient["src/services/releaseApi.js\nTyped POST Client, AbortController, Error Mapping"]
    Contract["shared/releaseContract.js\nIsomorphic Brief & AI Output Validators + JSON Schemas"]
    ViteBridge["vite.config.js (Local Dev)\nMounts /api/* Handlers in Node"]
    VercelFn["Vercel Serverless Functions\napi/generate.js & api/generate-thumbnail.js"]
    SharedServer["api/_lib/apiUtils.js\nRate Limiter, 16 KB Guard, 9s Timeout Clamp"]
    Gemini["Google Gemini API (@google/genai)"]

    Browser <--> Shell
    Shell --> ApiClient
    Shell <--> Contract
    ApiClient --> ViteBridge
    ApiClient --> VercelFn
    ViteBridge --> VercelFn
    VercelFn --> SharedServer
    VercelFn --> Contract
    VercelFn --> Gemini
```

- **Entry Point & Shell:** [`src/main.jsx`](src/main.jsx) mounts [`src/App.jsx`](src/App.jsx), which wires [`useStudioShell`](src/hooks/useStudioShell.js) to the two-stage workspace (Stage 1 brief composer and Stage 2 generated release manuscript).
- **Isomorphic Contract:** [`shared/releaseContract.js`](shared/releaseContract.js) runs identically in the browser (client validation and limits) and Node serverless functions (server validation and `responseSchema` enforcement).
- **Server-Side Isolation:** [`vite.config.js`](vite.config.js) loads `.env.local` exclusively in Node via `loadEnv` and routes `/api/generate` and `/api/generate-thumbnail` to the exact Vercel handlers, keeping `GEMINI_API_KEY`, `GEMINI_MODEL`, and `GEMINI_IMAGE_MODEL` out of the client bundle.
- **Persistence Strategy:** [`src/utils/storage.js`](src/utils/storage.js) persists saved release sheets (`generatedContent`, `editedContent`, `selectedTitleIndex`, `sheetNumber`), active selection, monotonic `nextSheetNumber`, and unsaved `draftBrief` inside `studiospark:history:v1`, trimming oldest sessions on `QuotaExceededError` and recovering gracefully from corrupted JSON.

---

## Installation & Local Setup

### Prerequisites

- **Node.js 24+**
- **npm**
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

### Setup Steps

1. **Clone the repository:**

   ```bash
   git clone https://github.com/Kawin13/StudioSpark.git
   cd StudioSpark
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Create `.env.local` from the template:**

   ```bash
   cp .env.example .env.local
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

4. **Add your credentials to `.env.local`:**

   ```env
   GEMINI_API_KEY=your_api_key_here
   GEMINI_MODEL=gemini-3.1-flash-lite
   GEMINI_IMAGE_MODEL=gemini-3.1-flash-lite-image
   GEMINI_TIMEOUT_MS=9000
   ```

5. **Run development, lint, tests, and build:**

   | Command | Description |
   | :--- | :--- |
   | `npm run dev` | Starts Vite dev server with local `/api/generate` and `/api/generate-thumbnail` Node middleware |
   | `npm run lint` | Runs ESLint across `src/`, `api/`, `shared/`, `tests/`, and `vite.config.js` |
   | `npm test` | Runs all automated unit and API tests via `node --test tests/*.test.js` |
   | `npm run build` | Builds the production bundle into `dist/` |
   | `npm run preview` | Serves the built `dist/` bundle locally |

---

## Environment Variables

> **Security Rule:** All variables below belong **only** in server-side configuration (`.env.local` locally and Vercel **Project Settings → Environment Variables** in production). Never prefix them with `VITE_` or expose them in browser code.

| Variable | Purpose | Required | Default / Supported Values |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Server-side credential passed to `@google/genai` | **Yes** | Your Google AI Studio key |
| `GEMINI_MODEL` | Text model ID or alias for `/api/generate` | No | `gemini-3.1-flash-lite` (supports `hydrogen`, `neon`, `carbon`, `argon` aliases) |
| `GEMINI_IMAGE_MODEL` | Image model ID for `/api/generate-thumbnail` | No | `gemini-3.1-flash-lite-image` (also supports `gemini-2.5-flash-image`, `gemini-3.1-flash-image`, `gemini-3-pro-image`) |
| `GEMINI_TIMEOUT_MS` | Upstream request timeout in milliseconds | No | `9000` (clamped between `1000` and `9500` ms to stay under Vercel’s `10s` ceiling) |

---

## API Documentation

### 1. `POST /api/generate`

Generates a complete YouTube release package (`section: "all"`) or regenerates one section (`"titles"`, `"description"`, or `"hashtags"`).

- **Headers:** `Content-Type: application/json` (max payload: `16 KB`)
- **Request Body:** Accepts a direct brief object (when `section === "all"`) or `{ brief, section, hints }`:
  - **Required `brief` fields:** `releaseType` (`"music"` \| `"film"`), `title` (`2–120` chars), `genre` (`2–80` chars, or `"__custom__"` with `customGenre`), `mood` (`2–80` chars), `targetAudience` (`4–200` chars).
  - **Optional `brief` fields:** `creator` (`<=100`), `releaseContext` (`<=160`), `language` (`<=40`), `creativeDirection` (`<=300`), `keywords` (up to `10` terms / `200` chars), `callToAction` (`<=120`).
  - **Optional `section`:** `"all"` (default), `"titles"`, `"description"`, or `"hashtags"`.
  - **Optional `hints`:** `{ preferredTitle, avoidTitles }` used during targeted section regeneration.

- **200 OK Response (`section: "all"`):**

  ```json
  {
    "data": {
      "titleSuggestions": ["Title 1", "Title 2", "Title 3", "Title 4", "Title 5"],
      "titleDetails": [
        { "strategy": "Search-focused", "rationale": "Concise 1-sentence rationale." }
      ],
      "recommendedTitle": "Title 1",
      "recommendationReason": "Why this title fits the mood and target audience.",
      "creativeDirectionSummary": "2-3 sentence positioning and framing overview.",
      "description": "Publish-ready YouTube description copy.",
      "hashtags": ["#TagOne", "#TagTwo", "#TagThree", "#TagFour", "#TagFive"]
    },
    "meta": {
      "section": "all",
      "generatedAt": "2026-12-15T00:00:00.000Z"
    }
  }
  ```

### 2. `POST /api/generate-thumbnail`

Generates a `16:9` thumbnail image via Gemini (`inlineData`) from the validated brief, active title, and variation seed.

- **Headers:** `Content-Type: application/json` (max payload: `16 KB`)
- **Request Body:** `{ brief, selectedTitle?, variationSeed? }`
- **200 OK Response:**

  ```json
  {
    "data": {
      "mimeType": "image/png",
      "imageBase64": "<base64-encoded-image>",
      "dataUrl": "data:image/png;base64,<base64-encoded-image>"
    },
    "meta": {
      "model": "gemini-3.1-flash-lite-image",
      "generatedAt": "2026-12-15T00:00:00.000Z"
    }
  }
  ```

### Standard JSON Error Envelope (Both Endpoints)

```json
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Human-readable guidance without exposing keys or stack traces.",
    "fieldErrors": {},
    "retryable": true
  }
}
```

| Status | Error Code | Trigger |
| :--- | :--- | :--- |
| `400` | `VALIDATION_ERROR` / `INVALID_JSON` | Invalid JSON or brief validation failure (includes `fieldErrors`) |
| `405` | `METHOD_NOT_ALLOWED` | Request method other than `POST` |
| `413` | `PAYLOAD_TOO_LARGE` | Request body exceeds `16 KB` |
| `415` | `UNSUPPORTED_MEDIA_TYPE` | Non-JSON `Content-Type` header |
| `429` | `RATE_LIMITED` | In-memory limiter (`15 req / 60s`) or upstream Gemini quota exceeded |
| `500` | `SERVER_MISCONFIGURED` | Missing `GEMINI_API_KEY` on server |
| `502` | `AI_AUTH_ERROR` / `AI_MODEL_UNAVAILABLE` / `AI_INCOMPLETE_RESPONSE` / `AI_MALFORMED_RESPONSE` / `AI_UPSTREAM_ERROR` | Invalid server key (`401`/`403`), bad model ID (`404`), safety block, malformed output, or upstream `5xx` |
| `504` | `AI_TIMEOUT` | Upstream request exceeded `GEMINI_TIMEOUT_MS` (default `9,000ms`) |

---

## Project Structure

```text
StudioSpark/
├── api/
│   ├── _lib/
│   │   └── apiUtils.js                 # Shared 16 KB body reader, rate limiter, timeout clamp, error mapper
│   ├── generate.js                     # POST /api/generate serverless handler
│   └── generate-thumbnail.js           # POST /api/generate-thumbnail serverless handler
├── shared/
│   └── releaseContract.js              # Isomorphic brief validator, constants, & Gemini JSON schemas
├── src/
│   ├── components/
│   │   ├── ui/                         # Reusable UI primitives (Badge, Button, IconButton, InputField, SegmentedControl, Spinner, ToastNotice, Typography)
│   │   ├── AppHeader.jsx               # Sticky header with History trigger, New Release, & responsive Export menu
│   │   ├── BriefSummaryPanel.jsx       # Stage 1 live Release Spec & Stage 2 sticky Release Brief summary
│   │   ├── EmptyResultsState.jsx       # Minimal editorial zero-state
│   │   ├── ErrorState.jsx              # Categorized inline error banner with retry & dismiss
│   │   ├── GeneratedResultsView.jsx    # Export Title hero, 5 Title Strategies, Description, Hashtags, Preview & Export
│   │   ├── HistoryDrawer.jsx           # Slide-over archive drawer with confirmations & focus restoration
│   │   ├── LoadingState.jsx            # Accessible generation skeletons with Cancel button
│   │   ├── RegenerationConfirmDialog.jsx # Edit-aware confirmation modal for regeneration safety
│   │   ├── ReleaseBriefPanel.jsx       # Music/Film brief composer with mood chips & inline validation
│   │   ├── ResultWorkspace.jsx         # State router across idle, loading, error, and generated views
│   │   └── YouTubePreview.jsx          # Watch Page & Search Result previews + StudioSpark artwork controls
│   ├── hooks/
│   │   └── useStudioShell.js           # Centralized workspace state, edit diffing, Undo, & debounced storage
│   ├── services/
│   │   └── releaseApi.js               # Client fetch wrapper with AbortController, timeout, & error mapping
│   ├── utils/
│   │   ├── briefWorkflow.js            # Form transitions, dirty checks, & error clearing
│   │   ├── dateFormat.js               # Relative and localized timestamps
│   │   ├── exportPackage.js            # Safe filenames & Markdown / plain-text export formatters
│   │   ├── resultWorkspace.js          # Title length helpers, edit diff summary, word-safe truncation, & merging
│   │   └── storage.js                  # Versioned localStorage persistence, draft recovery, & monotonic numbering
│   ├── App.jsx                         # Responsive two-stage application shell
│   ├── index.css                       # Tailwind CSS v4 + Archival Studio Press theme tokens & animations
│   └── main.jsx                        # React entry point
├── tests/
│   ├── briefWorkflow.test.js           # Brief form transitions and validation clearing
│   ├── generateApi.test.js             # /api/generate validation, 503 fallback, timeout, & schema tests
│   ├── generateThumbnailApi.test.js    # /api/generate-thumbnail prompt variation, 429, & inlineData tests
│   ├── releaseApi.test.js              # Client API mapping and AbortError/network tests
│   ├── releaseContract.test.js         # Shared schema and hashtag normalization tests
│   ├── resultWorkspace.test.js         # Title length boundary (56/70/71/100/101), edit diff, & truncation tests
│   └── storageAndExport.test.js        # Corrupted localStorage recovery, draft persistence, & export formatting
├── .env.example                        # Environment variable template
├── .gitignore                          # Git exclusions (.env*, dist, node_modules, docs/screenshots)
├── eslint.config.js                    # ESLint 9 configuration
├── index.html                          # Document head, Newsreader/Inter/JetBrains Mono fonts, favicon
├── package.json                        # Project manifest and npm scripts
├── vercel.json                         # Serverless 10s maxDuration & security headers
└── vite.config.js                      # Vite + React + Tailwind v4 + local /api/* bridge
```

---

## Testing & Quality

StudioSpark uses Node.js’s built-in test runner (`node --test`) and ESLint 9 with mocked Gemini clients for deterministic automated verification:

- **Lint (`npm run lint`):** Verified `0` errors across `src/`, `api/`, `shared/`, `tests/`, and `vite.config.js`.
- **Automated Tests (`npm test`):** **54 tests across 7 suites** covering:
  - Client & server brief validation, custom category handling, and hashtag normalization ([`releaseContract.test.js`](tests/releaseContract.test.js), [`briefWorkflow.test.js`](tests/briefWorkflow.test.js)).
  - HTTP guards (`405`, `413`, `400`), missing-key isolation (`500`), rate limiting (`429`), timeout mapping (`504`), malformed/incomplete responses (`502`), and transient `503` model fallback ([`generateApi.test.js`](tests/generateApi.test.js), [`generateThumbnailApi.test.js`](tests/generateThumbnailApi.test.js)).
  - Frontend request mapping ([`releaseApi.test.js`](tests/releaseApi.test.js)), title length boundaries (`56`, `70`, `71`, `100`, `101`), edit-detection diffing, word-safe truncation ([`resultWorkspace.test.js`](tests/resultWorkspace.test.js)), and `localStorage` corruption recovery, draft persistence, monotonic numbering, and export formatting ([`storageAndExport.test.js`](tests/storageAndExport.test.js)).
- **Production Build (`npm run build`):** Produces the production bundle in `dist/` cleanly with zero server credentials bundled into client JavaScript.

---

## Deployment

StudioSpark is configured for **Vercel**:

1. Connect `https://github.com/Kawin13/StudioSpark` in Vercel with the **Vite** framework preset (`dist` output directory).
2. Configure **Project Settings → Environment Variables**:
   - `GEMINI_API_KEY` *(Required)*
   - `GEMINI_MODEL` *(Recommended: `gemini-3.1-flash-lite`)*
   - `GEMINI_IMAGE_MODEL` *(Optional: `gemini-3.1-flash-lite-image`)*
   - `GEMINI_TIMEOUT_MS` *(Optional: `9000`)*
3. Deploy. [`vercel.json`](vercel.json) configures `maxDuration: 10` for both `api/generate.js` and `api/generate-thumbnail.js`, and sets `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`.
4. **Live Application URL:** Add your deployed Vercel URL at the top of this README once deployed.

---

## Current Limitations

- **Gemini Image Quota Requirement:** `/api/generate-thumbnail` requires a `GEMINI_API_KEY` backed by a billing-enabled Google AI Studio project with image-generation quota; free-tier keys with zero image quota return a clear `429` error, and users can upload local 16:9 images instead.
- **Browser-Local History Only:** Saved release sheets (capped at `25`), active selection, and unfinished brief drafts live solely in the current browser’s `localStorage` with no user authentication, database, or cross-device sync.
- **Uploaded/Generated Artwork Is Non-Persistent:** Custom uploaded and AI-generated preview thumbnails stay in browser memory (`blob:` / `data:` URLs) for the active session and are not saved to `localStorage` or downloaded inside `.md` / `.txt` text exports.
- **Per-Instance Serverless Rate Limiting:** `api/_lib/apiUtils.js` uses in-memory sliding-window buckets (`15` requests per `60s` per client IP) rather than shared Redis/KV state across cold starts.
- **No Built-In Video Hosting or Direct YouTube Publishing:** Previews are illustrative approximations of YouTube layouts; final publishing requires copying or exporting into YouTube Studio.

---

## Future Improvements

- **Committed Visual Showcase:** Add captured desktop and mobile screenshots to `docs/screenshots/` for direct GitHub preview rendering.
- **Distributed Rate Limiting:** Back `/api/generate` and `/api/generate-thumbnail` with Upstash Redis or Vercel KV for cross-instance enforcement.
- **Thumbnail Export Packaging:** Allow downloading generated 16:9 artwork alongside `.md` / `.txt` release sheets inside a single `.zip` export bundle.
- **Channel Profile Presets:** Let studio teams save reusable creator names, default language preferences, and boilerplate credit blocks locally.

---

## Contribution & Licensing

- **Contributions:** Issues and pull requests are welcome for bug fixes, accessibility refinements, and test coverage. Run `npm run lint`, `npm test`, and `npm run build` before submitting changes, and never commit `.env.local` or API credentials.
- **License:** No `LICENSE` file is currently present in this repository. All rights remain with the repository author unless an open-source license file is added.

---

## Author

**Kawin D**  
GitHub: [github.com/Kawin13](https://github.com/Kawin13) &middot; Repository: [Kawin13/StudioSpark](https://github.com/Kawin13/StudioSpark)
