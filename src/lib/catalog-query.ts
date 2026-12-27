export type Search = Record<string, string | string[] | undefined>;
export const catalogSorts = {
  rate: "Top rated",
  default: "Default",
  newest: "Newest",
  cheapest: "Lowest price",
  "most-expensive": "Highest price",
  "most-view": "Most viewed",
  "fastest-shipping": "Fastest shipping",
};

export function catalogSort(value: string | null | undefined) {
  return value && Object.hasOwn(catalogSorts, value) ? value : "rate";
}

export const priceParams = { min: "min-price", max: "max-price" };
const pricePattern = /^(0|[1-9]\d{0,17})(\.\d{1,2})?$/;

function priceCents(price: string) {
  const [whole, fraction = ""] = price.split(".");
  return BigInt(whole + fraction.padEnd(2, "0"));
}

export function catalogPriceRange(min: string | null | undefined, max: string | null | undefined) {
  const minPrice = min || undefined;
  const maxPrice = max || undefined;
  if ((minPrice && !pricePattern.test(minPrice)) || (maxPrice && !pricePattern.test(maxPrice))) return null;
  if (minPrice && maxPrice && priceCents(minPrice) > priceCents(maxPrice)) return null;
  return { minPrice, maxPrice };
}

export function catalogQuery(search: Search, category?: string) {
  function first(key: string) {
    const value = search[key];
    return Array.isArray(value) ? value[0] : value;
  }

  function flag(key: string) {
    const value = first(key);
    return value === "true" || value === "false" ? value : undefined;
  }

  return {
    category,
    sort: catalogSort(first("sort")),
    search: first("s")?.slice(0, 200),
    preSale: flag("presale"),
    available: flag("available-products"),
    discounted: flag("discount-products"),
    ...catalogPriceRange(first(priceParams.min), first(priceParams.max)),
    limit: 9,
  };
}

export function searchString(search: Search) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined) params.append(key, item);
    }
  }
  return params.size ? `?${params}` : "";
}
