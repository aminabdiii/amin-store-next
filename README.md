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

Open the [English storefront](http://localhost:3000/home) or [Persian storefront](http://localhost:3000/fa/home). Set `API_BASE_URL` to the server-reachable versioned API root and `SITE_URL` to the exact browser origin. Set both for production builds and runtime, using HTTPS for the public origin. Browser-facing media URLs come from the backend’s `MEDIA_PUBLIC_URL`. `API_TIMEOUT_MS` controls the gateway timeout in milliseconds (default `8000`). For production, run `npm run build` and `npm start`. If a write returns `INVALID_ORIGIN`, compare the exact public scheme, host and port with `SITE_URL`.

## Architecture

- **Rendering.** App Router Server Components call NestJS directly for the home page, the first catalog page, and article and product details. Catalog filters use the URL. Client Components handle further catalog pages, forms, cart and dashboard state through TanStack Query. Auth and dashboard routes prerender a public loading shell and load private state in the browser.
- **Freshness.** Price and availability reads use `no-store`. Articles, categories and home editorial data revalidate after five minutes. Article writes through the store invalidate the article tag and affected pages immediately. Changes made directly through NestJS become visible on time-based revalidation.
- **Session and checkout.** Next Route Handlers expose the endpoints the browser needs. The gateway checks mutation origins, keeps credentials in HttpOnly cookies and serves private data with `no-store`. Web Locks serialize rotating sessions across tabs. NestJS remains authoritative for roles, variant selection constraints, money, inventory and idempotent checkout.
- **Search and accessibility.** Product and article pages have server-rendered titles, canonical URLs and Open Graph metadata. Filtered URLs and account routes carry `noindex`. The app serves a sitemap, legacy redirects and HTTP 404 responses for missing details. Use the skip link and native keyboard controls for search, filters, sorting and dialogs.
- **TypeScript.** Route modules, server data, the API gateway and session client are strict TypeScript. Existing interactive UI remains largely JSX so the layout and form behavior can carry over directly.

## Storefront conventions

- `StoreFrame` lets the main content grow to keep the footer at the bottom of short pages. Use logical spacing, isolate mixed-language values with `bdi` and keep direction on the document. Persian uses Vazirmatn and English uses Montserrat. Light, dark and system modes share the tokens in `src/Styles/index.css`.
- Catalog search, sort, price range and product options live in shareable URLs. Add paired routes to `src/routing/paths.ts` when both locales are available. The admin and account areas both use paired routes.
- Articles use server-rendered pages of eight with localized dates. Authors provide the title and body in the language of publication. The editor loads when opened. NestJS sanitizes the HTML on save and removes custom inline styles. A title-only edit leaves the body and cover untouched.
- Signed-in shoppers can save products from their detail pages. Favorites store product IDs per account in browser storage. Clearing site data removes them. There is no cross-device sync or protection from someone with access to the browser profile.
- Checkout creates an order with payment uncollected. A timed-out confirmation may still have succeeded. Check order history before retrying. The cart waits for writes and refreshed totals, and retries of the same attempt reuse the order key. Inventory adjustments are separate submissions. Check current stock before repeating an unconfirmed adjustment.
- Before a release, verify trusted proxy and rate-limit configuration with the API operator. The API sees the gateway as the caller by default. Keep the fixture local and use synthetic accounts only.

## Admin and customer accounts

Open `/userPanel` or `/fa/userPanel` after signing in. Administrators land on `overview` and can switch to `account`. Customers land on `account`. Previous links to users, allPurchases, products, comments, articles, accountDetails, purchases and favoriteList still work. New routes cover reports, inventory movements, categories, brands, store features and FAQs.

Run the matching API revision with the administration endpoints documented in `docs/frontend-api-mapping.md` in the API repository. Reports use inclusive UTC calendar dates. Order value excludes cancelled orders and does not imply payment. Stock counts are independent of whether sales are enabled.

Admin and account pages share the store navigation drawer on small screens. List filtering uses the catalog toolbar and filter dialog. The admin tables keep the toolbar above the results on desktop as well. Row actions open from the vertical ellipsis. Stock and order details use the eye button.

List filters run on the server. Search terms for users, orders and reviews travel in POST bodies. The tab stores these terms per account in session storage. Only an opaque reference appears in navigation history, and switching sessions clears the saved terms. Opening a shared URL in another session will restore the other filters only.

Categories keep one stable slug for both languages. The original `title` is the primary English label. The optional `titleFa` is used for Persian pages, including catalog metadata and product forms. Sending `null` clears the translation and omitting the field preserves it. Run the matching API migrations before editing translations. The backfill covers only the 16 known slug and title pairs with a missing translation.

The product editor submits changed fields. Inventory adjustments are separate signed changes per variant. After an uncertain response, verify stock and movement history before submitting a fresh adjustment.

## Verification

```sh
npx prettier --check --print-width 110 tests src/features/Articles src/features/UserPanel/Articles
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm test
```

Playwright starts the production build on loopback port `4310` and a disposable REST fixture on `4311`. Leave both ports free. The suite covers bilingual search, price filters, keyboard and touch navigation, session rotation, role checks, checkout recovery, favorites, admin forms and cache invalidation. Use `PLAYWRIGHT_CHANNEL=chrome npm test` with an installed Chrome. Request tracing stays off because authentication flows carry session data.

The fixture verifies browser behavior and request shapes. Validate actual migrations, permissions, stock changes and order replay separately against an isolated, migrated NestJS database before releasing.

## Historical performance comparison

Build both frontends and serve them in production mode against the same seeded NestJS API. Set the Vite `VITE_API_BASE_URL` before building it and allow its preview origin through the backend’s CORS configuration. Use the same search term and visible product title for both URLs.

```sh
npm run benchmark -- \
  'http://127.0.0.1:4302/products?s=studio' \
  'http://127.0.0.1:4303/products?s=studio' \
  'Studio Headphones' 9
```

The benchmark uses a fresh browser context per navigation, warms each server once, alternates request order and reports raw samples and medians. JavaScript bytes count same-origin scripts observed 500 ms after page load. Treat these loopback timings as lab results for this route and dataset.

The archived benchmark predates the current UI. Nine measured runs per build on loopback with Chrome 159, no throttling and the same NestJS revision `075cdfa`. The catalog contained 13 products and the search matched one.

| Median                      | Vite `bcbf5aa` |   Next.js |
| --------------------------- | -------------: | --------: |
| Time to first byte          |         4.2 ms |   36.3 ms |
| First contentful paint      |         232 ms |    144 ms |
| Matching product visible    |       279.2 ms |  236.1 ms |
| Encoded JavaScript observed |      185.2 KiB | 335.3 KiB |

The matching product appeared 43.1 ms sooner in this run. The server-rendered route used more JavaScript and took longer to return its first byte. [Raw samples](benchmarks/catalog-local.json)

A separate Chrome smoke test against an isolated, migrated NestJS/PostgreSQL instance verified registration, in-stock variant selection, checkout, the emptied cart, a pending review and the administrator article editor.

## About the developer

[Amin Abdi](https://aminabdi.vercel.app) · Software Engineer

I built the storefront with Next.js and TanStack Query so shoppers can share a filtered search and keep browsing without reloading the page.

[GitHub](https://github.com/aminabdiii) · [LinkedIn](https://www.linkedin.com/in/amin-abdi-340273349/) · [Telegram](https://t.me/AminAP9) · [Instagram](https://www.instagram.com/aminabdi.work/) · [Email](mailto:aminabdiii2006@gmail.com) · [Contact](https://aminabdi.vercel.app#contact)
