# NightLog — Replit Agent 4 Buildathon

**Spotify Wrapped for your subconscious.**
NightLog turns each morning's groggy dream recall into a living, AI-powered library of your inner world — analyzed, illustrated, connected, and replayable.

---

## The 24-hour push

In one buildathon sprint, NightLog grew from a journaling app into a full **dream OS**. Nine demo-worthy features shipped end-to-end across the React/Vite web app and the Express + Postgres API.

### What we shipped

1. **Quick Capture (global)** — Floating mic FAB + `N` keyboard shortcut anywhere in the app. Speak a dream, Whisper transcribes it, Claude analyzes it, GPT-Image-1 paints it. Zero friction between "I just woke up" and "it's saved."

2. **Dream Cinema** — `/cinema/:id` replays any dream as a fullscreen cinematic: Ken Burns motion on the AI artwork, a Web-Audio synthesized ambient drone tuned to mood, typewriter narration of your own words, and floating symbol/archetype tags.

3. **Dream DNA** — `/dna/:username` is a public, shareable fingerprint of someone's subconscious: an archetype ring, a symbol cloud, lucid-dream percentage, and Open Graph meta tags so it previews beautifully on social.

4. **Dream Connections Graph** — `/connections` renders every analyzed dream as a node in a canvas-based force-directed graph, linked by shared symbols and Jungian archetypes. Nodes are colored by archetype; hover for tooltip.

5. **Tonight's Brief** — A daily AI-generated card on the dashboard that suggests an intention, a symbol to watch for, and a lucidity prompt — based on patterns in your recent dreams. Cached daily.

6. **Wake-Up Replay** — A once-per-day modal that resurfaces yesterday's dream the moment you open the app, with one tap to replay it in Cinema.

7. **Time Machine** — `/timeline` is a vertical month-rail with mood-colored bands, so you can scroll through your dream history like a film strip.

8. **Onboarding cinematic + landing refresh** — A 4-scene intro for first-time visitors (gated by localStorage) plus refreshed feature cards on the landing page that highlight Cinema, Connections, and DNA.

9. **Polish** — Consistent glass-card aesthetic, motion-driven transitions, mobile-friendly nav (Time Machine + Connections + DNA in the sidebar), and this changelog.

---

## Stack

- **Frontend** — React + Vite + Tailwind, wouter routing, TanStack Query, Framer Motion, Recharts, custom canvas for graph + starfield, Web Audio API for ambient drones.
- **Backend** — Express + Drizzle ORM + Postgres (Neon), Clerk auth, OpenAI Whisper (transcription), Anthropic Claude (analysis + Tonight's Brief), GPT-Image-1 (artwork).
- **Monorepo** — pnpm workspaces with shared OpenAPI-codegen client (`@workspace/api-client-react`).

## New API endpoints

- `GET /dreams/tonights-brief` — cached daily brief, AI-generated from recent patterns.
- `GET /dreams/wake-up` — yesterday's dream payload for the Wake-Up modal.
- `GET /dreams/connections` — graph nodes/edges (limit 60 dreams, pairwise shared tag count).
- `GET /dna/:userId` — public DNA payload (no auth).

## Trade-offs we knowingly made

- DNA and Connections endpoints use raw `customFetch` + TanStack Query rather than regenerating the OpenAPI spec — chosen for speed.
- DNA URL uses Clerk's `userId` as the slug (no display-name vanity URLs).
- Cinema audio is fully synthesized in the browser (no audio assets to ship).
- All nine features are web-only for this push; mobile parity is a follow-up.

## How to demo (90 seconds)

1. Land on `/` — onboarding cinematic plays once.
2. Hit `N` anywhere → Quick Capture → speak a dream → watch it analyze.
3. Open the dream → **Play in Cinema**.
4. Back to **Dashboard** → see **Tonight's Brief** + the Connections preview.
5. **Connections** → drag the graph.
6. **Time Machine** → scroll the year.
7. **Dream DNA** → copy the share link.

Built with Replit Agent in one night. Sweet dreams.
