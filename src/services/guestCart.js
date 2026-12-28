import { request } from "./apiClient";

export const guestKey = "amin-store.guest-cart.v1";
const empty = {
  cartItems: [],
  total: "0.00",
  currency: "USD",
  requiresResolution: false,
};

function readGuest() {
  try {
    const raw = localStorage.getItem(guestKey);
    if (!raw) return null;
    const { mergeId, items } = JSON.parse(raw);
    if (
      !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(mergeId) ||
      !Array.isArray(items) ||
      !items.length ||
      items.length > 100 ||
      new Set(items.map((item) => item.variantId)).size !== items.length ||
      !items.every(
        ({ variantId, quantity }) =>
          Number.isInteger(variantId) &&
          variantId > 0 &&
          variantId <= 2147483647 &&
          Number.isInteger(quantity) &&
          quantity > 0 &&
          quantity <= 10000,
      )
    )
      return null;
    return {
      mergeId,
      items: items.map(({ variantId, quantity }) => ({ variantId, quantity })),
    };
  } catch {
    return null;
  }
}

export function saveGuest(cart) {
  const items = cart.cartItems.map(({ variantId, quantity }) => ({
    variantId,
    quantity,
  }));
  if (items.length > 100) throw new Error("Cart limit reached");
  if (items.length) localStorage.setItem(guestKey, JSON.stringify({ mergeId: crypto.randomUUID(), items }));
  else localStorage.removeItem(guestKey);
  return cart;
}

export async function loadCart(userId, signal) {
  const guest = readGuest();
  if (!guest) return userId ? request("/cart", { signal }) : empty;
  if (!userId)
    return request("/cart/preview", {
      method: "POST",
      body: { items: guest.items },
      auth: false,
      signal,
    });
  const cart = await request("/cart/merge", {
    method: "POST",
    body: guest,
    signal,
  });
  if (cart.merged && readGuest()?.mergeId === guest.mergeId) localStorage.removeItem(guestKey);
  return cart;
}
