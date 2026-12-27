import Link from "next/link";
import { publicData } from "@/lib/public-data";
import { catalogQuery, searchString, type Search } from "@/lib/catalog-query";
import type { Page, Product } from "@/lib/contracts";
import { catalogPath, type Locale } from "@/routing/paths";
import CatalogControls from "./CatalogControls";
import CatalogResults from "./CatalogResults";
import RefreshError from "@/ui/RefreshError";
import { catalogTitle } from "./catalog-copy";

export default async function CatalogPage({ search, category, locale }: { search: Search; category?: string; locale: Locale }) {
  const filters = catalogQuery(search, category);
  const otherLocale = locale === "fa" ? "en" : "fa";
  const switchLanguage = (
    <Link href={catalogPath(otherLocale, category) + searchString(search)} hrefLang={otherLocale} lang={otherLocale}
      className="shrink-0 rounded-lg border border-[var(--catalog-border)] px-3 py-2 text-sm font-semibold">
      {otherLocale === "fa" ? "فارسی" : "English"}
    </Link>
  );

  let page: Page<Product> | undefined;
  try {
    page = await publicData<Page<Product>>("/products", { ...filters, page: 1 });
  } catch {
    // Keep the search and filters available when the results fail.
  }

  return (
    <CatalogControls key={category} title={catalogTitle(locale, category)} locale={locale} switchLanguage={switchLanguage}>
      {page ? <CatalogResults key={JSON.stringify(filters)} filters={filters} firstPage={page} locale={locale} /> : <RefreshError locale={locale} />}
    </CatalogControls>
  );
}
