import type { Locale } from "@/routing/paths";
import StoreHeader from "./StoreHeader";
import Footer from "./Footer";

export default function StoreFrame({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <>
      <StoreHeader locale={locale} />
      <main id="main-content" className="relative min-h-[65dvh]">{children}</main>
      <Footer locale={locale} />
    </>
  );
}
