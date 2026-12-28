---
name: store-checkout
description: Trace and change cart synchronization, variant quantities, checkout retries and order submission in this storefront. Excludes admin inventory edits.
---

Start in `src/features/cart/Cart.jsx`. Trace pending writes and the refreshed
cart through `useGetUserCartItems.js` before changing button state. Distinguish
an unknown cart from a successful empty response. Check both loading and error paths.

For retries, follow `src/utils/checkout.js` through `useInsertUserPurchases.js`
to `src/services/purchasesApi.js`. Compare the outgoing Idempotency-Key across
a lost reply and retry. The same user and sorted variant/quantity pairs identify
a pending attempt. A quantity change starts a different attempt. Preserve the
in-memory path when session storage is unavailable. Check cleanup on success
or confirmed empty cart and query invalidation for cart, purchases and products.

After a fresh build, select the relevant Playwright cases with
`npm test -- --grep "lost reply|cart is unknown|sellable variant"`.
Use synthetic fixture orders. Actual order replay requires an isolated backend.
