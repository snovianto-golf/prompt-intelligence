# Prompt Intelligence

A full-stack web app that analyzes and improves AI prompts using an LLM. Paste any prompt and get back a quality score, a list of issues, an optimized version, a super prompt, and a reusable template.

Built as part of my personal study on AI and prompt engineering.

---

## Problem Statement

Writing good prompts is harder than it looks. Most people get mediocre results from AI tools not because the AI is bad but because the prompt is vague, missing context, or poorly structured. I wanted to build something that could act like a prompt coach — take whatever you write and tell you what's wrong with it and how to fix it.

This project uses an LLM to analyze prompts and return structured feedback in JSON format. It was also a way for me to practice working with LLM structured outputs, full-stack TypeScript, and tRPC.

---

## What It Does

Paste any prompt into the input box and get back:

- **Quality score** — 1 to 10 rating of the prompt
- **Prompt type** — classifies what kind of prompt it is (coding, research, creative writing, etc.)
- **Issues** — specific problems identified in the prompt
- **Missing info** — what extra context would make it better
- **Optimized prompt** — a rewritten, improved version
- **Super prompt** — an ultra-concise version with only what matters
- **Simulated response** — a preview of how an AI would respond to the improved prompt
- **Reusable template** — a generic version with placeholders you can reuse

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Tailwind CSS |
| Backend | Node.js, Express, tRPC |
| Database | MySQL with Drizzle ORM |
| LLM integration | Structured JSON output via LLM API |
| Validation | Zod schema on LLM response |
| Build | Vite, esbuild |
| Testing | Vitest |

---

## How It Works

```
User pastes a prompt
       ↓
Frontend sends it to tRPC backend
       ↓
Backend calls LLM with a system prompt
that enforces a strict JSON schema
       ↓
LLM returns structured JSON
(score, issues, optimizedPrompt, etc.)
       ↓
Zod validates the response shape
       ↓
Results displayed in the UI
Saved to database for history
```

The key engineering pattern here is using Zod to validate LLM output. Instead of trusting the LLM to return whatever it wants, the response is validated against a strict schema before it reaches the frontend. If the LLM returns malformed JSON, the error is caught cleanly.

---

## Requirements

- Node.js 18 or higher
- pnpm
- MySQL database
- LLM API key (configured via environment variables)

---

## Installation

**1. Clone the repo**

```bash
git clone https://github.com/snovianto-golf/prompt-intelligence.git
cd prompt-intelligence
```

**2. Install dependencies**

```bash
pnpm install
```

**3. Set up your environment variables**

```bash
cp .env.example .env
nano .env
```

Fill in your database connection string and LLM API key.

**4. Set up the database**

```bash
pnpm db:push
```

**5. Run in development mode**

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Start development server with hot reload |
| `pnpm build` | Build for production |
| `pnpm start` | Run the production build |
| `pnpm test` | Run Vitest test suite |
| `pnpm db:push` | Generate and apply database migrations |
| `pnpm format` | Format code with Prettier |

---

## Project Structure

```
prompt-intelligence/
├── client/
│   └── src/
│       ├── components/      # UI components (ScoreDisplay, OutputSection, etc.)
│       ├── pages/           # Home page
│       └── lib/             # tRPC client setup
├── server/
│   ├── _core/               # Express setup, LLM integration, tRPC config
│   ├── routers.ts           # tRPC routes and LLM prompt analysis logic
│   ├── db.ts                # Database queries
│   └── storage.ts           # Prompt history storage
├── drizzle/                 # Database schema and migrations
├── shared/                  # Types shared between client and server
└── package.json
```

---

## Key Implementation Details

**Structured LLM output** — the backend sends a strict system prompt to the LLM that tells it to return only a JSON object with specific fields. The response is then validated with a Zod schema before being returned to the frontend. This prevents runtime errors from malformed LLM output.

**tRPC** — the frontend and backend share types end-to-end. No separate API documentation needed, and TypeScript catches any mismatches at compile time.

**Prompt history** — every analysis is saved to the database with the user session, so you can track how your prompts improve over time.

---

## Ideas for Future Work

- Add prompt history dashboard so users can see all past analyses
- Compare two prompts side by side
- Add more LLM provider options
- Export optimized prompts to Notion or a doc
- Build a browser extension version

---

## About

Built by [Novianto](https://github.com/snovianto-codes) as a hands-on project while studying AI, LLMs, and prompt engineering. The goal was to build something practical around a concept I was learning — structured LLM outputs — rather than just reading about it.

---

## License

MIT
