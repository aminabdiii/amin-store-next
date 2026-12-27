export const productPath = (id: number | string) => `/products/${encodeURIComponent(id)}`;
export const articlePath = (id: number | string) => `/articles/${encodeURIComponent(id)}`;
export const categoryPath = (category: string) =>
  `/products/category/${encodeURIComponent(category.replaceAll(" ", "-"))}`;
export type Locale = "en" | "fa";
export function catalogPath(locale: Locale, category?: string) {
  const path = category ? categoryPath(category) : "/products";
  return locale === "fa" ? `/fa${path}` : path;
}

export function catalogAlternates(category?: string) {
  return { en: catalogPath("en", category), fa: catalogPath("fa", category) };
}

export const panelPath = (page = "accountDetails") => `/userPanel/${page}`;

export function getReturnPath(path: string | null) {
  if (!path?.startsWith("/") || path.startsWith("//") || /[\\\u0000-\u0020]/.test(path)) {
    return "/home";
  }
  const base = "https://store.invalid";
  const url = new URL(path, base);
  if (url.origin !== base || /^\/(login|sign-in|api)(\/|$)/i.test(url.pathname)) {
    return "/home";
  }
  return `${url.pathname}${url.search}${url.hash}`;
}

export function authPath(page: "/login" | "/sign-in", returnTo: string | null) {
  const path = getReturnPath(returnTo);
  return path === "/home" ? page : `${page}?returnTo=${encodeURIComponent(path)}`;
}
