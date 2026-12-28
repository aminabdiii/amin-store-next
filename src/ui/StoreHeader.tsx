"use client";

import type { Locale } from "@/routing/paths";
import NavigationDrawer from "./NavigationDrawer";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HiMagnifyingGlass, HiOutlineShoppingBag, HiOutlineUser } from "react-icons/hi2";
import { useGetUser } from "../hooks/useGetUser";
import { useGetUserCartItems } from "../features/cart/useGetUserCartItems";
import { authPath, panelPath, cartPath, catalogPath, favoritesPath, purchasesPath } from "@/routing/paths";
import { catalogCopy } from "@/features/products/catalog-copy";
import { storeCopy } from "./store-copy";
import Logo from "./Logo";
import Preferences from "./Preferences";
import Navbar from "./Navbar";

export default function StoreHeader({ locale }: { locale: Locale }) {
  const { user, isLoading } = useGetUser();
  const { cartProducts } = useGetUserCartItems();
  const count = cartProducts?.cartItems.length ?? 0;
  const pathname = usePathname();
  const catalog = catalogPath(locale);
  const onCatalog = pathname === catalog || pathname.startsWith(catalog + "/category/");
  const copy = storeCopy[locale];
  const accountHref = user ? panelPath("", locale) : authPath("/login", null, locale);
  return (
    <header className="store-header">
      <div className="shell header-inner">
        <NavigationDrawer label={copy.menu} locale={locale}>
          <Navbar locale={locale} mobile />
          {user && (
            <div className="mb-5 grid border-y py-2 font-medium">
              <Link className="py-3" href={favoritesPath(locale)}>
                {locale === "fa" ? "علاقه‌مندی‌ها" : "Favorites"}
              </Link>
              <Link className="py-3" href={purchasesPath(locale)}>
                {locale === "fa" ? "سوابق خرید" : "Purchase history"}
              </Link>
            </div>
          )}
          <Link className="action w-full" href={accountHref}>
            <HiOutlineUser /> {user?.username || copy.login}
          </Link>
        </NavigationDrawer>
        <Logo locale={locale} />
        <Navbar locale={locale} />
        <div className="header-actions">
          {!onCatalog && (
            <form action={catalog} role="search" className="header-search">
              <button aria-label={catalogCopy[locale].search}>
                <HiMagnifyingGlass />
              </button>
              <input
                type="search"
                name="s"
                dir="auto"
                maxLength={200}
                required
                placeholder={catalogCopy[locale].searchProducts}
                aria-label={catalogCopy[locale].searchProducts}
              />
            </form>
          )}
          {!onCatalog && (
            <Link href={catalog} aria-label={catalogCopy[locale].search} className="icon-btn search-trigger">
              <HiMagnifyingGlass />
            </Link>
          )}
          <Preferences locale={locale} />
          {isLoading ? (
            <span className="icon-btn account-icon" aria-hidden="true">
              <HiOutlineUser />
            </span>
          ) : (
            <Link
              href={accountHref}
              className="icon-btn account-icon"
              aria-label={user?.username || copy.login}
              title={user?.username || copy.login}
            >
              <HiOutlineUser />
            </Link>
          )}
          <Link className="icon-btn" href={cartPath(locale)} aria-label={copy.shoppingCart}>
            <HiOutlineShoppingBag />
            {count > 0 && <span className="bag-count">{count.toLocaleString(locale)}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
