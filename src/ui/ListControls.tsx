"use client";
import type { ReactNode, RefObject } from "react";
import {
  HiAdjustmentsHorizontal,
  HiArrowsUpDown,
  HiChevronDown,
  HiMagnifyingGlass,
  HiXMark,
} from "react-icons/hi2";
import styles from "./listControls.module.css";

type Controls = {
  copy: {
    filters: string;
    search: string;
    clearSearch: string;
    sortBy: string;
    closeFilters: string;
    clearFilters: string;
    showResults: string;
  };
  dialog: RefObject<HTMLDialogElement | null>;
  badge: ReactNode;
  children: ReactNode;
};
export function FilterButton({ copy, dialog, badge }: Omit<Controls, "children">) {
  return (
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
  );
}
export function ListToolbar({
  withSidebar,
  dialog,
  badge,
  copy,
  children,
  onSearch,
  onClear,
  sorts,
  sort,
  onSort,
}: Controls & {
  withSidebar?: boolean;
  onSearch: () => void;
  onClear?: () => void;
  sorts: Record<string, string>;
  sort: string;
  onSort: (value: string) => void;
}) {
  return (
    <div className={withSidebar ? styles.withSidebar + " " + styles.toolbar : styles.toolbar}>
      <form
        role="search"
        className={styles.search}
        onSubmit={(event) => {
          event.preventDefault();
          onSearch();
        }}
      >
        <button type="submit" aria-label={copy.search}>
          <HiMagnifyingGlass size={22} aria-hidden />
        </button>
        {children}
        {onClear && (
          <button type="button" aria-label={copy.clearSearch} onClick={onClear}>
            <HiXMark size={20} aria-hidden="true" />
          </button>
        )}
      </form>

      <FilterButton copy={copy} dialog={dialog} badge={badge} />
      <label className={styles.sort}>
        <span className="sr-only">{copy.sortBy}</span>
        <HiArrowsUpDown size={18} aria-hidden />
        <select value={sort} onChange={(event) => onSort(event.currentTarget.value)}>
          {Object.entries(sorts).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <HiChevronDown size={16} aria-hidden />
      </label>
    </div>
  );
}

export function FilterDrawer({
  dialog,
  badge,
  copy,
  children,
  formId,
  onClose,
  onClear,
}: Controls & {
  formId: string;
  onClose?: () => void;
  onClear: () => void;
}) {
  return (
    <dialog
      ref={dialog}
      onClose={onClose}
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
        {children}
        <div className={styles.drawerFooter}>
          {badge && (
            <button className={styles.reset} type="button" onClick={onClear}>
              {copy.clearFilters}
            </button>
          )}
          <button className="action grow" type="submit" form={formId} value="show">
            {copy.showResults}
          </button>
        </div>
      </div>
    </dialog>
  );
}
