import StoreDocument, { storeMetadata } from "@/ui/StoreDocument";

export const metadata = storeMetadata;

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <StoreDocument locale="en">{children}</StoreDocument>;
}
