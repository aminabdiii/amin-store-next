"use client";

import type { Locale } from "@/routing/paths";
import SignIn from "../features/signOrLoginPage/SignIn";

function SignInPage({ locale = "en" }: { locale?: Locale }) {
  return <SignIn locale={locale} />;
}

export default SignInPage;
