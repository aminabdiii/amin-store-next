import { request } from "./apiClient";
import { notifySession } from "./authSession";
export async function logoutApi() {
  try {
    await request("/auth/logout", { method: "POST" });
  } catch (error) {
    await request("/auth/logout", { method: "POST", query: { local: true }, auth: false });
    if (error.statusCode !== 401) throw error;
  } finally {
    notifySession();
  }
}
export function uploadAvatar({ file }) {
  const body = new FormData();
  body.append("file", file);
  return request("/media/avatar", { method: "POST", body });
}
export function updateUser({ fullName }) {
  return request("/users/me", { method: "PATCH", body: { fullName } });
}
export async function updateUserPassword({ currentPassword, password }) {
  const result = await request("/auth/password", {
    method: "POST",
    body: { currentPassword, password },
  });
  notifySession();
  return result;
}
export function getUsers({ pageParam, signal }) {
  return request("/admin/users", { query: { page: pageParam, limit: 25 }, signal });
}
export function deleteUserApi({ userId }) {
  return request(`/admin/users/${userId}`, {
    method: "PATCH",
    body: { active: false },
  });
}
