import { notFound, permanentRedirect } from "next/navigation";
import { searchString, type Search } from "@/lib/catalog-query";

export function legacyDetail(search: Search, parameter: string, path: (id: string) => string) {
  const { [parameter]: raw, ...remaining } = search;
  const id = (Array.isArray(raw) ? raw[0] : raw)?.trim();
  if (!id) notFound();
  permanentRedirect(path(id) + searchString(remaining));
}
