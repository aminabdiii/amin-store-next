---
name: store-catalog
description: Change or debug storefront URL filters, bilingual catalog navigation, pagination, price ranges and stale search results. Excludes admin product editing.
---

Reproduce with a shareable URL and record the expected search, sort, category
and filters. Compare a direct load with client navigation to the same URL.

Trace `src/lib/catalog-query.ts` and `src/features/products/CatalogPage.tsx`
for server parsing. Follow `CatalogControls.tsx` into `src/routing/useCatalogSearch.ts`
for pending edits, debounce and history. Check `CatalogResults.tsx` for query
identity and pagination. Keep the latest input when earlier responses arrive late.
For language changes follow `src/routing/paths.ts` and verify Back navigation.

After a fresh build select relevant cases with
`npm test -- --grep "catalog language|earlier catalog response|payable price range|URL filters"`.
For visible changes check mobile keyboard use and Persian RTL as applicable.
