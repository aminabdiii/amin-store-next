import QueryError from "./QueryError";
import { createContext, useContext, useState } from "react";
import { createPortal } from "react-dom";
import {
  HiArrowRightEndOnRectangle,
  HiBars3BottomRight,
  HiOutlineHome,
  HiOutlineShoppingBag,
  HiOutlineShoppingCart,
  HiOutlineSquares2X2,
  HiOutlineSwatch,
  HiOutlineUser,
  HiOutlineUsers,
} from "react-icons/hi2";
import Link from "next/link";
import { useCategories } from "../hooks/useCategories";
import { authPath, cartPath, catalogPath } from "@/routing/paths";
import { storeCopy } from "./store-copy";

import Loader from "./Loader";
import SubMenuItem from "./SubMenuItem";

const NavbarContext = createContext();

function VerticalNav({ children }) {
  const [isOpen, setOpenId] = useState(false);
  const [isOpenModalCategory, setIsOpenModalCategory] = useState(false);

  const open = setOpenId;

  return (
    <NavbarContext.Provider
      value={{ isOpen, open, isOpenModalCategory, setIsOpenModalCategory }}
    >
      {children}
    </NavbarContext.Provider>
  );
}
function Toggle({ cartProductLength, locale }) {
  const { open, isOpen } = useContext(NavbarContext);
  const copy = storeCopy[locale];
  return (
    <div className="absolute end-2 flex gap-x-5 md:hidden">
      <Link className="relative" href={cartPath(locale)} aria-label={copy.shoppingCart}>
        <HiOutlineShoppingCart className="h-9 w-9 xs:h-10 xs:w-10" />
        <span className="absolute -end-2 -top-2 rounded-full bg-violet-500 px-2 text-white">
          {cartProductLength}
        </span>
      </Link>

      <button type="button" aria-label={copy.menu} aria-expanded={isOpen} onClick={() => open((open) => !open)}>
        <HiBars3BottomRight className="h-9 w-9 xs:h-10 xs:w-10" />
      </button>
    </div>
  );
}
function Window({ user, cartProductLength, locale }) {
  const { isOpen, open, setIsOpenModalCategory } = useContext(NavbarContext);
  const copy = storeCopy[locale];

  return (
    <div inert={!isOpen}
      className={`fixed start-0 top-0 z-30 w-8/12 rounded-ee-2xl bg-white shadow-xl transition-all ease-in xs:w-1/2 ${
        isOpen ? "translate-x-0" : "ltr:-translate-x-full rtl:translate-x-full"
      } md:hidden`}
    >
      <p className="base-gradient bg-gradient-to-r bg-clip-text py-5 text-center text-2xl font-bold text-transparent">
        AMiN STORE
      </p>
      <ul className="divide-y capitalize" onClick={() => open(false)}>
        <li>
          {user?.username ? (
            <Link
              className="flex flex-wrap items-center gap-3 p-4 xs:p-5"
              href="/userPanel"
            >
              <HiOutlineUser size={23} />
              <span>{user.username}</span>
            </Link>
          ) : (
            <Link
              href={authPath("/login", null, locale)}
              className="flex flex-wrap items-center gap-3 p-4 xs:p-5"
            >
              <HiArrowRightEndOnRectangle size={23} />
              <span>{copy.login}</span>
            </Link>
          )}
        </li>
        <li>
          <Link
            href="/home"
            className="flex flex-wrap items-center gap-3 p-4 xs:p-5"
          >
            <HiOutlineHome size={23} />
            <span>{copy.home}</span>
          </Link>
        </li>
        <li>
          <Link
            href={catalogPath(locale)}
            className="flex flex-wrap items-center gap-3 p-4 xs:p-5"
          >
            <HiOutlineSquares2X2 size={23} />
            <span>{copy.products}</span>
          </Link>
        </li>
        <li>
          <button type="button"
            onClick={() => setIsOpenModalCategory(true)}
            className="flex cursor-pointer flex-wrap items-center gap-3 p-4 xs:p-5"
          >
            <HiOutlineSwatch size={23} />
            <span>{copy.categories}</span>
          </button>
        </li>
        <li>
          <Link
            href={cartPath(locale)}
            className="flex flex-wrap items-center justify-between gap-3 p-4 xs:p-5"
          >
            <span className="flex items-center gap-3">
              <HiOutlineShoppingBag size={23} />
              {copy.cart}
            </span>
            <span className="rounded-full bg-violet-500 px-2 text-white">
              {cartProductLength}
            </span>
          </Link>
        </li>
        <li><Link href="/articles" className="block p-4 xs:p-5">{copy.articles}</Link></li>
        <li>
          <Link
            href="/about-us"
            className="flex flex-wrap items-center justify-between gap-3 p-4 xs:p-5"
          >
            <span className="flex items-center gap-3">
              <HiOutlineUsers size={23} />
              {copy.about}
            </span>
          </Link>
        </li>
      </ul>
    </div>
  );
}

function CategoryModal({ locale }) {
  const { categories = [], isLoading, error, refetch } = useCategories();

  const { isOpenModalCategory, setIsOpenModalCategory } =
    useContext(NavbarContext);

  return (
    <div
      className={`fixed left-0 right-0 top-[60.2px] z-20 flex h-auto w-auto translate-y-5 justify-center overflow-hidden rounded-2xl border border-y-2 border-y-violet-500 bg-white shadow-xl transition-all duration-200 group-hover:z-10 group-hover:translate-y-0 md:hidden ${isOpenModalCategory ? `visible opacity-100` : `invisible opacity-0`} w-full scale-[.95]`}
      id="CategoryModal"
    >
      {error && <QueryError locale={locale} onRetry={refetch} />}
      {isLoading ? (
        <Loader />
      ) : (
        <ul
          className="grid w-full grid-cols-2 text-[11px] leading-none vxs:text-xs sm:grid-cols-3"
          onClick={() => setIsOpenModalCategory(false)}
        >
          {categories.length > 0 &&
            categories.map((subMenu) => {
              return <SubMenuItem key={subMenu.id} subMenu={subMenu} locale={locale} />;
            })}
        </ul>
      )}
    </div>
  );
}

function Overlay() {
  const { open, isOpen, isOpenModalCategory, setIsOpenModalCategory } =
    useContext(NavbarContext);

  if (!isOpen && !isOpenModalCategory) return null;

  return createPortal(
    <div
      onClick={() => {
        open(false);
        setIsOpenModalCategory(false);
      }}
      className={`fixed inset-0 z-10 h-dvh bg-black/40 transition-all duration-200 ${
        isOpen || isOpenModalCategory
          ? "visible opacity-100"
          : "invisible opacity-0"
      } md:hidden`}
    ></div>,
    document.body,
  );
}

VerticalNav.Toggle = Toggle;
VerticalNav.Window = Window;
VerticalNav.Overlay = Overlay;
VerticalNav.CategoryModal = CategoryModal;

export default VerticalNav;
