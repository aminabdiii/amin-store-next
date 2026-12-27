import type { Metadata } from "next";
import CartRoute from "@/features/cart/CartRoute";

export const metadata: Metadata = { title: "Shopping cart", robots: { index: false, follow: false } };

export default function CartPage() {
  return <CartRoute locale="en" />;
}
