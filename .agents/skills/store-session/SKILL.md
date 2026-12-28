---
name: store-session
description: Diagnose storefront session refresh, multi-tab logout, private cache leaks, gateway endpoint access and authenticated request failures. Use for behavior changes beyond login form layout.
---

Trace one failing operation by method, path and status. For gateway rejection,
compare `src/lib/store-endpoints.ts` with `src/app/api/store/[...path]/route.ts`.
For INVALID_ORIGIN compare the browser origin with SITE_URL including port.
Keep role enforcement in the backend even when the UI hides a control.

For concurrent requests follow `withSessionLock` and `refresh` in
`src/services/apiClient.ts`, then session generation in `src/services/authSession.ts`
and cache cleanup in `src/services/authCache.js`. Check two tabs and an account
change when touching refresh or logout. Keep traces off and exclude headers,
cookies, tokens and request bodies from diagnostics.

After a fresh build run `npm test -- --grep "rotation across browser tabs|private responses|guards Persian cart"`.
Check denied and allowed operations when changing access rules.
