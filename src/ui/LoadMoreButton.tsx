import type { UseInfiniteQueryResult } from "@tanstack/react-query";
import type { Locale } from "@/routing/paths";
import Spinner from "@/ui/Spinner";
import { HiChevronDown } from "react-icons/hi2";
import { useInView } from "react-intersection-observer";
import useInfiniteScroll from "../hooks/useInfiniteScroll";
import QueryError from "./QueryError";

export default function LoadMoreButton({
  query,
  automatic = true,
  locale = "en",
}: {
  query: UseInfiniteQueryResult;
  automatic?: boolean;
  locale?: Locale;
}) {
  const { ref, inView } = useInView({ skip: !automatic });
  const { hasNextPage, fetchNextPage, isFetching, error, isFetchNextPageError, refetch } = query;
  useInfiniteScroll({ fetchNextPage, inView: automatic && inView && hasNextPage && !isFetching && !error });
  if (error)
    return (
      <div className="col-span-full">
        <QueryError onRetry={isFetchNextPageError ? fetchNextPage : refetch} locale={locale} />
      </div>
    );
  if (!hasNextPage) return null;
  return (
    <div ref={ref} className="col-span-full flex w-full justify-center">
      <button onClick={() => fetchNextPage()} className="action secondary" disabled={isFetching}>
        <span>{locale === "fa" ? "نمایش بیشتر" : "Load more"}</span>
        {isFetching ? <Spinner /> : <HiChevronDown />}
      </button>
    </div>
  );
}
