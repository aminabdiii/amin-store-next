"use client";


import { useGetUser } from "../hooks/useGetUser";
import { useGetUserCartItems } from "../features/cart/useGetUserCartItems";

import VerticalNav from "./VerticalNav";
import Logo from "./Logo";
import Navbar from "./Navbar";

function StoreHeader({ locale }) {
  const { user, isLoading } = useGetUser();

  const { cartProducts, isLoading: gettingCartItems } = useGetUserCartItems({
    userId: user?.id,
  });
  const cartProductLength = cartProducts?.cartItems?.length;

  return (
    <>
      <header className="bg-white shadow md:sticky md:inset-x-0 md:top-0 md:z-20">
        <div className="relative mx-auto flex w-full max-w-7xl items-center justify-between gap-6 p-3">
          <Logo locale={locale} />

          <VerticalNav>
            <VerticalNav.Toggle locale={locale} cartProductLength={cartProductLength} />
            <VerticalNav.Window
              locale={locale}
              user={user}
              cartProductLength={cartProductLength}
            />
            <VerticalNav.Overlay />
            <VerticalNav.CategoryModal locale={locale} />
          </VerticalNav>

          <Navbar
            locale={locale}
            user={user}
            isLoading={isLoading}
            cartProductLength={cartProductLength}
            gettingCartItems={gettingCartItems}
          />
        </div>
      </header>
    </>
  );
}

export default StoreHeader;
