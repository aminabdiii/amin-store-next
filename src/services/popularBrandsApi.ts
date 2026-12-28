import type { Brand } from "@/lib/contracts";
import { allPages } from "./apiClient";
export function getPopularBrands() {
  return allPages<Brand>("/brands", { auth: false });
}
