import type { Metadata } from "next";
import SignIn from "@/views/SignInPage";

export const metadata: Metadata = { title: "Create an account" };
export default function EnglishSignInPage() {
  return <SignIn />;
}
