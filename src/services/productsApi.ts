import type { Product } from "@/lib/contracts";
import { request, detail } from "./apiClient";

export type ProductInput = Partial<
  Pick<
    Product,
    "title" | "price" | "description" | "discount" | "shippingLeadDays" | "saleEnabled" | "isPreSale"
  > & { categoryId: number; imageIds: string[]; options: { name: string; values: string[] }[] }
>;
export function getDetailProduct({ id }: { id: number }) {
  return detail<Product>(`/products/${id}`);
}
export function updateProductView({ id }: { id: string }) {
  return request(`/products/${id}/views`, { method: "POST", auth: false });
}
export function insertNewProductApi(values: ProductInput) {
  return request<Product>("/admin/products", { method: "POST", body: values });
}
export function updateProductApi({ id, ...values }: ProductInput & { id: number }) {
  return request<Product>(`/admin/products/${id}`, { method: "PATCH", body: values });
}
export function updateInventoryApi({
  variantId,
  delta,
  reason,
}: {
  variantId: number;
  delta: number;
  reason: string;
}) {
  return request(`/admin/variants/${variantId}/inventory`, {
    method: "POST",
    body: { delta, reason },
  });
}
