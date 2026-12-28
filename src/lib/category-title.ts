import type { Category } from "./contracts";
import type { Locale } from "@/routing/paths";

export function categoryTitle(category: Pick<Category, "title" | "titleFa">, locale: Locale) {
  return locale === "fa" && category.titleFa ? category.titleFa : category.title;
}
