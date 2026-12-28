import type { Category } from "@/lib/contracts";
import { allPages } from "./apiClient";
export function getCategorySubMenus() {
  return allPages<Category>("/categories", { auth: false });
}
