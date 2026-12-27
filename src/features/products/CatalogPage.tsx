import { publicData } from "@/lib/public-data";
import { catalogQuery, type Search } from "@/lib/catalog-query";
import type { Page, Product } from "@/lib/contracts";
import CatalogControls from "./CatalogControls";
import CatalogResults from "./CatalogResults";
import RefreshError from "@/ui/RefreshError";

export default async function CatalogPage({ search, category }: { search: Search; category?: string }) {
  const filters = catalogQuery(search, category);
  const title = category ? `${category.replaceAll("-", " ")} products` : "Products";

  let page: Page<Product> | undefined;
  try {
    page = await publicData<Page<Product>>("/products", { ...filters, page: 1 });
  } catch {
    // Keep the search and filters available when the results fail.
  }

  return (
    <CatalogControls key={category} title={title}>
      {page ? <CatalogResults key={JSON.stringify(filters)} filters={filters} firstPage={page} /> : <RefreshError />}
    </CatalogControls>
  );
}
