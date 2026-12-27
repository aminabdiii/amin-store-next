import type { Metadata } from "next";
import CartRoute from "@/features/cart/CartRoute";

export const metadata: Metadata = { title: "سبد خرید", robots: { index: false, follow: false } };

export default function PersianCartPage() {
  return <CartRoute locale="fa" />;
}
