import { publicData } from "@/lib/public-data";
import { catalogQuery, type Search } from "@/lib/catalog-query";
import type { Page, Product } from "@/lib/contracts";
import type { Locale } from "@/routing/paths";
import CatalogControls from "./CatalogControls";
import CatalogResults from "./CatalogResults";
import RefreshError from "@/ui/RefreshError";
import { catalogTitle } from "./catalog-route";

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
  const [title, page] = await Promise.all([
    catalogTitle(locale, category),
    // Keep filters available on a failed results request.
    publicData<Page<Product>>("/products", { ...filters, page: 1 }).catch(() => null),
  ]);

  return (
    <CatalogControls key={category} title={title} locale={locale}>
      {page ? (
        <CatalogResults key={JSON.stringify(filters)} filters={filters} firstPage={page} locale={locale} />
      ) : (
        <RefreshError locale={locale} />
      )}
    </CatalogControls>
  );
}
