import { request, detail } from "./apiClient";
function filters({
  category,
  sort = "rate",
  presale,
  availableProducts,
  discountProducts,
  search,
  pageParam = 1,
} = {}) {
  return {
    category,
    sort,
    preSale: presale,
    available: availableProducts,
    discounted: discountProducts,
    search,
    page: pageParam,
    limit: 9,
  };
}
export function getDetailProduct({ id }) {
  return detail(`/products/${id}`);
}
export function getAdminProducts(values) {
  return request("/admin/products", { query: filters(values) });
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
