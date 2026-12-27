import type { Metadata } from "next";
import { Suspense } from "react";
import AuthGate from "@/ui/AuthGate";
import PageLoader from "@/ui/PageLoader";
import Cart from "@/views/CartPage";

export const metadata: Metadata = { title: "Shopping cart", robots: { index: false, follow: false } };

export default function CartPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <AuthGate><Cart /></AuthGate>
    </Suspense>
  );
}
