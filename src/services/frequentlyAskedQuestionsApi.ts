import type { Faq } from "@/lib/contracts";
import { allPages } from "./apiClient";
export function getQuestions() {
  return allPages<Faq>("/faqs", { auth: false });
}
