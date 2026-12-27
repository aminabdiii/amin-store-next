import Link from "next/link";
import type { Locale } from "@/routing/paths";

export default function LanguageLink({ locale, href }: { locale: Locale; href: string }) {
  return (
    <Link href={href} hrefLang={locale} lang={locale}
      className="shrink-0 rounded-lg border px-3 py-2 text-sm font-semibold">
      {locale === "fa" ? "فارسی" : "English"}
    </Link>
  );
}
