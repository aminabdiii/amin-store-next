import { publicData } from "@/lib/public-data";
import { catalogQuery, type Search } from "@/lib/catalog-query";
import type { Page, Product } from "@/lib/contracts";
import CatalogResults from "./CatalogResults";
import RefreshError from "@/ui/RefreshError";

export default async function CatalogPage({ search, category }: { search: Search; category?: string }) {
  const filters = catalogQuery(search, category);
  let page: Page<Product>;
  try {
    page = await publicData<Page<Product>>("/products", { ...filters, page: 1 });
  } catch {
    return <RefreshError />;
  }
  return <CatalogResults key={JSON.stringify(filters)} filters={filters} firstPage={page} />;
}
