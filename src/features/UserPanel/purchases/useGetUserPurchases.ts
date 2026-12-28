import { nextPage } from "../../../services/apiClient";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useGetUser } from "../../../hooks/useGetUser";
import { getUserPurchases } from "../../../services/purchasesApi";

const purchasePerPage = 4;

export function useGetUserPurchases() {
  const { user } = useGetUser();
  return useInfiniteQuery({
    queryKey: ["purchases", user?.id],
    enabled: !!user?.id,
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getUserPurchases({ purchasePerPage, pageParam }),
    getNextPageParam: nextPage,
  });
}
