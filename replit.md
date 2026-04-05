# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Project: NightLog

**NightLog** — AI-powered dream journaling platform. Tagline: "Spotify Wrapped for your subconscious."

### Architecture
- `artifacts/api-server` — Express 5 REST API (port 8080)
- `artifacts/nightlog` — React + Vite frontend (Clerk auth, Wouter routing)
- `lib/api-spec` — OpenAPI 3.1 spec + Orval codegen
- `lib/api-client-react` — Generated TanStack Query hooks
- `lib/api-zod` — Generated Zod schemas
- `lib/db` — Drizzle ORM schema (dreamsTable, weeklyReportsTable, userPreferencesTable)

### AI Integrations
- **Anthropic claude-sonnet-4-5** — Jungian symbol/emotion/archetype analysis + interpretation
- **OpenAI gpt-image-1** — AI artwork generation per dream (base64 output)
- Both use `AI_INTEGRATIONS_*` env vars via Replit AI Integrations proxy

### Auth
- Clerk (`@clerk/react` + `@clerk/express`) with Clerk proxy at `/api/__clerk`
- `VITE_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY` in Replit Secrets

### Object Storage
- GCS via Replit Object Storage for dream images
- `DEFAULT_OBJECT_STORAGE_BUCKET_ID`, `PUBLIC_OBJECT_SEARCH_PATHS`, `PRIVATE_OBJECT_DIR` in Secrets

### Features
- Dream journal with CRUD, full-text search
- AI analysis (symbols, emotions, archetypes, interpretation)
- AI artwork generation per dream
- Weekly Mind Reports ("Wrapped"-style insights)
- Public Dream Repository for community sharing
- Dashboard with pattern stats and charts
- Settings with display name and preference management

### Theme
- Deep indigo/midnight: `--background: 230 40% 6%`, `--primary: 262 80% 60%` (violet)
- Fonts: Playfair Display (serif) + Plus Jakarta Sans (sans)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
