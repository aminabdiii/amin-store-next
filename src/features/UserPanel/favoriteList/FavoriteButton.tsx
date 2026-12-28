import type { Locale } from "@/routing/paths";
import Link from "next/link";
import { FiHeart } from "react-icons/fi";
import { favoritesPath } from "../../../routing/paths";
import { useFavorites } from "./useFavorites";

export default function FavoriteButton({
  userId,
  productId,
  locale,
}: {
  userId: string;
  productId: number;
  locale: Locale;
}) {
  const { ids, setFavorite, storageError } = useFavorites(userId, locale);
  const saved = ids?.includes(productId);
  const persian = locale === "fa";
  if (!ids) return <p className="text-sm text-[var(--muted)]">{storageError}</p>;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
      <button
        type="button"
        className="flex min-h-11 items-center gap-2 hover:underline"
        aria-pressed={saved}
        onClick={() => setFavorite(productId, !saved)}
      >
        <FiHeart size={20} fill={saved ? "currentColor" : "none"} aria-hidden />
        {persian ? "ذخیره در علاقه‌مندی‌ها" : "Save to favorites"}
      </button>
      {saved && (
        <Link className="py-3 underline underline-offset-4" href={favoritesPath(locale)}>
          {persian ? "مشاهدهٔ علاقه‌مندی‌ها" : "View favorites"}
        </Link>
      )}
    </div>
  );
}
