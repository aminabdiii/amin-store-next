import type { Metadata } from "next";
import type { Search } from "@/lib/catalog-query";
import { catalogAlternates, catalogPath, type Locale } from "@/routing/paths";
import { catalogTitle } from "./catalog-copy";

export type CatalogRouteProps = { searchParams: Promise<Search> };
export type CategoryRouteProps = CatalogRouteProps & { params: Promise<{ category: string }> };

export function catalogMetadata(locale: Locale, search: Search, category?: string): Metadata {
  return {
    title: catalogTitle(locale, category),
    alternates: { canonical: catalogPath(locale, category), languages: catalogAlternates(category) },
    robots: Object.keys(search).length ? { index: false, follow: true } : undefined,
  };
}
