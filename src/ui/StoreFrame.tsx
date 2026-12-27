import type { Locale } from "@/routing/paths";
import StoreHeader from "./StoreHeader";
import Footer from "./Footer";

export default function StoreFrame({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <StoreHeader locale={locale} />
      <main id="main-content" className="relative grow">
        {children}
      </main>
      <Footer locale={locale} />
    </div>
  );
}
