import { request, detail } from "./apiClient";
export function getDetailProduct({ id }) {
  return detail(`/products/${id}`);
}
export function updateProductView({ id }) {
  return request(`/products/${id}/views`, { method: "POST", auth: false });
}
export function insertNewProductApi(values) {
  return request("/admin/products", { method: "POST", body: values });
}
export function updateProductApi({ id, ...values }) {
  return request(`/admin/products/${id}`, { method: "PATCH", body: values });
}
export function updateInventoryApi({ variantId, delta, reason }) {
  return request(`/admin/variants/${variantId}/inventory`, {
    method: "POST",
    body: { delta, reason },
  });
}
