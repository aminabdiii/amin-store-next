import { nextPage } from "../../../services/apiClient";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getAllComments } from "../../../services/commentsApi";

const COMMENTS_PER_PAGE = 8;

export function useAllComments() {
  return useInfiniteQuery({
    queryKey: ["comments"],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getAllComments({ pageParam, COMMENTS_PER_PAGE }),
    getNextPageParam: nextPage,
  });
}
