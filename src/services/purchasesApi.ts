import type { Order, Page } from "@/lib/contracts";
import { request } from "./apiClient";
export function getUserPurchases({
  purchasePerPage,
  pageParam,
}: {
  purchasePerPage: number;
  pageParam: number;
}) {
  return request<Page<Order>>("/orders", {
    query: { page: pageParam, limit: purchasePerPage },
  });
}
export function insertUserPurchases({ idempotencyKey }: { idempotencyKey: string; userId: string }) {
  return request("/orders", {
    method: "POST",
    body: {},
    headers: { "Idempotency-Key": idempotencyKey },
  });
}
export function updateOrderStatus({ id, status }: { id: number; status: Order["status"] }) {
  return request(`/admin/orders/${id}/status`, {
    method: "PATCH",
    body: { status },
  });
}
