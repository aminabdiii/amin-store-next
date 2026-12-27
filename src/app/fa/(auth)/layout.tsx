import type { Metadata } from "next";
import AuthLayout from "@/ui/AuthLayout";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function PersianAuthLayout({ children }: { children: React.ReactNode }) {
  return <AuthLayout locale="fa">{children}</AuthLayout>;
}
