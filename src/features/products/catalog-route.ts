import { categoryTitle } from "@/lib/category-title";
import type { Metadata } from "next";
import type { Search } from "@/lib/catalog-query";
import { catalogAlternates, catalogPath, type Locale } from "@/routing/paths";
import { getCategories } from "@/lib/public-data";

export async function catalogTitle(locale: Locale, slug?: string) {
  const categories = slug ? await getCategories().catch(() => []) : [];
  const item = categories.find((category) => category.slug === slug);
  const name = item ? categoryTitle(item, locale) : slug?.replaceAll("-", " ");
  if (locale === "fa") return name ? `محصولات ${name}` : "محصولات";
  return name ? `${name} products` : "Products";
}

export type CatalogRouteProps = { searchParams: Promise<Search> };
export type CategoryRouteProps = CatalogRouteProps & { params: Promise<{ category: string }> };

export async function catalogMetadata(locale: Locale, search: Search, category?: string): Promise<Metadata> {
  return {
    title: await catalogTitle(locale, category),
    alternates: { canonical: catalogPath(locale, category), languages: catalogAlternates(category) },
    robots: Object.keys(search).length ? { index: false, follow: true } : undefined,
  };
}
