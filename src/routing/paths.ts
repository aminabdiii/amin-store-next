export type Locale = "en" | "fa";
const localized = (path: string, locale: Locale) => locale === "fa" ? `/fa${path}` : path;

export const productPath = (id: number | string, locale: Locale = "en") =>
  localized(`/products/${encodeURIComponent(id)}`, locale);
export const articlePath = (id: number | string) => `/articles/${encodeURIComponent(id)}`;
export const categoryPath = (category: string) =>
  `/products/category/${encodeURIComponent(category.replaceAll(" ", "-"))}`;
export function catalogPath(locale: Locale, category?: string) {
  return localized(category ? categoryPath(category) : "/products", locale);
}

export function catalogAlternates(category?: string) {
  return { en: catalogPath("en", category), fa: catalogPath("fa", category) };
}

export const panelPath = (page = "accountDetails") => `/userPanel/${page}`;
export const cartPath = (locale: Locale) => localized("/cart", locale);
export const purchasesPath = (locale: Locale) => localized(panelPath("purchases"), locale);

export function getReturnPath(path: string | null, locale: Locale = "en") {
  const fallback = locale === "fa" ? catalogPath(locale) : "/home";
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
