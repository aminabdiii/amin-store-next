import StoreDocument, { storeMetadata } from "@/ui/StoreDocument";

export const metadata = {
  ...storeMetadata,
  description: "محصولات و پیشنهادهای فروشگاه امین را ببینید.",
};

export default function PersianLayout({ children }: { children: React.ReactNode }) {
  return <StoreDocument locale="fa">{children}</StoreDocument>;
}
