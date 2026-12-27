import { useQuery } from "@tanstack/react-query";
import type { User } from "@/lib/contracts";
import { ApiError, request } from "@/services/apiClient";

export function useGetUser() {
  const { data: user, isLoading, error, refetch } = useQuery({
    queryKey: ["user"],
    staleTime: 30_000,
    queryFn: async ({ signal }) => {
      try {
        return await request<User>("/users/me", { signal });
      } catch (error) {
        if (error instanceof ApiError && error.statusCode === 401) return null;
        throw error;
      }
    },
  });
  return { user, isLoading, error, refetch };
}
