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
