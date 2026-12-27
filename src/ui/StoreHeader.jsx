"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HiBars2, HiMagnifyingGlass, HiOutlineShoppingBag, HiOutlineUser, HiXMark } from "react-icons/hi2";
import { useGetUser } from "../hooks/useGetUser";
import { useGetUserCartItems } from "../features/cart/useGetUserCartItems";
import { authPath, cartPath, catalogPath, favoritesPath, purchasesPath } from "@/routing/paths";
import { catalogCopy } from "@/features/products/catalog-copy";
import { storeCopy } from "./store-copy";
import Logo from "./Logo";
import Preferences from "./Preferences";
import Navbar from "./Navbar";

export default function StoreHeader({ locale }) {
  const { user, isLoading } = useGetUser();
  const { cartProducts } = useGetUserCartItems();
  const count = cartProducts?.cartItems.length ?? 0;
  const pathname = usePathname();
  const catalog = catalogPath(locale);
  const onCatalog = pathname === catalog || pathname.startsWith(catalog + "/category/");
  const copy = storeCopy[locale];
  const accountHref = user ? "/userPanel" : authPath("/login", null, locale);
  const menu = useRef(null);
  const [open, setOpen] = useState(false);

  function closeMenu() {
    menu.current.close();
    setOpen(false);
  }

  return (
    <header className="store-header">
      <div className="shell header-inner">
        <button
          type="button"
          className="icon-btn menu-trigger"
          aria-label={copy.menu}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => {
            menu.current.showModal();
            setOpen(true);
          }}
        >
          <HiBars2 />
        </button>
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
      <dialog
        ref={menu}
        className="store-drawer"
        aria-label={copy.menu}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === menu.current || event.target.closest("a")) closeMenu();
        }}
      >
        <div className="min-h-full p-5">
          <div className="flex items-center justify-between border-b pb-5">
            <Logo locale={locale} />
            <button type="button" className="icon-btn" aria-label={copy.closeMenu} onClick={closeMenu}>
              <HiXMark />
            </button>
          </div>
          {open && <Navbar locale={locale} mobile />}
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
        </div>
      </dialog>
    </header>
  );
}
