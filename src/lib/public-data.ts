import "server-only";
import { cache } from "react";
import type { Article, Category, Page, Product } from "./contracts";
import { apiUrl, readJson, upstream, type Query } from "./upstream";

export async function publicData<T>(path: string, query?: Query, tag?: string) {
  const response = await upstream(
    apiUrl(path, query),
    tag ? { cache: "force-cache", next: { revalidate: 300, tags: [tag] } } : undefined,
  );
  return readJson<T>(response);
}

export async function publicList<T>(path: string, tag: string) {
  const records: T[] = [];
  for (let page = 1; ; page++) {
    const result = await publicData<Page<T>>(path, { page, limit: 100 }, tag);
    records.push(...result.data);
    if (page >= result.meta.totalPages) return records;
  }
}

function detail<T>(path: string, tag?: string) {
  return cache(async (id: string) => {
    if (!/^[1-9]\d{0,9}$/.test(id) || Number(id) > 2_147_483_647) return null;
    const response = await upstream(
      apiUrl(`${path}/${id}`),
      tag ? { cache: "force-cache", next: { revalidate: 300, tags: [tag] } } : undefined,
    );
    return response.status === 404 ? null : readJson<T>(response);
  });
}

export const getProduct = detail<Product>("/products");
export const getArticle = detail<Article>("/articles", "articles");
export const getCategories = cache(() => publicList<Category>("/categories", "categories"));
