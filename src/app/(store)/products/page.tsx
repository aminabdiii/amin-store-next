import type { Metadata } from "next";
import CatalogPage from "@/features/products/CatalogPage";
import type { Search } from "@/lib/catalog-query";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Search> }): Promise<Metadata> {
  const search = await searchParams;
  return {
    title: "Products",
    alternates: { canonical: "/products" },
    robots: Object.keys(search).length ? { index: false, follow: true } : undefined,
  };
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Search> }) {
  return <CatalogPage search={await searchParams} />;
}
