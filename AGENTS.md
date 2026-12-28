<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Working in this repository

Use npm and the Node version in `.nvmrc` (`nvm use`). See `README.md` for setup,
API prerequisites and environment variables. Run `npm run dev` for local work.

### Preserve the source structure

Keep route entry points in `src/app`, feature-specific UI and hooks in
`src/features`, browser API clients in `src/services`, shared data and contract
code in `src/lib` and reusable UI in `src/ui`. Match nearby file names and
placement. Reuse existing components, hooks and utilities before adding new
folders or layers. Preserve server/client boundaries. Get approval before
changing the architecture or moving files across the project in bulk.

### Find the owner of a change

- Start at the route in `src/app/(en)` or `src/app/fa`. Follow imports into
  `src/features` before editing both locales. Keep paired URLs in
  `src/routing/paths.ts`. Admin screens are English only.
- For example, catalog filters belong in the URL. Trace parsing in
  `src/lib/catalog-query.ts`, initial rendering in `src/features/products/CatalogPage.tsx`
  and client navigation in `src/routing/useCatalogSearch.ts`.
  Check that switching languages preserves active filters.
- Reuse shared components in `src/ui` and theme tokens in `src/Styles/index.css`.
  Use logical spacing and check English LTR and Persian RTL for shared UI.
  Follow the surrounding TSX or JSX style and keep client boundaries small.

### Follow the data path

- Server-rendered public reads go through `src/lib/public-data.ts` and
  `src/lib/upstream.ts`. Preserve freshness for prices and stock and check
  article cache invalidation when changing editorial writes.
- Browser calls go through `src/services` and `src/services/apiClient.ts` to
  `src/app/api/store/[...path]/route.ts`. For endpoint changes check the access
  rules in `src/lib/store-endpoints.ts` and types in `src/lib/contracts.ts`.
  Keep origin checks, HttpOnly credentials and private response caching rules intact.
- NestJS owns authorization, totals and inventory. A checkout timeout can follow
  a successful order. Preserve the same order key when retrying that attempt.

### Verify the affected behavior

- For code changes run `npm run lint` and `npm run typecheck`. Exercise changed
  JSX behavior directly as well.
- Browser regressions live in `tests/store.spec.ts`. Run `npm run build` first
  and rebuild after app edits. Then run a focused test such as
  `npm test -- --grep "switches the catalog language"` or the full `npm test`
  for shared changes. Playwright starts the production app on port 4310 and
  `tests/fixture-api.mjs` on 4311. Leave both ports free and tracing off.
- The fixture checks browser behavior and request shapes. Verify backend effects
  such as order replay separately against an isolated API and database.

### Project skills

Use the matching workflow in `.agents/skills/` when relevant:

- `store-catalog` for URL filters, localization and search races.
- `store-session` for gateway access, session rotation and private caches.
- `store-checkout` for cart writes, order retries and idempotency.
- `next-performance` for slow requests or navigation and `next-bundle-optimizer`
  for client bundle analysis. Both come from `vercel/next.js` at `v16.5.3`.
  Recheck compatibility when updating Next.js. Keep diagnostics free of secrets.
