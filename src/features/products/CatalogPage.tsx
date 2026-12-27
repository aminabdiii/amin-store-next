import { publicData } from "@/lib/public-data";
import { catalogQuery, type Search } from "@/lib/catalog-query";
import type { Page, Product } from "@/lib/contracts";
import type { Locale } from "@/routing/paths";
import CatalogControls from "./CatalogControls";
import CatalogResults from "./CatalogResults";
import RefreshError from "@/ui/RefreshError";
import { catalogTitle } from "./catalog-copy";

export default async function CatalogPage({
  search,
  category,
  locale,
}: {
  search: Search;
  category?: string;
  locale: Locale;
}) {
  const filters = catalogQuery(search, category);
  let page: Page<Product> | undefined;
  try {
    page = await publicData<Page<Product>>("/products", { ...filters, page: 1 });
  } catch {
    // Keep the search and filters available when the results fail.
  }

  return (
    <CatalogControls key={category} title={catalogTitle(locale, category)} locale={locale}>
      {page ? (
        <CatalogResults key={JSON.stringify(filters)} filters={filters} firstPage={page} locale={locale} />
      ) : (
        <RefreshError locale={locale} />
      )}
    </CatalogControls>
  );
}
