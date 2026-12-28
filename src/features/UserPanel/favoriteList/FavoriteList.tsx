"use client";

import type { Locale } from "@/routing/paths";
import { useState } from "react";
import Link from "next/link";
import { FiHeart } from "react-icons/fi";
import { useGetUser } from "../../../hooks/useGetUser";
import { catalogPath } from "../../../routing/paths";
import Product from "../../products/Product";
import { useProductInformation } from "../products/useProductInformation";
import UserPanelContainer from "../UserPanelContainer";
import { useFavorites } from "./useFavorites";

function SavedProduct({ id, locale, onRemove }: { id: number; locale: Locale; onRemove: () => void }) {
  const { product, isLoading, error, refetch } = useProductInformation({ id });
  const persian = locale === "fa";
  const remove = persian ? "حذف از علاقه‌مندی‌ها" : "Remove from favorites";
  return (
    <li className="flex min-w-0 flex-col gap-2">
      {isLoading ? (
        <div role="status" className="aspect-square rounded-2xl bg-[var(--soft)] motion-safe:animate-pulse">
          <span className="sr-only">{persian ? "در حال بارگیری…" : "Loading…"}</span>
        </div>
      ) : error ? (
        <div role="alert" className="grid grow place-content-center gap-3">
          <p>{persian ? "محصول بارگیری نشد." : "Couldn't load this product."}</p>
          <button className="action secondary" onClick={() => refetch()}>
            {persian ? "تلاش دوباره" : "Try again"}
          </button>
        </div>
      ) : product ? (
        <Product product={product} locale={locale} />
      ) : (
        <p className="grid grow place-content-center text-[var(--muted)]">
          {persian ? "این محصول دیگر عرضه نمی‌شود." : "This product is no longer listed."}
        </p>
      )}
      <button
        className="flex min-h-11 items-center gap-2 self-start text-sm font-medium hover:underline"
        aria-label={remove + " " + (product?.title ?? id)}
        onClick={onRemove}
      >
        <FiHeart fill="currentColor" aria-hidden />
        {persian ? "حذف" : "Remove"}
      </button>
    </li>
  );
}

export default function FavoriteList({ locale = "en" }: { locale?: Locale }) {
  const { user } = useGetUser();
  if (!user) return null;
  return <Favorites userId={user.id} locale={locale} />;
}

function Favorites({ userId, locale }: { userId: string; locale: Locale }) {
  const { ids, setFavorite, storageError } = useFavorites(userId, locale);
  const [limit, setLimit] = useState(8);
  const persian = locale === "fa";
  return (
    <UserPanelContainer>
      <div className="space-y-2">
        <h1 className="page-title">{persian ? "علاقه‌مندی‌ها" : "Favorites"}</h1>
        <p className="text-sm text-[var(--muted)]">
          {persian
            ? "این فهرست فقط در همین مرورگر برای حساب شما ذخیره می‌شود."
            : "Saved for your account in this browser only."}
        </p>
      </div>
      {!ids ? (
        <p role="alert">{storageError}</p>
      ) : !ids.length ? (
        <div className="empty-state">
          <FiHeart aria-hidden />
          <h2>{persian ? "هنوز محصولی ذخیره نکرده‌اید" : "No favorites yet"}</h2>
          <p>
            {persian
              ? "در صفحهٔ محصول، علامت قلب را بزنید."
              : "Use the heart on a product page to save it here."}
          </p>
          <Link className="action" href={catalogPath(locale)}>
            {persian ? "مشاهدهٔ محصولات" : "Browse products"}
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-x-4 gap-y-8 min-[350px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {ids.slice(0, limit).map((id) => (
            <SavedProduct key={id} id={id} locale={locale} onRemove={() => setFavorite(id, false)} />
          ))}
        </ul>
      )}
      {ids && ids.length > limit && (
        <button className="action secondary" onClick={() => setLimit(limit + 8)}>
          {persian ? "نمایش بیشتر" : "Load more"}
        </button>
      )}
    </UserPanelContainer>
  );
}
