import CatalogPage from "@/features/products/CatalogPage";
import { catalogMetadata, type CatalogRouteProps } from "@/features/products/catalog-route";

export async function generateMetadata({ searchParams }: CatalogRouteProps) {
  return catalogMetadata("fa", await searchParams);
}

export default async function ProductsPage({ searchParams }: CatalogRouteProps) {
  return <CatalogPage locale="fa" search={await searchParams} />;
}
