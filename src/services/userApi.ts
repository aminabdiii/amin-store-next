import type { User } from "@/lib/contracts";
import { ApiError, request } from "./apiClient";
import { notifySession } from "./authSession";
export async function logoutApi() {
  try {
    await request("/auth/logout", { method: "POST" });
  } catch (error) {
    await request("/auth/logout", { method: "POST", query: { local: true }, auth: false });
    if (!(error instanceof ApiError) || error.statusCode !== 401) throw error;
  } finally {
    notifySession();
  }
}
export function uploadAvatar({ file }: { file: File }) {
  const body = new FormData();
  body.append("file", file);
  return request("/media/avatar", { method: "POST", body });
}
export function updateUser({ fullName }: { fullName: string }) {
  return request("/users/me", { method: "PATCH", body: { fullName } });
}
export async function updateUserPassword({
  currentPassword,
  password,
}: {
  currentPassword: string;
  password: string;
}) {
  const result = await request("/auth/password", {
    method: "POST",
    body: { currentPassword, password },
  });
  notifySession();
  return result;
}
export function manageUser(id: string, body: Partial<Pick<User, "active" | "role">>) {
  return request(`/admin/users/${id}`, { method: "PATCH", body });
}
export function removeAvatar() {
  return request("/users/me/avatar", { method: "DELETE" });
}
