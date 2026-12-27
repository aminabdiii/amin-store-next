import { Suspense } from "react";
import Link from "next/link";
import AuthGate from "@/ui/AuthGate";
import LanguageLink from "@/ui/LanguageLink";
import PageLoader from "@/ui/PageLoader";
import { cartPath, purchasesPath, type Locale } from "@/routing/paths";
import CartPage from "@/views/CartPage";

export default function CartRoute({ locale }: { locale: Locale }) {
  const otherLocale = locale === "fa" ? "en" : "fa";
  return (
    <Suspense fallback={<PageLoader locale={locale} />}>
      <AuthGate locale={locale}>
        <div className="mx-auto mt-5 flex max-w-7xl items-center justify-end gap-3 px-3">
          {locale === "fa" && <Link href={purchasesPath(locale)} className="text-sm font-semibold underline">سوابق خرید</Link>}
          <LanguageLink locale={otherLocale} href={cartPath(otherLocale)} />
        </div>
        <CartPage locale={locale} />
      </AuthGate>
    </Suspense>
  );
}
