import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { siteUrl } from "@/lib/site";
import { getCategories, publicList } from "@/lib/public-data";
import type { Article, Product } from "@/lib/contracts";
import {
  articlePath,
  articlesPath,
  aboutPath,
  homePath,
  catalogAlternates,
  productPath,
} from "@/routing/paths";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const [categories, products, articles] = await Promise.allSettled([
    getCategories(),
    publicList<Product>("/products", "sitemap-products"),
    publicList<Article>("/articles", "articles"),
  ]);
  const catalogs = [
    undefined,
    ...(categories.status === "fulfilled" ? categories.value.map(({ slug }) => slug) : []),
  ];
  const localized = [
    ...[homePath, aboutPath, articlesPath].map((path) => ({ en: path("en"), fa: path("fa") })),
    ...(articles.status === "fulfilled"
      ? articles.value.map(({ id }) => ({ en: articlePath(id), fa: articlePath(id, "fa") }))
      : []),
    ...catalogs.map((category) => catalogAlternates(category)),
    ...(products.status === "fulfilled"
      ? products.value.map(({ id }) => ({ en: productPath(id), fa: productPath(id, "fa") }))
      : []),
  ];
  return [
    ...localized.flatMap(({ en, fa }) => {
      const languages = { en: new URL(en, siteUrl).href, fa: new URL(fa, siteUrl).href };
      return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
    }),
  ];
}
