import { request } from "./apiClient";
export function getUserPurchases({ purchasePerPage, pageParam }) {
  return request("/orders", {
    query: { page: pageParam, limit: purchasePerPage },
  });
}
export function insertUserPurchases({ idempotencyKey }) {
  return request("/orders", {
    method: "POST",
    body: {},
    headers: { "Idempotency-Key": idempotencyKey },
  });
}
export function updateOrderStatus({ id, status }) {
  return request(`/admin/orders/${id}/status`, {
    method: "PATCH",
    body: { status },
  });
}
