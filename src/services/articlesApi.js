import { request, detail } from "./apiClient";
export function getArticles({ pageParam, signal }) {
  return request("/articles", { auth: false, query: { page: pageParam, limit: 8 }, signal });
}
export function getDetailsArticle({ id }) {
  return detail(`/articles/${id}`);
}
export function insertNewArticleApi(values) {
  return request("/admin/articles", { method: "POST", body: values });
}
export function updateArticleApi({ id, ...values }) {
  return request(`/admin/articles/${id}`, { method: "PATCH", body: values });
}
