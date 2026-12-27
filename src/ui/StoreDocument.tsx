import type { Metadata } from "next";
import localFont from "next/font/local";
import { siteName, siteUrl } from "@/lib/site";
import type { Locale } from "@/routing/paths";
import Providers from "@/app/providers";
import "../Styles/index.css";

const montserrat = localFont({
  src: [
    { path: "../../public/fonts/Montserrat/Montserrat-VariableFont_wght.ttf", weight: "100 900" },
    {
      path: "../../public/fonts/Montserrat/Montserrat-Italic-VariableFont_wght.ttf",
      weight: "100 900",
      style: "italic",
    },
  ],
  variable: "--font-montserrat",
  display: "swap",
  preload: false,
});

export const storeMetadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: siteName, template: `%s | ${siteName}` },
  description: "Explore the Amin Store catalog, offers and shopping guides.",
  icons: { icon: "/brand/icon-192.png", apple: "/brand/icon-192.png" },
  openGraph: {
    type: "website",
    siteName,
    images: [{ url: "/campaigns/sound.webp", alt: siteName }],
  },
};

export default function StoreDocument({
  locale,
  children,
  fontClassName = "",
}: {
  locale: Locale;
  children: React.ReactNode;
  fontClassName?: string;
}) {
  return (
    <html
      suppressHydrationWarning
      lang={locale}
      dir={locale === "fa" ? "rtl" : "ltr"}
      className={`${montserrat.variable} ${fontClassName}`}
    >
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
let mode;
try { mode=localStorage.getItem("theme"); } catch {}
const root=document.documentElement;
root.dataset.theme=mode==="dark"||mode==="light"?mode:"system";
root.classList.toggle("dark",mode==="dark"||(root.dataset.theme==="system"&&matchMedia("(prefers-color-scheme: dark)").matches));
})();`,
          }}
        />

        <a
          href="#main-content"
          className="sr-only z-50 focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:rounded focus:bg-white focus:p-3"
        >
          {locale === "fa" ? "رفتن به محتوای اصلی" : "Skip to content"}
        </a>
        <Providers locale={locale}>{children}</Providers>
      </body>
    </html>
  );
}
