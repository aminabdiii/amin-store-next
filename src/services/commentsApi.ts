import type { Review } from "@/lib/contracts";
import { request, allPages } from "./apiClient";
export function getCommentsByProductIdApi({ productId }: { productId: string }) {
  return allPages<Review>(`/products/${productId}/reviews`, { auth: false });
}
export function insertCommentApi({
  productId,
  content,
  rating,
}: {
  productId: string;
  content: string;
  rating: number;
}) {
  return request("/reviews", {
    method: "POST",
    body: { productId: Number(productId), content, rating: Number(rating) },
  });
}
export function moderateReview(id: number, approved: boolean) {
  return request(`/admin/reviews/${id}`, {
    method: "PATCH",
    body: { approved },
  });
}
export function deleteCommentApi({ id }: { id: number }) {
  return request(`/admin/reviews/${id}`, { method: "DELETE" });
}
