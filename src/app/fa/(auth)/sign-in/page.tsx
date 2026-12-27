import type { Metadata } from "next";
import SignIn from "@/views/SignInPage";

export const metadata: Metadata = { title: "ساخت حساب کاربری" };

export default function PersianSignInPage() {
  return <SignIn locale="fa" />;
}
