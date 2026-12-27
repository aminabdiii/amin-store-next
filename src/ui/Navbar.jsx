import {
  HiArrowRightEndOnRectangle,
  HiChevronDown,
  HiOutlineShoppingCart,
  HiOutlineUser,
} from "react-icons/hi2";
import Link from "next/link";

import styles from "@/Styles/Navbar.module.css";
import SubMenuContainer from "./SubMenuContainer";
import { CircularProgress } from "@mui/material";
import { authPath, cartPath, catalogPath } from "@/routing/paths";
import { storeCopy } from "./store-copy";

function Navbar({ user, isLoading, cartProductLength, gettingCartItems, locale }) {
  const copy = storeCopy[locale];
  return (
    <nav aria-label={copy.store} className="hidden md:block">
      <ul
        className="relative font-semibold text-gray-900 md:flex md:items-center md:gap-x-[23px] md:gap-y-5 md:text-sm md:uppercase xl:gap-x-8"
        id="desktop-nav"
      >
        <li>
          <Link className={`py-8 ${styles["animate-border"]}`} href={catalogPath(locale)}>
            {copy.products}
          </Link>
        </li>
        <li className="group relative">
          <button type="button"
            className={`py-8 ${styles["animate-border"]} cursor-pointer select-none`}
          >
            <span className="p-0">
              {copy.categories}{" "}
              <HiChevronDown className="inline transition-transform group-hover:-rotate-180" />
            </span>
          </button>
          <SubMenuContainer locale={locale} />
        </li>
        <li>
          <Link className={`py-8 ${styles["animate-border"]}`} href="/about-us">
            {copy.about}
          </Link>
        </li>
        <li>
          <Link className="py-8" href={cartPath(locale)} aria-label={copy.shoppingCart}>
            <div className="relative">
              <HiOutlineShoppingCart size={40} />
              {user?.id && (
                <span
                  className={`absolute -end-2 -top-2 rounded-full px-2 py-1 text-xs text-white ${gettingCartItems ? "animate-pulse bg-gray-500" : "bg-violet-500"}`}
                >
                  {user?.id && gettingCartItems ? "0" : cartProductLength}
                </span>
              )}
            </div>
          </Link>
        </li>
        <li className="max-w-[169px] text-sm">
          {isLoading && <CircularProgress color="secondary" />}

          {!isLoading && user?.username && (
            <Link className={`py-8 normal-case`} href="/userPanel">
              <div className="flex items-center gap-1 rounded-full bg-gray-100 px-5 py-2">
                <HiOutlineUser size={24} />
                {user.username.slice(0, 12)}
              </div>
            </Link>
          )}
          {!isLoading && !user?.username && (
            <Link className={`py-8`} href={authPath("/login", null, locale)}>
              <div className="flex items-center gap-1 rounded-full bg-gray-100 px-5 py-2">
                <HiArrowRightEndOnRectangle size={24} />
                {copy.login}
              </div>
            </Link>
          )}
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;
