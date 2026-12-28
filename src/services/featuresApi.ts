import type { Feature } from "@/lib/contracts";
import { allPages } from "./apiClient";
export function getAllFeatures() {
  return allPages<Feature>("/features", { auth: false });
}
