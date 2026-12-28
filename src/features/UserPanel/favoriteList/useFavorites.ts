import { useSyncExternalStore } from "react";
import { toast } from "react-toastify";
import type { Locale } from "@/routing/paths";

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener("favorites-change", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("favorites-change", update);
  };
}

function read(key: string) {
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return null;
  }
}

function parse(raw: string | null): number[] | null {
  if (raw === null) return null;
  try {
    const ids: unknown = JSON.parse(raw);
    if (!Array.isArray(ids)) return null;
    return [...new Set(ids.filter((id) => Number.isSafeInteger(id) && id > 0))];
  } catch {
    return null;
  }
}

export function useFavorites(userId: string | undefined, locale: Locale) {
  const key = "amin-store.favorites." + userId;
  const snapshot = useSyncExternalStore(
    subscribe,
    () => (userId ? read(key) : "[]"),
    () => "[]",
  );
  const ids = parse(snapshot);
  const storageError =
    locale === "fa"
      ? "ذخیرهٔ علاقه‌مندی‌ها در این مرورگر ممکن نیست."
      : "Favorites storage is unavailable in this browser.";

  function setFavorite(id: number, save: boolean) {
    const current = parse(read(key));
    if (!current) return toast.error(storageError);
    const next = current.filter((item) => item !== id);
    if (save) next.unshift(id);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event("favorites-change"));
    } catch {
      toast.error(storageError);
    }
  }
  return { ids, setFavorite, storageError };
}
