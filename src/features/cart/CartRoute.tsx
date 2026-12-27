import { Suspense } from "react";
import Link from "next/link";
import AuthGate from "@/ui/AuthGate";
import PageLoader from "@/ui/PageLoader";
import { purchasesPath, type Locale } from "@/routing/paths";
import CartPage from "@/views/CartPage";

export default function CartRoute({ locale }: { locale: Locale }) {
  return (
    <Suspense fallback={<PageLoader locale={locale} />}>
      <AuthGate locale={locale}>
        <div className="shell mt-8 flex flex-wrap items-center gap-3">
          <h1 className="page-title me-auto">{locale === "fa" ? "سبد خرید" : "Shopping cart"}</h1>
          {locale === "fa" && (
            <Link href={purchasesPath(locale)} className="text-sm font-semibold underline">
              سوابق خرید
            </Link>
          )}{" "}
        </div>
        <CartPage locale={locale} />
      </AuthGate>
    </Suspense>
  );
}
