import { Suspense, type ReactNode } from "react";
import type { Locale } from "@/routing/paths";
import AuthGate from "./AuthGate";
import PageLoader from "./PageLoader";

export default function AuthLayout({ children, locale }: { children: ReactNode; locale: Locale }) {
  return (
    <main id="main-content">
      <Suspense fallback={<PageLoader locale={locale} />}>
        <AuthGate mode="guest" locale={locale}>{children}</AuthGate>
      </Suspense>
    </main>
  );
}
