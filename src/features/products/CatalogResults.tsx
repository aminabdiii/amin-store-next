"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";
import type { catalogQuery } from "@/lib/catalog-query";
import type { Page, Product } from "@/lib/contracts";
import { nextPage, request } from "@/services/apiClient";
import useInfiniteScroll from "@/hooks/useInfiniteScroll";
import QueryError from "@/ui/QueryError";
import Link from "next/link";
import { HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { catalogPath, type Locale } from "@/routing/paths";
import { catalogCopy } from "./catalog-copy";
import ProductCard from "./Product";
import styles from "./catalog.module.css";

export default function CatalogResults({
  filters,
  firstPage,
  locale,
}: {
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

  useInfiniteScroll({
    fetchNextPage: result.fetchNextPage,
    inView: inView && hasNextPage && !result.isFetchingNextPage,
  });

  return (
    <>
      {products.length > 0 ? (
        <>
          <p aria-live="polite" className={styles.resultCount}>
            {copy.count(total)}
          </p>
          <ul className={styles.resultsGrid}>
            {products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} locale={locale} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        !result.error && (
          <div className="empty-state w-full">
            <HiOutlineMagnifyingGlass aria-hidden />
            <h2 className="font-semibold">{copy.empty}</h2>
            <p>{copy.emptyHint}</p>
            <Link href={catalogPath(locale)} className="action">
              {copy.browse}
            </Link>
          </div>
        )
      )}
      {result.error && (
        <QueryError
          locale={locale}
          onRetry={result.isFetchNextPageError ? result.fetchNextPage : result.refetch}
        />
      )}
      {hasNextPage && (
        <div ref={ref} className="mt-6 w-full text-center">
          <button
            type="button"
            onClick={() => result.fetchNextPage()}
            disabled={result.isFetchingNextPage}
            className="action secondary"
          >
            {result.isFetchingNextPage ? copy.loading : copy.loadMore}
          </button>
        </div>
      )}
    </>
  );
}
