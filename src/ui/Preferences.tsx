"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import ThemePicker from "./ThemePicker";
import { FiGlobe } from "react-icons/fi";
import { languagePath, type Locale } from "@/routing/paths";

function LanguageLink({ locale, search = "" }: { locale: Locale; search?: string }) {
  const pathname = usePathname();
  const label = locale === "fa" ? "فارسی" : "English";
  return (
    <Link
      href={languagePath(pathname, search, locale)}
      hrefLang={locale}
      lang={locale}
      className="language-link"
      aria-label={label}
      title={label}
    >
      <FiGlobe aria-hidden />
      <span>{label}</span>
    </Link>
  );
}

function CurrentLanguageLink({ locale }: { locale: Locale }) {
  return <LanguageLink locale={locale} search={useSearchParams().toString()} />;
}

export default function Preferences({ locale }: { locale: Locale }) {
  const target = locale === "fa" ? "en" : "fa";
  return (
    <div className="preferences">
      <Suspense fallback={<LanguageLink locale={target} />}>
        <CurrentLanguageLink locale={target} />
      </Suspense>
      <ThemePicker locale={locale} />
    </div>
  );
}
