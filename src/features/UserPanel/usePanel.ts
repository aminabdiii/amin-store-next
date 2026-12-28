import { usePathname } from "next/navigation";
import { ApiError } from "@/lib/api-error";
import { catalogMoney } from "../products/catalog-copy";
import { panelCopy } from "./panel-copy";

export function usePanel() {
  const path = usePathname();
  const locale: "en" | "fa" = path.startsWith("/fa/") ? "fa" : "en";
  const t = panelCopy[locale];
  function message(error: unknown) {
    if (!(error instanceof ApiError)) return t.failed;
    switch (error.code) {
      case "LAST_ADMIN":
      case "SELF_MANAGEMENT":
        return t.protected;
      case "VARIANTS_IN_USE":
        return t.used;
      case "INVALID_FILE":
      case "INVALID_FILE_TYPE":
        return t.invalidFile;
      case "INVALID_ORDER_TRANSITION":
        return t.transitionError;
      case "REFERENCE_CONFLICT":
        return t.referenced;
      case "INVALID_PASSWORD":
        return t.wrongPassword;
    }
    switch (error.statusCode) {
      case 400:
        return t.invalid;
      case 403:
        return t.denied;
      case 404:
        return t.missing;
      case 409:
        return t.conflict;
      case 429:
        return t.rateLimit;
      default:
        return t.failed;
    }
  }
  return {
    t,
    locale,
    message,
    page: path.split("/").at(-1) ?? "",
    number: (value: number) => value.toLocaleString(locale),
    money: (price: string) => catalogMoney(price, locale),
    date: (value?: string | null) =>
      value
        ? new Date(value).toLocaleDateString(locale, { dateStyle: "medium", timeZone: "UTC" })
        : t.unknown,
  };
}
