import StoreDocument, { storeMetadata } from "@/ui/StoreDocument";
import StoreFrame from "@/ui/StoreFrame";

export const metadata = {
  ...storeMetadata,
  description: "محصولات و پیشنهادهای فروشگاه امین را ببینید.",
};

export default function PersianLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreDocument locale="fa">
      <StoreFrame locale="fa">{children}</StoreFrame>
    </StoreDocument>
  );
}
