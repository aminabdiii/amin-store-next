import type { Metadata } from "next";
import { Suspense } from "react";
import AuthGate from "@/ui/AuthGate";
import PageLoader from "@/ui/PageLoader";
import UserPanel from "@/features/UserPanel/UserPanel";

export const metadata: Metadata = { title: "Account", robots: { index: false, follow: false } };

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main-content">
      <Suspense fallback={<PageLoader />}>
        <AuthGate><UserPanel>{children}</UserPanel></AuthGate>
      </Suspense>
    </main>
  );
}
