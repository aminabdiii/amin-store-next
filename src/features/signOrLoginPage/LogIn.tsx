"use client";

import type { Login } from "@/services/signInOrLoginApi";
import type { Locale } from "@/routing/paths";
import Toggle from "@/ui/Toggle";
import { authPath, getReturnPath } from "../../routing/paths";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AuthField from "./AuthField";
import { authCopy } from "./auth-copy";
import { useState } from "react";
import { useForm } from "react-hook-form";

import useLoginUser from "./useLoginUser";

function LogIn({ locale = "en" }: { locale?: Locale }) {
  const copy = authCopy[locale];
  const {
    register,
    handleSubmit,
    formState: { errors },
    resetField,
  } = useForm<Login>();
  const router = useRouter();
  const returnTo = useSearchParams().get("returnTo");
  const [isShowPassword, setIsShowPassword] = useState(false);

  const { login, isPending } = useLoginUser(locale);

  function onLogin(values: Login) {
    const { email, password } = values;

    login(
      { email, password },
      {
        onError: () => resetField("password"),
        onSuccess: () => router.replace(getReturnPath(returnTo, locale)),
      },
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit(onLogin)} className="grid gap-5">
      <h1 className="page-title mb-2">{copy.login}</h1>
      <AuthField
        label={copy.email}
        type="email"
        autoComplete="email"
        {...register("email", {
          required: copy.emailRequired,
          pattern: {
            value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
            message: copy.emailPattern,
          },
        })}
        error={errors.email?.message}
      />
      <AuthField
        label={copy.password}
        type={isShowPassword ? "text" : "password"}
        autoComplete="current-password"
        {...register("password", {
          required: copy.passwordRequired,
          maxLength: {
            value: 128,
            message: copy.maxLength(128),
          },
        })}
        error={errors.password?.message}
      />
      <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium">
        {copy.showPassword}
        <Toggle checked={isShowPassword} onChange={() => setIsShowPassword((show) => !show)} />
      </label>
      <button type="submit" className="action" disabled={isPending} aria-busy={isPending}>
        {isPending ? copy.pending : copy.login}
      </button>
      <Link
        className="justify-self-center py-1 text-sm font-semibold underline underline-offset-4"
        href={authPath("/sign-in", returnTo, locale)}
      >
        {copy.createAccount}
      </Link>
    </form>
  );
}
export default LogIn;
