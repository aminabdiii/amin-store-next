import type { Metadata } from "next";
import localFont from "next/font/local";
import { siteName, siteUrl } from "@/lib/site";
import Providers from "./providers";
import "../Styles/index.css";

const montserrat = localFont({
  src: [
    { path: "../../public/fonts/Montserrat/Montserrat-VariableFont_wght.ttf", weight: "100 900" },
    { path: "../../public/fonts/Montserrat/Montserrat-Italic-VariableFont_wght.ttf", weight: "100 900", style: "italic" },
  ],
  variable: "--font-montserrat",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: siteName, template: `%s | ${siteName}` },
  description: "Explore the Amin Store catalog, offers and shopping guides.",
  icons: { icon: "/logo.webp" },
  openGraph: {
    type: "website",
    siteName,
    images: [{ url: "/hero.webp", alt: siteName }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body>
        <a href="#main-content" className="sr-only z-50 focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:rounded focus:bg-white focus:p-3">
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
