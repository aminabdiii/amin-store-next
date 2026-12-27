"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";
import type { catalogQuery } from "@/lib/catalog-query";
import type { Page, Product } from "@/lib/contracts";
import { nextPage, request } from "@/services/apiClient";
import useInfiniteScroll from "@/hooks/useInfiniteScroll";
import QueryError from "@/ui/QueryError";
import type { Locale } from "@/routing/paths";
import { catalogCopy } from "./catalog-copy";
import ProductCard from "./Product";
import styles from "./catalog.module.css";

export default function CatalogResults({ filters, firstPage, locale }: {
  filters: ReturnType<typeof catalogQuery>;
  firstPage: Page<Product>;
  locale: Locale;
}) {
  const copy = catalogCopy[locale];
  const result = useInfiniteQuery({
    queryKey: ["products", filters],
    initialPageParam: 1,
    initialData: { pages: [firstPage], pageParams: [1] },
    queryFn: ({ pageParam, signal }) =>
      request<Page<Product>>("/products", { auth: false, query: { ...filters, page: pageParam }, signal }),
    getNextPageParam: nextPage,
    staleTime: 30_000,
  });
  const { ref, inView } = useInView();
  const products = result.data.pages.flatMap((page) => page.data);
  const total = result.data.pages[0].meta.total;
  const hasNextPage = result.hasNextPage && !result.isFetchNextPageError;

  useInfiniteScroll({ fetchNextPage: result.fetchNextPage, inView: inView && hasNextPage && !result.isFetchingNextPage });

  return (
    <>
      {products.length > 0 ? (
        <>
          <p className="mb-3 text-sm text-[var(--catalog-muted)]">{copy.count(total)}</p>
          <ul className={styles.resultsGrid}>
            {products.map((product) => (
              <li key={product.id}><ProductCard product={product} locale={locale} /></li>
            ))}
          </ul>
        </>
      ) : !result.error && (
        <div className="rounded-xl border border-[var(--catalog-border)] p-8 text-center">
          <h2 className="font-semibold">{copy.empty}</h2>
          <p className="mt-1 text-sm text-[var(--catalog-muted)]">{copy.emptyHint}</p>
        </div>
      )}
      {result.error && <QueryError locale={locale} onRetry={result.isFetchNextPageError ? result.fetchNextPage : result.refetch} />}
      {hasNextPage && (
        <div ref={ref} className="mt-6 text-center">
          <button type="button" onClick={() => result.fetchNextPage()} disabled={result.isFetchingNextPage}
            className="rounded-lg border border-[var(--catalog-border)] px-4 py-2 text-sm font-semibold">
            {result.isFetchingNextPage ? copy.loading : copy.loadMore}
          </button>
        </div>
      )}
    </>
  );
}
