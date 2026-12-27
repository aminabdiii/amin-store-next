import type { Metadata } from "next";
import CatalogPage from "@/features/products/CatalogPage";
import type { Search } from "@/lib/catalog-query";
import { categoryPath } from "@/routing/paths";

type Props = { params: Promise<{ category: string }>; searchParams: Promise<Search> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ category }, search] = await Promise.all([params, searchParams]);
  return {
    title: `${category.replaceAll("-", " ")} products`,
    alternates: { canonical: categoryPath(category) },
    robots: Object.keys(search).length ? { index: false, follow: true } : undefined,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [{ category }, search] = await Promise.all([params, searchParams]);
  return <CatalogPage search={search} category={category} />;
}
