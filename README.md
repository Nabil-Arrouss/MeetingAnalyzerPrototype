# Meeting-to-Tasks Assistant

Turn raw meeting transcripts into structured action plans in seconds. Paste or upload a transcript and the AI extracts a summary, decisions made, action items with owners and deadlines, and open questions — all saved to a browsable history.

## Features

- **AI-powered extraction** — summary, decisions, action items (with owner + deadline), and open questions pulled from any transcript
- **Paste or upload** — type directly or upload a `.txt` file up to 500 KB
- **Instant inline results** — analysis appears on the same page without a page reload
- **Persistent history** — every analysis is saved to SQLite and browsable at `/history`
- **Meeting detail pages** — each meeting gets a permanent URL at `/meetings/[id]`
- **Resilient AI calls** — 3-attempt retry with exponential backoff and a 30-second timeout
- **Secure by default** — `X-Frame-Options`, `X-Content-Type-Options`, and other security headers on every response

## Tech Stack

- **[Next.js 15](https://nextjs.org)** — App Router, React Server Components, TypeScript strict mode
- **[Tailwind CSS v4](https://tailwindcss.com)** — CSS-first configuration
- **[Prisma 5](https://www.prisma.io) + SQLite** — local database, zero infrastructure required
- **[xAI Grok API](https://console.x.ai)** — `grok-3-mini` via the OpenAI-compatible SDK
- **[Sonner](https://sonner.emilkowal.ski)** — toast notifications
- **[Zod](https://zod.dev)** — runtime validation for API requests and AI responses

## Getting Started

### Prerequisites

- Node.js 18+
- An [xAI API key](https://console.x.ai)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/meeting-to-task-assistant.git
   cd meeting-to-task-assistant
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Then open `.env.local` and add your xAI API key:

   ```env
   XAI_API_KEY=xai-your-key-here
   DATABASE_URL="file:./prisma/dev.db"
   ```

4. **Set up the database**

   ```bash
   npx prisma migrate dev
   ```

5. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `XAI_API_KEY` | Yes | xAI API key — get one at [console.x.ai](https://console.x.ai) |
| `DATABASE_URL` | Yes | SQLite file path, e.g. `file:./prisma/dev.db` |

> **Note:** Prisma reads from `.env`, not `.env.local`. If you run `npx prisma migrate dev` or `npx prisma studio`, make sure `DATABASE_URL` is also present in a `.env` file at the project root.

## Project Structure

```
app/
  _components/   # Shared UI components
  api/analyze/   # POST /api/analyze — validate → AI → save → return JSON
  history/       # Meeting history list (Server Component)
  meetings/[id]/ # Meeting detail page (Server Component)
lib/
  grok.ts        # xAI client + analyzeTranscript() with retry logic
  prisma.ts      # Prisma singleton + castMeeting() helper
  types.ts       # Shared TypeScript interfaces
  validators.ts  # Zod schemas
prisma/
  schema.prisma  # Meeting model
  dev.db         # SQLite database (auto-created by migrate)
```

## Deployment

The easiest way to deploy is [Vercel](https://vercel.com/new):

1. Push the repository to GitHub
2. Import it in Vercel
3. Add `XAI_API_KEY` and `DATABASE_URL` as environment variables in the Vercel project settings
4. Deploy

> For production, consider replacing SQLite with a hosted database (e.g. Postgres via Prisma). SQLite works great locally but is not persistent across Vercel serverless function restarts.
