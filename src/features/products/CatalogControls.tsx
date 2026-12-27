"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import {
  HiAdjustmentsHorizontal,
  HiArrowsUpDown,
  HiChevronDown,
  HiMagnifyingGlass,
  HiXMark,
  HiOutlineCube,
  HiOutlineTag,
  HiOutlineClock,
} from "react-icons/hi2";
import { catalogPriceRange, catalogSort, priceParams } from "@/lib/catalog-query";
import type { Locale } from "@/routing/paths";
import { useCatalogSearch } from "@/routing/useCatalogSearch";
import { catalogCopy, catalogMoney, catalogPriceInput, type CatalogCopy } from "./catalog-copy";
import Toggle from "@/ui/Toggle";
import styles from "./catalog.module.css";

const filters = ["available-products", "discount-products", "presale"] as const;

const filterIcons = {
  "available-products": HiOutlineCube,
  "discount-products": HiOutlineTag,
  presale: HiOutlineClock,
};

type UpdateParams = ReturnType<typeof useCatalogSearch>["updateParams"];
type PriceRange = ReturnType<typeof catalogPriceRange>;

function clearPrice(params: URLSearchParams) {
  params.delete(priceParams.min);
  params.delete(priceParams.max);
}

function PriceFilter({
  formId,
  applied,
  updateParams,
  locale,
}: {
  formId?: string;
  applied: PriceRange;
  updateParams: UpdateParams;
  locale: Locale;
}) {
  const copy = catalogCopy[locale];
  const min = applied?.minPrice ?? "";
  const max = applied?.maxPrice ?? "";
  const errorId = useId();
  const [draft, setDraft] = useState({ min, max });
  const [invalid, setInvalid] = useState(false);
  const normalize = (value: string) => (locale === "fa" ? catalogPriceInput(value) : value.trim());
  const changed = normalize(draft.min) !== min || normalize(draft.max) !== max;

  return (
    <form
      id={formId}
      className={styles.price}
      onSubmit={(event) => {
        event.preventDefault();
        const range = catalogPriceRange(normalize(draft.min), normalize(draft.max));
        setInvalid(range === null);
        if (!range) return;
        updateParams((next) => {
          if (range.minPrice) next.set(priceParams.min, range.minPrice);
          else next.delete(priceParams.min);
          if (range.maxPrice) next.set(priceParams.max, range.maxPrice);
          else next.delete(priceParams.max);
        });
        if ((event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "show") {
          event.currentTarget.closest("dialog")?.close();
        }
      }}
    >
      <fieldset className="grid min-w-0 gap-4">
        <legend className="mb-4 font-semibold">{copy.priceRange}</legend>
        <div className="grid grid-cols-2 gap-3">
          {(["min", "max"] as const).map((bound) => (
            <label key={bound} className="grid min-w-0 gap-2 text-sm text-[var(--muted)]">
              {bound === "min" ? copy.minPrice : copy.maxPrice}
              <span className={styles.moneyField}>
                <span aria-hidden="true">$</span>
                <input
                  type="text"
                  dir="ltr"
                  inputMode="decimal"
                  value={
                    locale === "fa"
                      ? draft[bound]
                          .replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)])
                          .replaceAll(".", "٫")
                      : draft[bound]
                  }
                  aria-invalid={invalid}
                  aria-describedby={invalid ? errorId : undefined}
                  autoComplete="off"
                  placeholder={bound === "max" ? "—" : locale === "fa" ? "۰٫۰۰" : "0.00"}
                  onChange={(event) => {
                    setDraft({ ...draft, [bound]: event.currentTarget.value });
                    setInvalid(false);
                  }}
                />
              </span>
            </label>
          ))}
        </div>
        {invalid && (
          <p role="alert" id={errorId} className="text-sm text-[var(--danger)]">
            {copy.invalidPrice}
          </p>
        )}
        <button type="submit" disabled={!changed} className="action w-full">
          {copy.applyPrice}
        </button>
      </fieldset>
    </form>
  );
}

function FilterOptions({
  params,
  updateParams,
  copy,
}: {
  params: URLSearchParams;
  updateParams: UpdateParams;
  copy: CatalogCopy;
}) {
  return (
    <fieldset className={styles.options}>
      <legend className="sr-only">{copy.filterProducts}</legend>
      {filters.map((param) => {
        const Icon = filterIcons[param];
        return (
          <label key={param} className={styles.option}>
            <Icon size={20} aria-hidden />
            {copy.filterLabels[param][0]}
            <Toggle
              checked={params.get(param) === "true"}
              onChange={(event) => {
                const checked = event.currentTarget.checked;
                updateParams((next) => {
                  if (checked) next.set(param, "true");
                  else next.delete(param);
                });
              }}
            />
          </label>
        );
      })}
    </fieldset>
  );
}

