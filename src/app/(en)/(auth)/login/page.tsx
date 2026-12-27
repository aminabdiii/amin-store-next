import type { Metadata } from "next";
import LogIn from "@/features/signOrLoginPage/LogIn";

export const metadata: Metadata = { title: "Log in" };
export default function EnglishLoginPage() {
  return <LogIn />;
}
