import StoreFrame from "@/ui/StoreFrame";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return <StoreFrame locale="en">{children}</StoreFrame>;
}
