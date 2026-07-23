# Whimsical Writer

AI-powered writing companion for drafts, stories, and worlds worth building.

## Run & Operate

- `pnpm --filter @workspace/writer run dev` — run the frontend (port auto-assigned via `PORT`)
- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run typecheck:libs` — typecheck shared libraries only
- `pnpm --filter @workspace/db run push` — push DB schema to development database
- `pnpm install --no-frozen-lockfile` — install / sync deps after package.json changes

## Stack

- **Monorepo:** pnpm workspaces, Node.js 24, TypeScript 5.9
- **Frontend:** React 19, Vite 7, Tailwind CSS v4, Wouter, TanStack Query, Tiptap v3, GSAP, Three.js
- **Backend:** Express 5, Clerk auth, Helmet CSP, express-rate-limit, Pino logging
- **Database:** PostgreSQL + Drizzle ORM (Neon recommended)
- **AI:** OpenRouter (multi-model routing: GPT-4o, Claude, Gemini, DeepSeek)
- **Auth:** Clerk (guest-cookie fallback when Clerk is unconfigured)

## Where things live

| Path | Purpose |
|------|---------|
| `artifacts/writer/src/pages/landing.tsx` | Marketing landing page (GSAP + Three.js) |
| `artifacts/writer/src/pages/brand.tsx` | Brand kit + mascot ("Nib") reference page at `/brand` |
| `artifacts/writer/src/pages/editor.tsx` | Tiptap rich-text editor |
| `artifacts/writer/src/pages/documents.tsx` | Document list |
| `artifacts/writer/src/pages/world.tsx` | World-building (characters, places, items) |
| `artifacts/api-server/src/routes/` | Express route handlers |
| `artifacts/api-server/src/app.ts` | Express app, CSP/CORS/Clerk setup |
| `lib/db/src/schema/` | Drizzle table definitions |
| `lib/api-spec/openapi.yaml` | OpenAPI spec (source of truth for generated hooks) |
| `artifacts/writer/public/mascot-full.png` | Nib mascot — full illustration |
| `artifacts/writer/public/mascot-icon.png` | Nib mascot — icon/logomark |

## Architecture decisions

- **Guest-first auth:** The API works without Clerk (`CLERK_SECRET_KEY` unset) by issuing HMAC-signed guest cookies. Sign-in is additive, not required for basic usage.
- **CSP via Helmet:** Content-Security-Policy is set server-side in `app.ts`; the client-side `<meta>` CSP was intentionally omitted so the server header is always authoritative.
- **Vercel rewrite pattern:** `/api/*` rewrites to the bundled Express handler (`api/index.mjs`); `/*` catches all SPA routes. No separate Next.js or edge runtime needed.
- **Three.js + GSAP bundled:** Both libraries are npm-installed and bundled by Vite — no CDN fetches. The `worker-src: blob:` CSP directive covers Three.js offscreen workers.

## Product

Whimsical Writer is a rich-text writing app with an AI companion. Key features:

- Full Tiptap editor with formatting toolbar, tables, charts, and image upload
- AI grammar check, suggestions, rewrite, summarization, and prologue generation
- Persistent AI chat sidebar per document
- World-building panel (characters, places, items) with AI-generated images
- Word count goals and version snapshots
- Export to DOCX; PDF via browser print dialog

## Deploy checklist

Follow these steps in order before going live.

### 1. Environment variables

Set every variable in `.env.example` on your host (Vercel → Settings → Environment Variables):

| Variable | Required | Where to get it |
|----------|----------|-----------------|
| `DATABASE_URL` | ✅ | [neon.tech](https://neon.tech) → your project → Connection string |
| `CLERK_SECRET_KEY` | ✅ | [dashboard.clerk.com](https://dashboard.clerk.com) → API Keys |
| `CLERK_PUBLISHABLE_KEY` | ✅ | Clerk dashboard → API Keys |
| `VITE_CLERK_PUBLISHABLE_KEY` | ✅ | Same as `CLERK_PUBLISHABLE_KEY` |
| `OPENROUTER_API_KEY` | ✅ | [openrouter.ai](https://openrouter.ai) → Keys |
| `SESSION_SECRET` | ✅ | `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `GUEST_ID_SECRET` | ✅ | Same command as above (use a different value) |
| `ALLOWED_ORIGINS` | ⚠️ | Your production domain(s), comma-separated. Leave blank if SPA + API share a host. |
| `NODE_ENV` | ✅ | Set to `production` |
| `BASE_PATH` | ⚠️ | Set to `/` on Vercel (or omit — the default is `/`). Only needed in Replit dev where the runner sets it automatically to the artifact preview sub-path. |

### 2. Push the database schema

Run once against your production database before first deploy:

```bash
DATABASE_URL=<your_prod_url> pnpm --filter @workspace/db run push
```

### 3. Verify Vercel routing

`vercel.json` at repo root configures:
- `/api/*` → Express serverless handler (`api/index.mjs`)
- `/*` → Vite SPA (`index.html`)

If you see 404s on API calls, confirm the `functions` path matches the built output in `artifacts/api-server/dist/`.

### 4. Update `og:url` in `index.html`

Replace the placeholder `https://your-domain.com` in `artifacts/writer/index.html` with your actual production URL.

### 5. Smoke-test after deploy

- [ ] Load `/` — landing page renders
- [ ] Load `/sign-in` — Clerk sign-in renders
- [ ] `GET /api/health` returns `200`
- [ ] Create a document and verify it persists (DB connected)
- [ ] Send a chat message (AI connected)

## Gotchas

- **`@tiptap/starter-kit` vs individual extensions:** Tiptap v3 changed the package structure. The project uses `@tiptap/starter-kit@^3.26.1` alongside individual extension packages. Don't remove the starter-kit.
- **`jspdf` blocked by package firewall:** PDF export uses the browser's print dialog instead. Do not add `jspdf` back.
- **Clerk peer dep warnings:** `@clerk/react` shows unmet peer warnings for React 19.1.0. These are safe to ignore — Clerk works correctly with React 19.
- **`pnpm install --no-frozen-lockfile`:** Always use this flag when adding packages in development; the lockfile is regenerated on install.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- Brand kit and mascot guidelines live at `/brand` in the running app
