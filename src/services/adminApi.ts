import { request } from "./apiClient";
import type { Page, Product } from "@/lib/contracts";

export type Content = "categories" | "brands" | "features" | "faqs" | "articles";
export type Resource = Content | "orders" | "users" | "reviews" | "inventory" | "products";
export const privateSearch = (resource: Resource) => ["users", "reviews", "orders"].includes(resource);

export function adminPage<T>(
  resource: Resource,
  query: Record<string, string | number>,
  signal: AbortSignal,
) {
  const path = "/admin/" + resource;
  return privateSearch(resource) && query.search
    ? request<Page<T>>(path + "/search", { method: "POST", body: query, signal })
    : request<Page<T>>(path, { query, signal });
}
export function saveContent(resource: Content, id: number | undefined, body: object) {
  return request("/admin/" + resource + (id ? "/" + id : ""), { method: id ? "PATCH" : "POST", body });
}
export function removeContent(resource: Content, id: number) {
  return request(`/admin/${resource}/${id}`, { method: "DELETE" });
}
export function setArchived(id: number, archived: boolean) {
  return archived
    ? request(`/admin/products/${id}`, { method: "DELETE" })
    : request<Product>(`/admin/products/${id}/restore`, { method: "POST" });
}
export function adminProduct(id: number, signal: AbortSignal) {
  return request<Product>(`/admin/products/${id}`, { signal });
}
interface Overview {
  activeCustomers: number;
  products: number;
  outOfStock: number;
  pendingReviews: number;
  orders: Record<"PLACED" | "PROCESSING" | "SHIPPED" | "CANCELLED" | "DELIVERED", number>;
  orderValue: string;
  currency: "USD";
  topProducts: { productId: number | null; title: string; quantity: number }[];
}
export function getOverview(query: { from?: string; to?: string }, signal: AbortSignal) {
  return request<Overview>("/admin/overview", { query, signal });
}
