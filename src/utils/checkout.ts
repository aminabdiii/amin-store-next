import type { CartItem } from "@/lib/contracts";
const pending = new Map<string, { signature: string; id: string }>();
export function checkoutKey(userId: string, items: CartItem[]) {
  const key = `amin-store.checkout.${userId}`;
  const signature = JSON.stringify(
    items.map((item) => [item.variantId, item.quantity]).sort((a, b) => a[0] - b[0]),
  );
  let saved = pending.get(key);
  if (!saved) {
    try {
      saved = JSON.parse(sessionStorage.getItem(key) ?? "null");
    } catch {
      // Storage can be blocked or contain an incomplete attempt.
    }
  }
  if (
    saved?.signature === signature &&
    typeof saved.id === "string" &&
    /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(saved.id)
  )
    return saved.id;
  const id = crypto.randomUUID();
  pending.set(key, { id, signature });
  try {
    sessionStorage.setItem(key, JSON.stringify({ id, signature }));
  } catch {
    /* Keep retries stable in memory when storage is unavailable. */
  }
  return id;
}
export function finishCheckout(userId: string) {
  const key = `amin-store.checkout.${userId}`;
  pending.delete(key);
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* The in-memory attempt is already cleared. */
  }
}
