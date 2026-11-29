# Swara

A calm, mother-tongue-first voice assistant for Indian public services and welfare schemes. It indexes the 3,400 records in `data/updated_data.csv`, detects the language of typed or recognized speech, and ranks relevant schemes by the actual question.

## Features

- Zero external npm dependencies; Node.js built-ins power the server, CSV loader, index, and tests.
- 3,400 dataset rows are normalized on startup. Empty columns are ignored, BOM/whitespace is cleaned, optional fields are safe when blank, and state/region cues are extracted.
- Search distinguishes scheme lookup, benefits, eligibility, required documents, and application questions. It does not infer a user's role or need.
- The searchable language selector supports English and all 22 Scheduled Indian Languages, with quick-access language pills. Auto-detect can be switched to a manual language lock; manual selection sets the recognition locale and keeps replies and interface text in that language.
- The Swara interface includes a persistent, accessible light/dark theme switch and a minimal resonance logo.
- Auto-detection uses Unicode script analysis and whole-word Romanized keywords. In auto mode, the initial recognition locale follows the browser locale; later turns use the detected language when supported by the browser speech service.
- Voice recognition uses the browser Web Speech API, shows interim transcript, waits for a 1.8-second pause before submitting, and provides stop/retry controls plus a typed-input fallback.
- Speech synthesis uses a voice matching the selected language. If none is installed, it does not select an unrelated voice and shows a localized notice.
- Static interface prompts and labels are localized. **The supplied dataset descriptions are in English** and are marked as source text. For non-English turns, source descriptions are collapsed by default; the localized reply explains the source language. The dataset itself is not represented as translated content.
- No external AI or speech service is required. Optional API key placeholders are in `.env.example`; missing keys are reported as `key not set`.

## Run locally

Requirements: Node.js 18 or newer.

```sh
npm start
```

Open [http://localhost:3000](http://localhost:3000). No `.env` file and no `npm install` are required.

## Deploy on Vercel

Import the repository in Vercel and set the project **Root Directory** to `.` (blank/repository root). Vercel serves `public/` as static assets and bundles the CSV with the API function. No build command, external npm dependencies, or required environment variables are needed.

## Run with Docker Compose

```sh
docker compose up --build --remove-orphans
```

Open [http://localhost:3000](http://localhost:3000). Compose builds and runs without a `.env` file. If port 3000 is occupied, use `APP_PORT=3001 docker compose up --build --remove-orphans` and open [http://localhost:3001](http://localhost:3001). Stop with `Ctrl+C`, or use `docker compose down`.

## Tests

```sh
npm test
```

The built-in Node test suite covers dataset parsing/normalization and row count, language detection, intent handling, search, and HTTP endpoints.

## API

- `GET /api/health` — service status and record count
- `GET /api/config` — application metadata and optional-key status
- `GET /api/search?q=<question>&limit=8` — localized-intent metadata and ranked source records
- `GET /api/schemes/<slug>` — one dataset record

## Project structure

```text
.
├── data/updated_data.csv        # Source dataset
├── lib/
│   ├── dataset.js               # CSV parsing, normalization, region extraction
│   └── search.js                # Token index, intent, ranking and filtering
├── public/
│   ├── index.html               # Swara voice-first interface and theme controls
│   ├── assets/favicon.svg       # Resonance mark
│   ├── css/styles.css           # Warm, restrained light/dark responsive styling
│   └── js/
│       ├── app.js               # UI, language-first turn flow, rendering
│       ├── dialog-engine.js     # Intent-aware answer orchestration
│       ├── i18n.js              # Localized prompts and status text
│       ├── language-detector.js # Unicode and Romanized language detection
│       ├── nlp-parser.js        # Question intent recognition
│       └── speech.js            # Browser speech input and output
├── test/app.test.js             # Dataset, NLP, dialog, and HTTP tests
├── server.js                    # Dependency-free HTTP server and API
├── Dockerfile
└── docker-compose.yml
```
