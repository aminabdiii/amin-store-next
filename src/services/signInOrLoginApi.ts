import type { User } from "@/lib/contracts";
import { request } from "./apiClient";
import { notifySession } from "./authSession";

export type Login = { email: string; password: string };
export type Registration = Login & { fullName: string; userName: string };
async function authenticate(path: string, body: object) {
  const data = await request<{ user: User }>(path, { method: "POST", body, auth: false });
  notifySession();
  return data;
}
export function signInUser({ fullName, userName, email, password }: Registration) {
  return authenticate("/auth/register", {
    fullName,
    username: userName,
    email,
    password,
  });
}
export function loginUserApi({ email, password }: Login) {
  return authenticate("/auth/login", { email, password });
}
