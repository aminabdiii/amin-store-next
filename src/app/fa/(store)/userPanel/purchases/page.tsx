import type { Metadata } from "next";
import { Suspense } from "react";
import Purchases from "@/features/UserPanel/purchases/Purchases";
import AuthGate from "@/ui/AuthGate";
import PageLoader from "@/ui/PageLoader";

export const metadata: Metadata = { title: "سوابق خرید", robots: { index: false, follow: false } };

export default function PersianPurchasesPage() {
  return (
    <div className="mx-auto max-w-7xl px-3 py-5 md:px-8">
      <Suspense fallback={<PageLoader locale="fa" />}>
        <AuthGate locale="fa"><Purchases locale="fa" /></AuthGate>
      </Suspense>
    </div>
  );
}
