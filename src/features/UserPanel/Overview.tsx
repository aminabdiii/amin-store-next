"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FiUsers, FiPackage, FiMessageSquare, FiAlertCircle } from "react-icons/fi";
import { getOverview } from "@/services/adminApi";
import { panelPath } from "@/routing/paths";
import QueryError from "@/ui/QueryError";
import PageLoader from "@/ui/PageLoader";
import { usePanel } from "./usePanel";
import { listFilters } from "./listFilters";
import { changeParams, Filters } from "./AdminList";

export default function Overview() {
  const { t, page, locale, number, money } = usePanel();
  const search = useSearchParams();
  const reports = page === "reports";
  const range: Record<string, string> = reports
    ? { from: search.get("from") || "", to: search.get("to") || "" }
    : {};
  const invalidRange = !!(range.from && range.to && range.from > range.to);
  const { data, isLoading, error, refetch } = useQuery({
    enabled: !invalidRange,
    queryKey: ["admin", "overview", range],
    queryFn: ({ signal }) => getOverview(range, signal),
  });
  const stats = data
    ? ([
        [t.customers, data.activeCustomers, FiUsers, "users", "?active=true&role=CUSTOMER"],
        [t.products, data.products, FiPackage, "products", "?archived=false"],
        [t.outOfStock, data.outOfStock, FiAlertCircle, "products", "?archived=false&inStock=false"],
        [t.pendingReviews, data.pendingReviews, FiMessageSquare, "comments", "?approved=false"],
      ] as const)
    : [];
  return (
    <div className="space-y-5">
      {reports ? (
        <>
          <Filters config={listFilters("reports", t)} title={t.reports} values={range} apply={changeParams} />
          {invalidRange && <p role="alert">{t.invalidRange}</p>}
        </>
      ) : (
        <div className="page-heading">
          <h1>{t[page as keyof typeof t]}</h1>
          <Link className="btn" href={panelPath("reports", locale)}>
            {t.reports}
          </Link>
        </div>
      )}
      {invalidRange ? null : error ? (
        <QueryError onRetry={refetch} locale={locale} />
      ) : isLoading || !data ? (
        <PageLoader locale={locale} />
      ) : (
        <>
          {!reports && (
            <div className="stats-grid" aria-label={t.now}>
              {stats.map(([label, value, Icon, target, filter]) => (
                <Link className="surface stat" key={label} href={panelPath(target, locale) + filter}>
                  <Icon />
                  <strong>{number(value)}</strong>
                  {label}
                </Link>
              ))}
            </div>
          )}
          <div className="grid items-start gap-5 md:grid-cols-2">
            <section className="surface space-y-4 p-5">
              <h2>{t.byStatus}</h2>
              {Object.entries(data.orders).map(([status, count]) => (
                <Link
                  key={status}
                  className="inline-link flex justify-between border-t pt-3"
                  href={panelPath("allPurchases", locale) + "?" + new URLSearchParams({ status, ...range })}
                >
                  {t[status as keyof typeof data.orders]}
                  <strong>{number(count)}</strong>
                </Link>
              ))}
            </section>
            <div className="space-y-5">
              <section className="surface stat">
                <h2>{t.orderValue}</h2>
                <strong>{money(data.orderValue)}</strong>
                <p className="muted">{t.orderValueHint}</p>
              </section>
              <section className="surface space-y-4 p-5">
                <h2>{t.topProducts}</h2>
                <p className="muted">{t.quantities}</p>
                {data.topProducts.length
                  ? data.topProducts.map((item) => (
                      <Link
                        key={item.productId}
                        href={panelPath("products", locale) + "?search=" + item.productId}
                        className="inline-link flex justify-between gap-4 border-t pt-3"
                      >
                        <bdi>{item.title}</bdi>
                        <strong>{number(item.quantity)}</strong>
                      </Link>
                    ))
                  : t.noResults}
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
