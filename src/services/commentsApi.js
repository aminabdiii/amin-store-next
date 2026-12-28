import { request, allPages } from "./apiClient";
export function getCommentsByProductIdApi({ productId }) {
  return allPages(`/products/${productId}/reviews`, { auth: false });
}
export function insertCommentApi({ productId, content, rating }) {
  return request("/reviews", {
    method: "POST",
    body: { productId: Number(productId), content, rating: Number(rating) },
  });
}
export function moderateReview(id, approved) {
  return request(`/admin/reviews/${id}`, {
    method: "PATCH",
    body: { approved },
  });
}
export function deleteCommentApi({ id }) {
  return request(`/admin/reviews/${id}`, { method: "DELETE" });
}
