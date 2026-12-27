import { useInfiniteQuery } from "@tanstack/react-query";
import { nextPage } from "../../services/apiClient";
import { getUsers } from "../../services/userApi";

export function useAllUser() {
  return useInfiniteQuery({
    queryKey: ["allUser"],
    queryFn: getUsers,
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });
}
