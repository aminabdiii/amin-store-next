"use client";

import { useRef, useState, type ReactNode } from "react";
import { HiFunnel, HiMagnifyingGlass, HiXMark } from "react-icons/hi2";
import { catalogPriceRange, catalogSort, priceParams } from "@/lib/catalog-query";
import type { Locale } from "@/routing/paths";
import { useCatalogSearch } from "@/routing/useCatalogSearch";
import { catalogCopy, catalogMoney, catalogPriceInput, type CatalogCopy } from "./catalog-copy";
import styles from "./catalog.module.css";

const filters = ["available-products", "discount-products", "presale"] as const;

type UpdateParams = ReturnType<typeof useCatalogSearch>["updateParams"];
type PriceRange = ReturnType<typeof catalogPriceRange>;

function clearPrice(params: URLSearchParams) {
  params.delete(priceParams.min);
  params.delete(priceParams.max);
}

function PriceFilter({ applied, updateParams, locale }: { applied: PriceRange; updateParams: UpdateParams; locale: Locale }) {
  const copy = catalogCopy[locale];
  const min = applied?.minPrice ?? "";
  const max = applied?.maxPrice ?? "";
  const appliedKey = `${min}:${max}`;
  const [draft, setDraft] = useState({ appliedKey, min, max });
  const [invalid, setInvalid] = useState(false);

  if (draft.appliedKey !== appliedKey) {
    setDraft({ appliedKey, min, max });
    setInvalid(false);
  }

  return (
    <form className="mt-4 border-t border-[var(--catalog-border)] pt-4"
      onSubmit={(event) => {
        event.preventDefault();
        const priceInput = (value: string) => locale === "fa" ? catalogPriceInput(value) : value.trim();
        const range = catalogPriceRange(priceInput(draft.min), priceInput(draft.max));
        setInvalid(range === null);
        if (!range) return;
        updateParams((next) => {
          if (range.minPrice) next.set(priceParams.min, range.minPrice);
          else next.delete(priceParams.min);
          if (range.maxPrice) next.set(priceParams.max, range.maxPrice);
          else next.delete(priceParams.max);
        });
      }}>
      <fieldset className="space-y-3">
        <legend className="mb-1 font-semibold">{copy.priceRange}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["min", "max"] as const).map((bound) => (
            <label key={bound} className="grid min-w-0 gap-1 text-sm">
              {bound === "min" ? copy.minPrice : copy.maxPrice}
              <input type="text" dir="ltr" inputMode="decimal" value={draft[bound]} aria-invalid={invalid}
                className={`${styles.control} w-full min-w-0`}
                onChange={(event) => {
                  setDraft({ ...draft, [bound]: event.currentTarget.value });
                  setInvalid(false);
                }}
              />
            </label>
          ))}
        </div>
        {invalid && (
          <p role="alert" className="text-sm">
            {copy.invalidPrice}
          </p>
        )}
        <button type="submit" className={styles.control}>{copy.applyPrice}</button>
      </fieldset>
    </form>
  );
}

function FilterOptions({ params, updateParams, copy }: { params: URLSearchParams; updateParams: UpdateParams; copy: CatalogCopy }) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 font-semibold">{copy.filterProducts}</legend>
      {filters.map((param) => (
        <label key={param} className="flex min-h-8 items-center gap-3 text-sm">
          <input type="checkbox" checked={params.get(param) === "true"}
            className="size-4 shrink-0 accent-[var(--catalog-accent)]"
            onChange={(event) => {
              const checked = event.currentTarget.checked;
              updateParams((next) => {
                if (checked) next.set(param, "true");
                else next.delete(param);
              });
            }}
          />
          {copy.filterLabels[param][0]}
        </label>
      ))}
    </fieldset>
  );
}

