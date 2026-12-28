"use client";
import type { Category, Page } from "@/lib/contracts";
import type { Resource } from "@/services/adminApi";
import type { FilterConfig } from "./listFilters";
import { useId, useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { HiXMark } from "react-icons/hi2";
import { catalogCopy, catalogPriceInput } from "../products/catalog-copy";
import { ListToolbar, FilterDrawer, FilterButton } from "@/ui/ListControls";
import controls from "@/ui/listControls.module.css";
import { adminPage, privateSearch } from "@/services/adminApi";
import { useGetUser } from "@/hooks/useGetUser";
import PageLoader from "@/ui/PageLoader";
import QueryError from "@/ui/QueryError";
import { catalogPriceRange } from "@/lib/catalog-query";
import { usePanel } from "./usePanel";
import { listFilters } from "./listFilters";

type Values = Record<string, string>;
type ListProps<T> = {
  resource: Resource;
  categories?: Category[];
  action?: React.ReactNode;
  children: (rows: T[]) => React.ReactNode;
};

export function changeParams(values: Record<string, string | number | null>, replace = false) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value) params.set(key, String(value));
  window.history[replace ? "replaceState" : "pushState"](
    null,
    "",
    location.pathname + (params.size ? "?" + params : ""),
  );
}

export function Filters({
  config,
  values,
  apply,
  title,
}: {
  config: FilterConfig;
  values: Values;
  apply: (values: Values) => void;
  title?: string;
}) {
  const { t, locale, number, money } = usePanel();
  const copy = catalogCopy[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const formId = useId();
  const term = values.search || "";
  const [searchState, setSearchState] = useState({ term, draft: term });
  const { draft } = searchState;
  function setDraft(draft: string) {
    setSearchState({ term, draft });
  }
  if (searchState.term !== term) setDraft(term);
  const [error, setError] = useState(false);
  const { fields, sort, search } = config;
  const active = fields.filter(([key]) => values[key]);
  const badge = active.length > 0 && (
    <span className={controls.badge} aria-hidden>
      {number(active.length)}
    </span>
  );
  function clear() {
    dialog.current?.close();
    apply({ search: values.search, sort: values.sort });
  }
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Values = { sort: values.sort, search: draft.trim() };
    for (const [key, , type] of fields) {
      const value = data.get(key)?.toString().trim();
      if (value) next[key] = type === "money" ? catalogPriceInput(value) : value;
    }
    if (
      (next.from && next.to && next.from > next.to) ||
      !catalogPriceRange(next.minPrice || next.minTotal, next.maxPrice || next.maxTotal)
    ) {
      setError(true);
      return;
    }
    dialog.current?.close();
    apply(next);
  }
  return (
    <div className={title ? "" : "list-controls"}>
      {title ? (
        <div className="page-heading">
          <h1>{title}</h1>
          <FilterButton copy={copy} badge={badge} dialog={dialog} />
        </div>
      ) : (
        <ListToolbar
          dialog={dialog}
          copy={copy}
          badge={badge}
          onSearch={() => apply({ ...values, search: draft.trim() })}
          onClear={
            draft || values.search
              ? () => {
                  setDraft("");
                  if (values.search) apply({ ...values, search: "" });
                  searchInput.current?.focus();
                }
              : undefined
          }
          sorts={sort ?? {}}
          sort={values.sort || "newest"}
          onSort={(sort) => apply({ ...values, search: draft.trim(), sort })}
        >
          <input
            ref={searchInput}
            type="search"
            dir="auto"
            aria-label={copy.search}
            placeholder={search}
            name="search"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={200}
            autoComplete="off"
          />
        </ListToolbar>
      )}
      {active.length > 0 && (
        <div role="group" aria-label={copy.activeFilters} className={controls.applied + " active-filters"}>
          {active.map(([key, label, type]) => {
            const value = values[key];
            const text =
              typeof type === "object" && Object.hasOwn(type, value)
                ? type[value]
                : type === "money" && catalogPriceRange(value, null)
                  ? money(value)
                  : value;
            return (
              <button
                key={key}
                type="button"
                className={controls.chip}
                aria-label={copy.removeFilter(label + " · " + text)}
                onClick={() => apply({ ...values, [key]: "" })}
              >
                {label} · <bdi>{text}</bdi>
                <HiXMark size={16} aria-hidden />
              </button>
            );
          })}
          <button type="button" className={controls.reset} onClick={clear}>
            {copy.clearFilters}
          </button>
        </div>
      )}
      <FilterDrawer
        dialog={dialog}
        copy={copy}
        badge={badge}
        formId={formId}
        onClear={clear}
        onClose={() => {
          dialog.current?.querySelector("form")?.reset();
          setError(false);
        }}
      >
        <form
          key={JSON.stringify(values)}
          id={formId}
          onSubmit={submit}
          onChange={() => setError(false)}
          className="fields filter-fields"
        >
          {fields.map(([name, label, type]) => (
            <label key={name}>
              {label}
              {typeof type === "object" ? (
                <select name={name} defaultValue={values[name] || ""}>
                  <option value="">{t.all}</option>
                  {Object.entries(type).map(([v, name]) => (
                    <option key={v} value={v}>
                      {name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  name={name}
                  type={type === "money" ? "text" : type}
                  inputMode={type === "money" ? "decimal" : undefined}
                  min={type === "number" ? 1 : undefined}
                  max={type === "number" ? 2147483647 : undefined}
                  defaultValue={values[name]}
                />
              )}
            </label>
          ))}
          {error && (
            <p className="col-span-full" role="alert">
              {t.invalidRange}
            </p>
          )}
        </form>
      </FilterDrawer>
    </div>
  );
}

export default function AdminList<T>({ resource, categories = [], action, children }: ListProps<T>) {
  const { t, page, number, locale } = usePanel();
  const { user } = useGetUser();
  const params = useSearchParams();
  const config = listFilters(resource, t, categories, locale);
  const values: Values = {};
  const storage = "panel-search." + user?.id + "." + resource + ".";
  const privateTerm = privateSearch(resource);
  for (const [name] of config.fields) if (params.get(name)) values[name] = params.get(name) ?? "";
  const sort = params.get("sort");
  if (sort && sort !== "newest" && config.sort && Object.hasOwn(config.sort, sort)) values.sort = sort;
  if (privateTerm) {
    try {
      if (params.get("q")) values.search = sessionStorage.getItem(storage + params.get("q")) || "";
    } catch {}
  } else if (params.get("search")) values.search = params.get("search") ?? "";
  const current = /^[1-9]\d{0,4}$/.test(params.get("page") ?? "") ? Number(params.get("page")) : 1;
  const [storageError, setStorageError] = useState(false);
  function apply(next: Values) {
    const criteria = { ...next };
    if (criteria.sort === "newest") delete criteria.sort;
    if (privateTerm && criteria.search) {
      try {
        const id = (values.search === criteria.search && params.get("q")) || crypto.randomUUID();
        sessionStorage.setItem(storage + id, criteria.search);
        criteria.q = id;
        delete criteria.search;
      } catch {
        setStorageError(true);
        return;
      }
    }
    setStorageError(false);
    changeParams(criteria);
  }
  const filters = { sort: "newest", ...values, ...(resource === "users" ? { excludeSelf: "true" } : {}) };
  const navigate = (n: number, replace?: boolean) =>
    changeParams({ ...Object.fromEntries(params), page: n > 1 ? n : null }, replace);
  return (
    <>
      <div className="page-heading">
        <h1>{t[page as keyof typeof t]}</h1>
        {action}
      </div>
      <div className="surface">
        <Filters config={config} values={values} apply={apply} />
        {storageError && <p role="alert">{t.storageError}</p>}
        <Results
          key={JSON.stringify(filters)}
          {...{ resource, filters, current, navigate, number, userId: user?.id }}
        >
          {children}
        </Results>
      </div>
    </>
  );
}

function Results<T>({
  resource,
  filters,
  current,
  navigate,
  number,
  userId,
  children,
}: ListProps<T> & {
  filters: Values;
  current: number;
  navigate: (n: number, replace?: boolean) => void;
  number: (n: number) => string;
  userId?: string;
}) {
  const { t, locale } = usePanel();
  const client = useQueryClient();
  const key = ["admin", resource, userId, filters];
  const counter = useRef<HTMLDivElement>(null);
  const [previous, setPrevious] = useState<number>();
  const query = useQuery({
    queryKey: [...key, current],
    queryFn: ({ signal }) => adminPage<T>(resource, { ...filters, page: current, limit: 12 }, signal),
  });
  const result = query.data ?? (previous ? client.getQueryData<Page<T>>([...key, previous]) : null);
  const pages = Math.max(1, query.data?.meta.totalPages ?? current);
  useEffect(() => {
    if (current > pages) navigate(pages, true);
  }, [current, pages, navigate]);
  const rows = result?.data ?? [];
  function go(n: number) {
    counter.current?.focus();
    counter.current?.scrollIntoView({ block: "start" });
    setPrevious(current);
    navigate(n);
  }
  return (
    <>
      {query.isError && <QueryError locale={locale} onRetry={query.refetch} />}
      {query.isLoading && !result && <PageLoader locale={locale} />}
      {result && (
        <>
          <div className="list-count scroll-mt-4" role="status" tabIndex={-1} ref={counter}>
            {query.isLoading ? t.loading : number(result.meta.total) + " " + t.results}
            <span>
              {t.page} {number(result.meta.page)} / {number(Math.max(1, result.meta.totalPages))}
            </span>
          </div>
          <div aria-busy={query.isFetching} inert={!query.data}>
            {rows.length ? children(rows) : <p className="p-10 text-center">{t.noResults}</p>}
          </div>
          {result.meta.totalPages > 1 && (
            <div className="pager">
              <button
                className="btn"
                disabled={query.isFetching || current === 1}
                onClick={() => go(current - 1)}
              >
                {t.previous}
              </button>
              <button
                className="btn"
                disabled={query.isFetching || current >= result.meta.totalPages}
                onClick={() => go(current + 1)}
              >
                {t.next}
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
