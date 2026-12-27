import StoreFrame from "@/ui/StoreFrame";

export default function PersianStoreLayout({ children }: { children: React.ReactNode }) {
  return <StoreFrame locale="fa">{children}</StoreFrame>;
}