function CatalogSkeleton({ label }: { label: string }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="mb-3 h-5 w-24 rounded bg-[var(--catalog-border)]" />
        <div className={styles.resultsGrid}>
          {[1, 2, 3].map((card) => (
            <div key={card} className="rounded-md border border-[var(--catalog-border)] bg-[var(--catalog-surface)] px-2 py-6">
              <div className="aspect-square rounded-sm bg-[var(--catalog-highlight)]" />
              <div className="mt-3 flex min-h-40 flex-col justify-between px-1">
                <div className="h-4 w-3/4 rounded bg-[var(--catalog-border)]" />
                <div className="h-4 w-1/2 rounded bg-[var(--catalog-highlight)]" />
                <div className="h-5 w-1/3 rounded bg-[var(--catalog-border)]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CatalogControls({ title, locale, switchLanguage, children }: {
  title: string; locale: Locale; switchLanguage: ReactNode; children: ReactNode;
}) {
  const copy = catalogCopy[locale];
  const { params, draft, setDraft, composing, setComposing, submitSearch, updateParams, pending } = useCatalogSearch();
  const dialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const activeFilters = filters.filter((param) => ["true", "false"].includes(params.get(param) ?? ""));
  const price = catalogPriceRange(params.get(priceParams.min), params.get(priceParams.max));
  const minLabel = price?.minPrice && catalogMoney(price.minPrice, locale);
  const maxLabel = price?.maxPrice && catalogMoney(price.maxPrice, locale);
  const priceLabel = minLabel && maxLabel ? `${minLabel}–${maxLabel}`
    : minLabel ? copy.fromPrice(minLabel)
    : maxLabel ? copy.toPrice(maxLabel)
    : null;

  return (
    <div className={styles.catalog}>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-3xl font-bold capitalize tracking-tight sm:text-4xl">{title}</h1>
          {switchLanguage}
        </div>
        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[14rem_minmax(0,1fr)]">
          <aside className={`${styles.panel} hidden p-4 lg:row-span-2 lg:block`}>
            <FilterOptions params={params} updateParams={updateParams} copy={copy} />
            <PriceFilter applied={price} updateParams={updateParams} locale={locale} />
          </aside>

          <div className={`${styles.panel} space-y-3 p-3 sm:p-4`}>
            <div className="flex flex-wrap gap-3">
              <form role="search" className={`${styles.search} flex min-w-0 basis-full items-center gap-1 px-2 sm:basis-auto sm:flex-1`}
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!composing) submitSearch(draft);
                }}>
                <input ref={searchInput} type="search" value={draft} dir="auto" maxLength={200}
                  aria-label={copy.searchProducts} placeholder={copy.searchProducts}
                  className="min-w-0 flex-1 bg-transparent px-2 py-2 text-base"
                  onChange={(event) => setDraft(event.currentTarget.value)}
                  onCompositionStart={() => setComposing(true)}
                  onCompositionEnd={(event) => {
                    setDraft(event.currentTarget.value);
                    setComposing(false);
                  }}
                />
                {(draft || params.has("s")) && (
                  <button type="button" className="rounded-md p-2" aria-label={copy.clearSearch}
                    onClick={() => {
                      setDraft("");
                      submitSearch("");
                      searchInput.current?.focus();
                    }}>
                    <HiXMark size={20} aria-hidden="true" />
                  </button>
                )}
                <button type="submit" className={styles.searchButton} aria-label={copy.search}>
                  <HiMagnifyingGlass size={20} aria-hidden="true" />
                </button>
              </form>

              <button type="button" className={`${styles.control} inline-flex items-center gap-2 lg:hidden`}
                aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
                <HiFunnel size={16} aria-hidden="true" />
                {copy.filters}
              </button>
              <label className="flex min-w-0 flex-1 items-center gap-2 text-sm sm:flex-none">
                <span className="shrink-0 text-[var(--catalog-muted)]">{copy.sortBy}</span>
                <select className={`${styles.control} min-w-0 flex-1`} value={catalogSort(params.get("sort"))}
                  onChange={(event) => {
                    const sort = event.currentTarget.value;
                    updateParams((next) => next.set("sort", sort));
                  }}>
                  {Object.entries(copy.sorts).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
            </div>

            {(activeFilters.length > 0 || priceLabel) && (
              <div role="group" aria-label={copy.activeFilters} className="flex flex-wrap items-center gap-2">
                {activeFilters.map((param) => {
                  const name = copy.filterLabels[param][params.get(param) === "true" ? 0 : 1];
                  return (
                    <button key={param} type="button" className={styles.chip} aria-label={copy.removeFilter(name)}
                      onClick={() => updateParams((next) => next.delete(param))}>
                      {name}<HiXMark size={16} aria-hidden="true" />
                    </button>
                  );
                })}
                {priceLabel && (
                  <button type="button" className={styles.chip} aria-label={copy.removePrice(priceLabel)}
                    onClick={() => updateParams(clearPrice)}>
                    {priceLabel}<HiXMark size={16} aria-hidden="true" />
                  </button>
                )}
                <button type="button" className="rounded-md px-2 py-1 text-sm font-semibold text-[var(--catalog-accent)]"
                  onClick={() => updateParams((next) => {
                    filters.forEach((param) => next.delete(param));
                    clearPrice(next);
                  })}>
                  {copy.clearFilters}
                </button>
              </div>
            )}
          </div>

          <section aria-label={copy.results} aria-busy={pending} className="min-w-0 lg:col-start-2">
            <div hidden={pending}>{children}</div>
            {pending && <CatalogSkeleton label={copy.loading} />}
          </section>
        </div>
      </div>

      <dialog ref={dialog} aria-label={copy.filters} className={`${styles.drawer} p-5`}>
        <form method="dialog" className="mb-4 flex justify-end">
          <button type="submit" className={`${styles.control} inline-flex items-center gap-2`}>
            <HiXMark size={20} aria-hidden="true" />
            {copy.closeFilters}
          </button>
        </form>
        <FilterOptions params={params} updateParams={updateParams} copy={copy} />
        <PriceFilter applied={price} updateParams={updateParams} locale={locale} />
      </dialog>
    </div>
  );
}
