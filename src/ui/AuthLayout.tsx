import Preferences from "./Preferences";
import Image from "next/image";
import Logo from "./Logo";
import { Suspense, type ReactNode } from "react";
import type { Locale } from "@/routing/paths";
import AuthGate from "./AuthGate";
import PageLoader from "./PageLoader";

export default function AuthLayout({ children, locale }: { children: ReactNode; locale: Locale }) {
  return (
    <main id="main-content" className="grid min-h-dvh md:grid-cols-2">
      <section className="flex flex-col px-[var(--gutter)] py-7">
        <header className="flex items-center justify-between">
          <Logo locale={locale} />
          <Preferences locale={locale} />
        </header>
        <div className="mx-auto my-auto w-full max-w-sm py-12">
          <Suspense fallback={<PageLoader locale={locale} />}>
            <AuthGate mode="guest" locale={locale}>
              {children}
            </AuthGate>
          </Suspense>
        </div>
      </section>
      <div className="relative m-5 hidden overflow-hidden rounded-3xl bg-sky-100 md:block">
        <Image
          src="/campaigns/sound-mobile.webp"
          alt=""
          fill
          unoptimized
          className="object-cover object-bottom"
        />
      </div>
    </main>
  );
}
