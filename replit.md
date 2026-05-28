# AniManga Hub

A unified anime + manga streaming/reading platform that merges anime browsing (via MyAnimeList data) and manga reading (via MangaDex) into a single dark-themed, cinematic experience.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `SESSION_SECRET` — session secret for Express

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + TailwindCSS + Framer Motion + Wouter
- API: Express 5
- Validation: Zod (`zod/v4`)
- API codegen: Orval (from OpenAPI spec at `lib/api-spec/openapi.yaml`)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/animanga/` — React+Vite frontend (port 18922, served at `/`)
- `artifacts/api-server/` — Express API server (port 8080, served at `/api`)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all endpoints)
- `lib/api-client-react/` — Auto-generated React Query hooks (from Orval)
- `artifacts/api-server/src/routes/` — All backend routes

## Architecture decisions

- **No database** — Bookmarks are in-memory (Map) on the API server. A DB can be added later if persistence is needed.
- **API proxy pattern** — The Express backend proxies Jikan (Jikan v4, free MyAnimeList wrapper) and MangaDex APIs, normalizing their response shapes to a unified format.
- **Image proxy** — MangaDex cover images are proxied through `/api/image-proxy` to bypass hotlink protection; allowlist is enforced server-side.
- **Contract-first** — All endpoints are defined in OpenAPI first; React Query hooks and Zod schemas are generated from that spec via `pnpm --filter @workspace/api-spec run codegen`.
- **Streaming embeds** — Anime episodes use iframe embeds (2embed.cc) rather than direct video hosting.

## Product

- **Home page**: Cinematic hero banner showing #1 trending anime + horizontal scroll carousels for trending anime, popular manga, and recently updated anime
- **Anime catalog**: Browse trending and all-time popular anime with score/genre badges
- **Anime detail**: Synopsis, genres, episode list, character cast, Watch Now button
- **Watch page**: Embedded anime player with episode sidebar and multiple embed sources
- **Manga catalog**: Browse trending and popular manga/manhwa/manhua
- **Manga detail**: Chapter list with chapter metadata
- **Read page**: Vertical-scroll manga reader with navigation bars and chapter sidebar
- **Search**: Unified live search across both anime and manga with type filters
- **Bookmarks**: Save and manage both anime and manga items

## External APIs

- Jikan API: `https://api.jikan.moe/v4` — free, no key needed (MyAnimeList data)
- MangaDex API: `https://api.mangadex.org` — free, no key needed
- Anime embeds: `https://www.2embed.cc/embed/{animeId}`

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after editing `openapi.yaml`
- Do not add query params to endpoints that also have path params in the OpenAPI spec (Orval collision issue)
- MangaDex covers require the image proxy — use `/api/image-proxy?url=...` for all MangaDex image URLs
- Jikan API has rate limits (3 req/sec, 60/min) — avoid hammering it during development

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
