"use client";

import type { Locale } from "@/routing/paths";
import Cart from "../features/cart/Cart";

function CartPage({ locale }: { locale: Locale }) {
  return <Cart locale={locale} />;
}

export default CartPage;
