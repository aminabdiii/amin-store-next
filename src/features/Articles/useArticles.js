import { useInfiniteQuery } from "@tanstack/react-query";
import { getArticles } from "../../services/articlesApi";
import { nextPage } from "../../services/apiClient";

export function useArticles() {
  return useInfiniteQuery({
    queryKey: ["articles"],
    initialPageParam: 1,
    queryFn: getArticles,
    getNextPageParam: nextPage,
  });
}
