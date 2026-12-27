import { useGetUser } from "./useGetUser";

export function useGetUserRole() {
  const { user, ...query } = useGetUser();
  return { ...query, userRole: user ? { role: user.role } : null };
}
