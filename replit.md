# AniManga Hub

A unified anime + manga streaming/reading platform with a cinematic dark green/neon UI. Combines Jikan (MyAnimeList) for anime and MangaDex for manga into one seamless experience.

## Run & Operate (Development)

```bash
# Install all dependencies
pnpm install

# Development — runs both API server and frontend via Replit workflows
# Start API server (port 8080)
pnpm --filter @workspace/api-server run dev
# Start frontend (port 18922)
pnpm --filter @workspace/animanga run dev

# Typecheck
pnpm run typecheck

# Regenerate API hooks from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen
```

## Production Build (VPS)

```bash
# Install
npm install          # or: pnpm install

# Production Build
npm run build        # builds API server (esbuild) + frontend (vite)

# Start Production  (serves API on :8080, static files need a web server)
npm start

# PM2 (recommended for VPS)
pm2 start ecosystem.config.cjs --env production
pm2 save
pm2 startup
```

## VPS Deployment

Files included:
- `ecosystem.config.cjs` — PM2 process config (API server + static file server)
- `nginx.conf` — Production nginx reverse proxy config (HTTPS, rate limiting, CSP for embeds)
- `.env.example` — Environment variable template

```bash
# 1. Clone repo and install deps
git clone <your-repo> /var/www/animanga
cd /var/www/animanga && pnpm install

# 2. Copy and fill env vars
cp .env.example .env && nano .env

# 3. Build for production
pnpm --filter @workspace/api-server run build
pnpm --filter @workspace/animanga run build

# 4. Install serve (static files)
npm install -g serve pm2

# 5. Start with PM2
pm2 start ecosystem.config.cjs
pm2 save && pm2 startup

# 6. Setup nginx
sudo cp nginx.conf /etc/nginx/sites-available/animanga
sudo ln -s /etc/nginx/sites-available/animanga /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# 7. SSL with certbot
sudo certbot --nginx -d your-domain.com
```

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- **Frontend**: React + Vite + TailwindCSS v4 + Framer Motion + Wouter
- **API**: Express 5 + Pino logging
- **API codegen**: Orval (from OpenAPI spec at `lib/api-spec/openapi.yaml`)
- **Build**: esbuild (API), Vite (frontend)

## Where things live

- `artifacts/animanga/` — React+Vite frontend (port 18922, path `/`)
- `artifacts/api-server/` — Express API server (port 8080, path `/api`)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth)
- `lib/api-client-react/` — Auto-generated React Query hooks (Orval)
- `artifacts/api-server/src/routes/` — All backend routes
- `ecosystem.config.cjs` — PM2 config for VPS
- `nginx.conf` — Nginx reverse proxy config
- `.env.example` — Environment variable template

## Architecture

- **No database** — Bookmarks/watch history stored in browser localStorage. In-memory bookmarks on API for SSR future use.
- **API proxy** — Express proxies Jikan (anime) + MangaDex (manga), normalizing responses.
- **Image proxy** — `/api/image-proxy?url=...` bypasses MangaDex hotlink protection.
- **Contract-first** — OpenAPI spec → Orval codegen → React Query hooks + Zod schemas.
- **Stream embeds** — Anime watch page uses iframe embeds (vidsrc.to, vidsrc.me, 2embed). These are blocked in Replit preview (CSP/sandbox) but work on your own domain.
- **Continue watching** — localStorage-based; hooks in `src/hooks/useContinueWatching.ts`.

## External APIs

- Jikan API: `https://api.jikan.moe/v4` — free, no key (MyAnimeList data, rate-limited: 3 req/s)
- MangaDex API: `https://api.mangadex.org` — free, no key
- Anime stream embeds: `https://vidsrc.to`, `https://vidsrc.me`, `https://www.2embed.cc`

## User preferences

- Dark green / neon green aesthetic (no light mode)
- Will host on own VPS + domain — not Replit deployment
- Stream embeds work on custom domain, not in Replit preview

## Gotchas

- Jikan rate limit: 3 req/s, 60/min. Don't hammer it during dev.
- Run `pnpm --filter @workspace/api-spec run codegen` after editing `openapi.yaml`.
- Stream iframes are blocked in Replit preview iframe sandbox. Works on own domain.
- MangaDex covers load via `/api/image-proxy` to bypass hotlink protection.
- `pnpm run build` requires `PORT` + `BASE_PATH` env vars — use typecheck instead.

## Pointers

- See `pnpm-workspace` skill for monorepo structure and TypeScript setup.
