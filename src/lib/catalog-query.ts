export type Search = Record<string, string | string[] | undefined>;
const sorts = [
  "default", "newest", "cheapest", "most-expensive", "rate", "most-view", "fastest-shipping",
];

export function catalogQuery(search: Search, category?: string) {
  function first(key: string) {
    const value = search[key];
    return Array.isArray(value) ? value[0] : value;
  }

  function flag(key: string) {
    const value = first(key);
    return value === "true" || value === "false" ? value : undefined;
  }

  const sort = first("sort") || "rate";
  return {
    category,
    sort: sorts.includes(sort) ? sort : "rate",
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
