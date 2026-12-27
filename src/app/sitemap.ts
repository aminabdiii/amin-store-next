import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { siteUrl } from "@/lib/site";
import { getCategories, publicList } from "@/lib/public-data";
import type { Article, Product } from "@/lib/contracts";
import { articlePath, categoryPath, productPath } from "@/routing/paths";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const paths = ["/home", "/products", "/articles", "/about-us"];
  const [categories, products, articles] = await Promise.allSettled([
    getCategories(),
    publicList<Product>("/products", "sitemap-products"),
    publicList<Article>("/articles", "articles"),
  ]);
  if (categories.status === "fulfilled") paths.push(...categories.value.map((category) => categoryPath(category.slug)));
  if (products.status === "fulfilled") paths.push(...products.value.map((product) => productPath(product.id)));
  if (articles.status === "fulfilled") paths.push(...articles.value.map((article) => articlePath(article.id)));
  return paths.map((path) => ({ url: new URL(path, siteUrl).href }));
}
