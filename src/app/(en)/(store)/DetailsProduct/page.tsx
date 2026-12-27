import type { Search } from "@/lib/catalog-query";
import { legacyDetail } from "@/routing/legacy-detail";
import { productPath } from "@/routing/paths";

export default async function LegacyProduct({ searchParams }: { searchParams: Promise<Search> }) {
  return legacyDetail(await searchParams, "productId", productPath);
}
