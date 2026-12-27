"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import type { catalogQuery } from "@/lib/catalog-query";
import type { Page, Product } from "@/lib/contracts";
import { nextPage, request } from "@/services/apiClient";
import QueryError from "@/ui/QueryError";
import ProductsBySortAndFiltering from "../productsByCategory/ProductsBySortAndFiltering";

export default function CatalogResults({ filters, firstPage }: {
  filters: ReturnType<typeof catalogQuery>;
  firstPage: Page<Product>;
}) {
  const result = useInfiniteQuery({
    queryKey: ["products", filters],
    initialPageParam: 1,
    initialData: { pages: [firstPage], pageParams: [1] },
    queryFn: ({ pageParam, signal }) =>
      request<Page<Product>>("/products", { auth: false, query: { ...filters, page: pageParam }, signal }),
    getNextPageParam: nextPage,
    staleTime: 30_000,
  });

  return (
    <>
      {result.error && <QueryError onRetry={result.isFetchNextPageError ? result.fetchNextPage : result.refetch} />}
      <ProductsBySortAndFiltering
        pages={result.data.pages.map((page) => page.data)}
        fetchNextPage={result.fetchNextPage}
        hasNextPage={result.hasNextPage && !result.isFetchNextPageError}
        isFetchingNextPage={result.isFetchingNextPage}
      />
    </>
  );
}
