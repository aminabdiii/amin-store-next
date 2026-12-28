"use client";
import Link from "next/link";
import { FiShoppingBag, FiHeart, FiShoppingCart } from "react-icons/fi";
import { useGetUser } from "@/hooks/useGetUser";
import { cartPath, panelPath } from "@/routing/paths";
import QueryError from "@/ui/QueryError";
import MediaImage from "@/ui/MediaImage";
import { useGetUserCartItems } from "../../cart/useGetUserCartItems";
import { useGetUserPurchases } from "../purchases/useGetUserPurchases";
import Order from "../purchases/Order";
import { useFavorites } from "../favoriteList/useFavorites";
import { usePanel } from "../usePanel";

export default function AccountHome() {
  const { t, locale, number, date } = usePanel();
  const { user } = useGetUser();
  const orders = useGetUserPurchases();
  const { cartProducts } = useGetUserCartItems();
  const { ids } = useFavorites(user?.id, locale);
  const latest = orders.data?.pages[0]?.data[0];
  const cards = [
    [t.ordersCount, orders.data?.pages[0]?.meta.total, FiShoppingBag, panelPath("purchases", locale)],
    [t.favoriteList, ids?.length, FiHeart, panelPath("favoriteList", locale)],
    [t.items, cartProducts?.cartItems.length, FiShoppingCart, cartPath(locale)],
  ] as const;
  if (!user) return null;
  return (
    <div className="space-y-6">
      <div className="row-actions justify-between">
        <div className="person">
          <MediaImage kind="avatar" src={user.avatar?.url} className="size-16" />
          <div>
            <h1>
              {t.welcome} <bdi>{user.fullName}</bdi>
            </h1>
            <p className="muted">
              {t.memberSince} · {date(user.createdAt)}
            </p>
          </div>
        </div>
        <Link className="btn" href={panelPath("accountDetails", locale)}>
          {t.accountDetails}
        </Link>
      </div>
      <div className="stats-grid">
        {cards.map(([label, count, Icon, href]) => (
          <Link className="stat surface" href={href} key={href}>
            <Icon />
            <strong>{count != null ? number(count) : "—"}</strong>
            {label}
          </Link>
        ))}
      </div>
      {orders.error ? (
        <QueryError locale={locale} onRetry={orders.refetch} />
      ) : (
        latest && (
          <>
            <h2>{t.latest}</h2>
            <Order purchaseItem={latest} />
          </>
        )
      )}
    </div>
  );
}
