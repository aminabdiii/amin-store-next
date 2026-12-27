# AMiN STORE

The Amin Store storefront on Next.js 16.5.3, the App Router and React 19. Shop the catalog, select product variants, place orders, read articles and manage the store through the existing NestJS API.

## Run locally

Use Node 26.13.0 (`nvm use`) and a running [Amin Store API](https://github.com/aminabdiii/amin-store-api) with a migrated database. Import or seed catalog data and set variant stock to exercise checkout. Administrator accounts are provisioned in the backend.

```sh
nvm use
npm ci
cp .env.example .env.local
npm run dev
```

Open [localhost:3000/home](http://localhost:3000/home). Set `API_BASE_URL` to the server-reachable versioned API root and `SITE_URL` to the exact browser origin. Set both for production builds and runtime, using HTTPS for the public origin. Browser-facing media URLs come from the backend’s `MEDIA_PUBLIC_URL`. For production, run `npm run build` and `npm start`.

## Architecture

- **Rendering.** App Router Server Components call NestJS directly for the home page, the first catalog page, and article and product details. Catalog filters use the URL. Client Components handle Swiper, further catalog pages, forms, cart and dashboard state through TanStack Query. Auth and dashboard routes prerender a public loading shell and load private state in the browser.
- **Freshness.** Price and availability reads use `no-store`. Articles, categories and home editorial data revalidate after five minutes. Article writes through the store invalidate the article tag and affected pages immediately. Changes made directly through NestJS become visible on time-based revalidation.
- **Session and checkout.** Next Route Handlers expose the endpoints the browser needs. The gateway checks mutation origins, keeps credentials in HttpOnly cookies and serves private data with `no-store`. Web Locks serialize rotating sessions across tabs. NestJS remains authoritative for roles, variant selection constraints, money, inventory and idempotent checkout.
- **Search and accessibility.** Product and article pages have server-rendered titles, canonical URLs and Open Graph metadata. Filtered URLs and account routes carry `noindex`. The app serves a sitemap, legacy redirects and HTTP 404 responses for missing details. Supplied imagery and Montserrat are reused with a responsive hero, a skip link and keyboard-operable controls.
- **TypeScript.** Route modules, server data, the API gateway and session client are strict TypeScript. Existing interactive UI remains largely JSX so the layout and form behavior can carry over directly.

## Verification

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm test
```

Playwright runs the production build against a deterministic REST fixture. Tests cover server-rendered pages, metadata, mobile search, session rotation, role checks, variant selection and checkout, cache invalidation, and API error recovery. Use `PLAYWRIGHT_CHANNEL=chrome npm test` with an installed Chrome. The existing favorite-list placeholder and the backend’s order-only checkout behavior carry over. The backend’s request limits see the gateway as the caller unless the deployment supports trusted client-IP forwarding.

## Performance

Build both frontends and serve them in production mode against the same seeded NestJS API. Set the Vite `VITE_API_BASE_URL` before building it and allow its preview origin through the backend’s CORS configuration. Use the same search term and visible product title for both URLs.

```sh
npm run benchmark -- \
  'http://127.0.0.1:4302/products?s=studio' \
  'http://127.0.0.1:4303/products?s=studio' \
  'Studio Headphones' 9
```

The benchmark uses a fresh browser context per navigation, warms each server once, alternates request order and reports raw samples and medians. JavaScript bytes count same-origin scripts observed 500 ms after page load. Treat these loopback timings as lab results for this route and dataset.

Nine measured runs per build on loopback with Chrome 159, no throttling and the same NestJS revision `075cdfa`. The catalog contained 13 products and the search matched one.

| Median | Vite `bcbf5aa` | Next.js |
| --- | ---: | ---: |
| Time to first byte | 4.2 ms | 36.3 ms |
| First contentful paint | 232 ms | 144 ms |
| Matching product visible | 279.2 ms | 236.1 ms |
| Encoded JavaScript observed | 185.2 KiB | 335.3 KiB |

The matching product appeared 43.1 ms sooner in this run. The server-rendered route used more JavaScript and took longer to return its first byte. [Raw samples](benchmarks/catalog-local.json)

A separate Chrome smoke test against an isolated, migrated NestJS/PostgreSQL instance verified registration, in-stock variant selection, checkout, the emptied cart, a pending review and the administrator article editor.
