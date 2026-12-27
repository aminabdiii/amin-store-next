import type { Metadata } from "next";
import LogIn from "@/features/signOrLoginPage/LogIn";

export const metadata: Metadata = { title: "ورود" };

export default function PersianLoginPage() {
  return <LogIn locale="fa" />;
}
