import CatalogPage from "@/features/products/CatalogPage";
import { catalogMetadata, type CategoryRouteProps } from "@/features/products/catalog-route";

export async function generateMetadata({ params, searchParams }: CategoryRouteProps) {
  const [{ category }, search] = await Promise.all([params, searchParams]);
  return catalogMetadata("fa", search, category);
}

export default async function CategoryPage({ params, searchParams }: CategoryRouteProps) {
  const [{ category }, search] = await Promise.all([params, searchParams]);
  return <CatalogPage locale="fa" search={search} category={category} />;
}
