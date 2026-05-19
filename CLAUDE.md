# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Next.js 15 App Router web app. Users paste meeting transcripts; the xAI Grok API extracts structured data (summary, decisions, action items, open questions). Results are saved to SQLite via Prisma and browsable via a meeting history page.

## Commands

```bash
npm install                        # Install dependencies
cp .env.example .env.local         # Then add XAI_API_KEY

npx prisma migrate dev             # Run DB migrations (creates prisma/dev.db)
npx prisma generate                # Regenerate Prisma client after schema changes
npx prisma studio                  # Open DB GUI at localhost:5555

npm run dev                        # Start dev server (Turbopack, localhost:3000)
npm run build                      # Production build
npm run lint                       # ESLint
```

## Architecture

- `app/` — Next.js App Router pages and API routes
  - `page.tsx` — Landing page (Client Component): transcript input, inline results
  - `history/page.tsx` — Server Component: list of past meetings from SQLite
  - `meetings/[id]/page.tsx` — Server Component: full meeting detail
  - `api/analyze/route.ts` — POST handler: validate → Grok → save → return JSON
  - `_components/` — Shared UI components (not routes)
- `lib/` — Shared logic
  - `grok.ts` — xAI client (OpenAI SDK + custom baseURL) + `analyzeTranscript()` with retry
  - `prisma.ts` — Prisma singleton + `castMeeting()` helper (casts `Json` fields to typed arrays)
  - `types.ts` — Shared TypeScript interfaces (`MeetingAnalysis`, `ActionItem`, etc.)
  - `validators.ts` — Zod schemas for API request and AI response validation
- `prisma/schema.prisma` — `Meeting` model; array fields (`decisions`, `actionItems`, `openQuestions`) stored as JSON strings (SQLite has no native JSON type in Prisma 5)

## Key Conventions

- Server Components that read from DB must have `export const dynamic = "force-dynamic"` to prevent static caching
- Next.js 15: `params` in dynamic routes is `Promise<{id: string}>` — must be awaited
- Prisma array fields are `String` in the schema; always parse via `castMeeting()` in `lib/prisma.ts` before use
- Grok is called via the `openai` npm package with `baseURL: "https://api.x.ai/v1"` and model `grok-3-mini`
- Toast notifications via `sonner` — `<Toaster />` lives in `app/layout.tsx`
- Prisma CLI reads `.env` (not `.env.local`); `DATABASE_URL` must be in `.env` for migrations to work

## Environment Variables

| Variable | Purpose |
|---|---|
| `XAI_API_KEY` | xAI Grok API key |
| `DATABASE_URL` | SQLite path, e.g. `file:./prisma/dev.db` |
