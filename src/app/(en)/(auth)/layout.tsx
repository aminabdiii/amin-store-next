import type { Metadata } from "next";
import { Suspense } from "react";
import AuthGate from "@/ui/AuthGate";
import PageLoader from "@/ui/PageLoader";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main-content">
      <Suspense fallback={<PageLoader />}>
        <AuthGate mode="guest">{children}</AuthGate>
      </Suspense>
    </main>
  );
}
