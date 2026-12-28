export type Locale = "en" | "fa";
const localized = (path: string, locale: Locale) => (locale === "fa" ? `/fa${path}` : path);

export const productPath = (id: number | string, locale: Locale = "en") =>
  localized(`/products/${encodeURIComponent(id)}`, locale);
export const homePath = (locale: Locale) => localized("/home", locale);
export const aboutPath = (locale: Locale) => localized("/about-us", locale);
export const articlesPath = (locale: Locale) => localized("/articles", locale);
export const articlePath = (id: number | string, locale: Locale = "en") =>
  articlesPath(locale) + "/" + encodeURIComponent(id);
export const categoryPath = (category: string) =>
  `/products/category/${encodeURIComponent(category.replaceAll(" ", "-"))}`;
export function catalogPath(locale: Locale, category?: string) {
  return localized(category ? categoryPath(category) : "/products", locale);
}

export function catalogAlternates(category?: string) {
  return { en: catalogPath("en", category), fa: catalogPath("fa", category) };
}

export const panelPath = (page = "accountDetails", locale: Locale = "en") =>
  localized(page ? `/userPanel/${page}` : "/userPanel", locale);
export const cartPath = (locale: Locale) => localized("/cart", locale);
export const favoritesPath = (locale: Locale) => localized(panelPath("favoriteList"), locale);
export const purchasesPath = (locale: Locale) => localized(panelPath("purchases"), locale);

export function getReturnPath(path: string | null, locale: Locale = "en") {
  const fallback = homePath(locale);
  if (!path?.startsWith("/") || path.startsWith("//") || /[\\\u0000-\u0020]/.test(path)) {
    return fallback;
  }
  const base = "https://store.invalid";
  const url = new URL(path, base);
  if (url.origin !== base || /^\/(?:fa\/)?(login|sign-in|api)(\/|$)/i.test(url.pathname)) {
    return fallback;
  }
  return `${url.pathname}${url.search}${url.hash}`;
}

export function authPath(page: "/login" | "/sign-in", returnTo: string | null = null, locale: Locale = "en") {
  const path = getReturnPath(returnTo, locale);
  const login = localized(page, locale);
  return path === getReturnPath(null, locale) ? login : `${login}?returnTo=${encodeURIComponent(path)}`;
}

// Only these routes have equivalents in both storefronts.
export function languagePath(pathname: string, search: string, target: Locale): string {
  const page = pathname.replace(/^\/fa\//, "/");
  if (page === "/login" || page === "/sign-in") {
    const returnTo = new URLSearchParams(search).get("returnTo");
    if (!returnTo) return authPath(page, null, target);
    const safe = new URL(getReturnPath(returnTo), "https://store.invalid");
    const destination = languagePath(safe.pathname, safe.searchParams.toString(), target);
    return authPath(page, destination, target);
  }
  if (/^\/(products|articles|userPanel)(\/|$)/.test(page) || ["/home", "/cart", "/about-us"].includes(page)) {
    return localized(page, target) + (search ? "?" + search : "");
  }
  return homePath(target);
}
