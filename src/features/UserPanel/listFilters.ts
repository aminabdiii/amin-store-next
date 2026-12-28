import type { usePanel } from "./usePanel";
import type { Category } from "@/lib/contracts";
import type { Resource } from "@/services/adminApi";
import type { Locale } from "@/routing/paths";
import { categoryTitle } from "@/lib/category-title";

type Copy = ReturnType<typeof usePanel>["t"];
type Field = [string, string, "date" | "number" | "money" | Record<string, string>];
export type FilterConfig = { fields: Field[]; search?: string; sort?: Record<string, string> };

export function listFilters(
  resource: Resource | "reports",
  t: Copy,
  categories: Category[] = [],
  locale: Locale = "en",
): FilterConfig {
  const dates: Field[] = [
    ["from", t.from, "date"],
    ["to", t.to, "date"],
  ];
  const bool = (yes: string = t.yes, no: string = t.no) => ({ true: yes, false: no });
  const time = { newest: t.newest, oldest: t.oldest };
  const options = (keys: (keyof Copy)[]) => Object.fromEntries(keys.map((key) => [key, t[key]]));
  switch (resource) {
    case "reports":
      return { fields: dates };
    case "users":
      return {
        search: t.userSearch,
        sort: { ...time, "name-asc": t.nameAsc, "name-desc": t.nameDesc },
        fields: [
          ["active", t.status, bool(t.active, t.inactive)],
          ["role", t.role, options(["ADMIN", "CUSTOMER"])],
          ...dates,
        ],
      };
    case "orders":
      return {
        search: t.orderSearch,
        sort: { ...time, "total-desc": t.totalDesc, "total-asc": t.totalAsc },
        fields: [
          ["status", t.status, options(["PLACED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"])],
          ["paymentStatus", t.payment, options(["NOT_COLLECTED", "LEGACY_UNKNOWN"])],
          ["minTotal", t.minTotal, "money"],
          ["maxTotal", t.maxTotal, "money"],
          ...dates,
        ],
      };
    case "reviews":
      return {
        search: t.reviewSearch,
        sort: { ...time, "rating-desc": t.ratingDesc, "rating-asc": t.ratingAsc },
        fields: [
          ["approved", t.status, bool(t.approved, t.pending)],
          ["rating", t.rating, { 1: "★", 2: "★★", 3: "★★★", 4: "★★★★", 5: "★★★★★" }],
          ["productId", t.productId, "number"],
          ...dates,
        ],
      };
    case "products":
      return {
        search: t.titleSearch,
        sort: {
          newest: t.newest,
          cheapest: t.cheapest,
          "most-expensive": t.expensive,
          rate: t.ratingDesc,
          "most-view": t.views,
        },
        fields: [
          [
            "category",
            t.category,
            Object.fromEntries(categories.map((c) => [c.slug, categoryTitle(c, locale)])),
          ],
          ["available", t.available, bool()],
          ["inStock", t.stockFilter, bool()],
          ["saleEnabled", t.sale, bool()],
          ["preSale", t.preSale, bool()],
          ["discounted", t.discounted, bool()],
          ["archived", t.archived, bool()],
          ["minPrice", t.minPrice, "money"],
          ["maxPrice", t.maxPrice, "money"],
        ],
      };
    case "inventory":
      return {
        search: t.inventorySearch,
        sort: { ...time, "delta-asc": t.deltaAsc, "delta-desc": t.deltaDesc },
        fields: [
          ["type", t.movement, options(["ADJUSTMENT", "SALE", "CANCELLATION"])],
          ["variantId", t.variantId, "number"],
          ...dates,
        ],
      };
    default:
      return {
        search: t.titleSearch,
        sort: { ...time, "title-asc": t.titleAsc, "title-desc": t.titleDesc },
        fields: dates,
      };
  }
}