function CatalogSkeleton({ label }: { label: string }) {
  return (
    <div className="w-full" role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="mb-3 h-5 w-24 rounded bg-[var(--line)]" />
        <div className={styles.resultsGrid}>
          {[1, 2, 3].map((card) => (
            <div key={card} className="min-w-0">
              <div className="aspect-square rounded-2xl bg-[var(--soft)]" />
              <div className="mt-3 flex min-h-24 flex-col justify-between px-1">
                <div className="h-4 w-3/4 rounded bg-[var(--line)]" />
                <div className="h-4 w-1/2 rounded bg-[var(--soft)]" />
                <div className="h-5 w-1/3 rounded bg-[var(--line)]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CatalogControls({
  title,
  locale,
  children,
}: {
  title: string;
  locale: Locale;
  children: ReactNode;
}) {
  const copy = catalogCopy[locale];
  const { params, draft, setDraft, composing, setComposing, submitSearch, updateParams, pending } =
    useCatalogSearch();
  const dialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const activeFilters = filters.filter((param) => ["true", "false"].includes(params.get(param) ?? ""));
  const price = catalogPriceRange(params.get(priceParams.min), params.get(priceParams.max));
  const minLabel = price?.minPrice && catalogMoney(price.minPrice, locale);
  const maxLabel = price?.maxPrice && catalogMoney(price.maxPrice, locale);
  const priceLabel =
    minLabel && maxLabel
      ? `${minLabel}–${maxLabel}`
      : minLabel
        ? copy.fromPrice(minLabel)
        : maxLabel
          ? copy.toPrice(maxLabel)
          : null;

  const filterCount = activeFilters.length + Number(!!priceLabel);
  const badge = filterCount > 0 && (
    <span className={styles.badge} aria-hidden>
      {filterCount.toLocaleString(locale)}
    </span>
  );
  const drawerForm = useId();
  const filterFields = (formId?: string) => (
    <>
      <FilterOptions params={params} updateParams={updateParams} copy={copy} />
      <PriceFilter
        formId={formId}
        key={JSON.stringify(price)}
        applied={price}
        updateParams={updateParams}
        locale={locale}
      />
    </>
  );

  function clearFilters() {
    updateParams((next) => {
      filters.forEach((param) => next.delete(param));
      clearPrice(next);
    });
  }

  return (
    <>
      <div className={`shell page-content ${styles.catalog}`}>
        <h1 className="page-title">{title}</h1>
        <div className={styles.toolbar}>
          <form
            role="search"
            className={styles.search}
            onSubmit={(event) => {
              event.preventDefault();
              if (!composing) submitSearch(draft);
            }}
          >
            <button type="submit" aria-label={copy.search}>
              <HiMagnifyingGlass size={22} aria-hidden />
            </button>
            <input
              ref={searchInput}
              type="search"
              value={draft}
              dir="auto"
              maxLength={200}
              aria-label={copy.searchProducts}
              placeholder={copy.searchProducts}
              onChange={(event) => setDraft(event.currentTarget.value)}
              onCompositionStart={() => setComposing(true)}
              onCompositionEnd={(event) => {
                setDraft(event.currentTarget.value);
                setComposing(false);
              }}
            />
            {(draft || params.has("s")) && (
              <button
                type="button"
                aria-label={copy.clearSearch}
                onClick={() => {
                  setDraft("");
                  submitSearch("");
                  searchInput.current?.focus();
                }}
              >
                <HiXMark size={20} aria-hidden="true" />
              </button>
            )}
          </form>

          <button
            type="button"
            className={styles.filterButton}
            aria-label={copy.filters}
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
          >
            <HiAdjustmentsHorizontal size={20} aria-hidden />
            {copy.filters} {badge}
          </button>
          <label className={styles.sort}>
            <span className="sr-only">{copy.sortBy}</span>
            <HiArrowsUpDown size={18} aria-hidden />
            <select
              value={catalogSort(params.get("sort"))}
              onChange={(event) => {
                const sort = event.currentTarget.value;
                updateParams((next) => next.set("sort", sort));
              }}
            >
              {Object.entries(copy.sorts).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <HiChevronDown size={16} aria-hidden />
          </label>
        </div>

        <aside className={styles.sidebar}>
          <h2 className={styles.filterTitle}>
            <HiAdjustmentsHorizontal aria-hidden /> {copy.filters} {badge}
          </h2>
          {filterFields()}
        </aside>

        <section aria-label={copy.results} aria-busy={pending} className={styles.results}>
          {filterCount > 0 && (
            <div role="group" aria-label={copy.activeFilters} className={styles.applied}>
              {activeFilters.map((param) => {
                const name = copy.filterLabels[param][params.get(param) === "true" ? 0 : 1];
                return (
                  <button
                    key={param}
                    type="button"
                    className={styles.chip}
                    aria-label={copy.removeFilter(name)}
                    onClick={() => updateParams((next) => next.delete(param))}
                  >
                    {name}
                    <HiXMark size={16} aria-hidden="true" />
                  </button>
                );
              })}
              {priceLabel && (
                <button
                  type="button"
                  className={styles.chip}
                  aria-label={copy.removePrice(priceLabel)}
                  onClick={() => updateParams(clearPrice)}
                >
                  <bdi>{priceLabel}</bdi>
                  <HiXMark size={16} aria-hidden="true" />
                </button>
              )}
              <button type="button" className={styles.reset} onClick={clearFilters}>
                {copy.clearFilters}
              </button>
            </div>
          )}
          <div className={styles.content} hidden={pending}>
            {children}
          </div>
          {pending && <CatalogSkeleton label={copy.loading} />}
        </section>
      </div>

      <dialog
        ref={dialog}
        aria-label={copy.filters}
        className={styles.drawer}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        <div>
          <div className={styles.drawerHeading}>
            <h2 className={styles.filterTitle}>
              <HiAdjustmentsHorizontal aria-hidden /> {copy.filters} {badge}
            </h2>
            <button
              type="button"
              className="icon-btn"
              aria-label={copy.closeFilters}
              onClick={() => dialog.current?.close()}
            >
              <HiXMark aria-hidden />
            </button>
          </div>
          {filterFields(drawerForm)}
          <div className={styles.drawerFooter}>
            {filterCount > 0 && (
              <button className={styles.reset} onClick={clearFilters}>
                {copy.clearFilters}
              </button>
            )}
            <button className="action grow" type="submit" form={drawerForm} value="show">
              {copy.showResults}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
