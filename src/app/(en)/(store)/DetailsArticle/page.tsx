import type { Search } from "@/lib/catalog-query";
import { legacyDetail } from "@/routing/legacy-detail";
import { articlePath } from "@/routing/paths";

export default async function LegacyArticle({ searchParams }: { searchParams: Promise<Search> }) {
  return legacyDetail(await searchParams, "id", articlePath);
}
