import type { Cart } from "@/lib/contracts";
import { request } from "./apiClient";
export function addItemToCartApi({ variantId, quantity = 1 }: { variantId: number; quantity?: number }) {
  return request<Cart>("/cart/items", {
    method: "POST",
    body: { variantId, quantity },
  });
}
export function removeItemToCartApi({ variantId }: { variantId: number }) {
  return request<Cart>(`/cart/items/${variantId}`, { method: "DELETE" });
}
export function updateProductCountFromCart({ variantId, quantity }: { variantId: number; quantity: number }) {
  return request<Cart>(`/cart/items/${variantId}`, {
    method: "PATCH",
    body: { quantity },
  });
}
export function clearUserCart() {
  return request<Cart>("/cart", { method: "DELETE" });
}
