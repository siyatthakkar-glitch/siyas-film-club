# As If!

A single-page watchlist mood-matcher in the spirit of Cher's computerised wardrobe from _Clueless_. Keep a list of films you want to watch, tell the app your mood, and it picks one for you – with a short, playful Cher Horowitz justification. The whole thing is styled as a 90s wardrobe computer: leopard chrome, yellow plaid, beveled buttons and a "MATCH!" reveal.

Built with Next.js (App Router) and TypeScript, shadcn/ui and Tailwind, the Vercel AI SDK with the Anthropic provider, and OMDb for film metadata. The watchlist persists in `localStorage`; recommendations are ephemeral.

## Getting started

Install dependencies:

```bash
npm install
```

Set up your environment variables – copy the example file and fill in your keys:

```bash
cp .env.example .env.local
```

`.env.example` lists the two server-side keys the app needs:

- `ANTHROPIC_API_KEY` – powers the AI recommendation. Get one at https://console.anthropic.com/.
- `OMDB_API_KEY` – powers the film genre and description lookups. Get one at https://www.omdbapi.com/apikey.aspx, then activate it via the email link before use.

Both are read only on the server, inside the route handlers, and never reach the browser.

Then run the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or the next free port) in your browser.

## How it works

- `app/page.tsx` – the single page, assembled from the watchlist components.
- `app/api/recommend/route.ts` – the server-side Claude call (structured output) that picks one film from your list to match your mood.
- `app/api/film-info/route.ts` – a server-side OMDb proxy that enriches a film with genre tags and a one-line description when you add it.
- `hooks/use-watchlist.ts` – the `localStorage`-backed watchlist CRUD.
