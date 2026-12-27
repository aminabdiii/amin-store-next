import localFont from "next/font/local";
import StoreDocument, { storeMetadata } from "@/ui/StoreDocument";

const vazirmatn = localFont({
  src: "../../../public/fonts/Vazirmatn/Vazirmatn-Variable.woff2",
  weight: "100 900",
  variable: "--font-vazirmatn",
  display: "swap",
  fallback: ["Tahoma", "Arial", "sans-serif"],
});

export const metadata = {
  ...storeMetadata,
  description: "محصولات و پیشنهادهای فروشگاه امین را ببینید.",
};

export default function PersianLayout({ children }: { children: React.ReactNode }) {
  return <StoreDocument locale="fa" fontClassName={vazirmatn.variable}>{children}</StoreDocument>;
}
