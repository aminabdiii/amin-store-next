import { nextPage } from "../../../services/apiClient";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getAllPurchases } from "../../../services/purchasesApi";

const numPurchasePerPage = 4;

export function useAllPurchases() {
  return useInfiniteQuery({
    queryKey: ["allPurchases"],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getAllPurchases({ pageParam, numPurchasePerPage }),
    getNextPageParam: nextPage,
  });
}
