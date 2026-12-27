"use client";

import { authPath, getReturnPath } from "../../routing/paths";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Logo from "../../ui/Logo";
import { authCopy } from "./auth-copy";
import { useState } from "react";
import { Button } from "@mui/material";
import { Login } from "@mui/icons-material";
import { useForm } from "react-hook-form";

import useLoginUser from "./useLoginUser";

function LogIn({ locale = "en" }) {
  const copy = authCopy[locale];
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();
  const router = useRouter();
  const returnTo = useSearchParams().get("returnTo");
  const [isShowPassword, setIsShowPassword] = useState(false);

  const { login, isPending } = useLoginUser(locale);

  function onLogin(values) {
    const { email, password } = values;

    login(
      { email, password },
      {
        onSettled: () => reset(),
        onSuccess: () => router.replace(getReturnPath(returnTo, locale)),
      },
    );
  }

  return (
    <section className="flex min-h-dvh w-full flex-col items-center gap-8 bg-gray-100 p-5 xs:justify-center">
      <div className="scale-125">
        <Logo locale={locale} />
      </div>

      <form
        onSubmit={handleSubmit(onLogin)}
        className="relative z-10 mx-auto w-full max-w-sm rounded-lg bg-white p-5 shadow-md shadow-[#3f4bff]"
      >
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <h1 className="text-3xl font-black text-[#3f4bff]">{copy.login}</h1>
          </div>
          <div className="flex w-full flex-col gap-4">
            <div>
              <input
                type="email" autoComplete="email"
                className="w-full rounded border p-2 px-3 outline-none focus:ring-2 focus:ring-[#3f4bff]"
                placeholder={copy.email} aria-label={copy.email} dir="ltr"
                {...register("email", {
                  required: copy.emailRequired,
                  pattern: {
                    value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                    message: copy.emailPattern,
                  },
                })}
              />
              {errors["email"]?.message && (
                <span className="block px-3 py-1 text-xs font-medium text-red-400">
                  {errors["email"]?.message}
                </span>
              )}
            </div>
            <div>
              <input
                type={isShowPassword ? "text" : "password"}
                className="w-full rounded border p-2 px-3 outline-none focus:ring-2 focus:ring-[#3f4bff]"
                placeholder={copy.password} aria-label={copy.password} dir="ltr" autoComplete="current-password"
                {...register("password", {
                  required: copy.passwordRequired,
                  maxLength: {
                    value: 128,
                    message: copy.maxLength(128),
                  },
                })}
              />
              {errors["password"]?.message && (
                <span className="block px-3 py-1 text-xs font-medium text-red-400">
                  {errors["password"]?.message}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-gray-600">
            <div className="flex gap-1">
              <label htmlFor="show-password" className="cursor-pointer">
                {copy.showPassword}
              </label>
              <input
                id="show-password"
                name="showPassword"
                type="checkbox"
                value={isShowPassword}
                onChange={() => setIsShowPassword((show) => !show)}
                className="cursor-pointer accent-violet-500"
              />
            </div>
            <div>
              <Link href={authPath("/sign-in", returnTo, locale)}>
                {copy.createAccount}
              </Link>
            </div>
          </div>

            <Button
              type="submit"
              variant="contained"
              startIcon={<Login />}
              disabled={isPending}
              className={`w-full rounded-lg !bg-[#3f4bff] py-1 !font-montserrat !font-semibold !text-white active:!bg-[#3f4bff]${isPending ? "!cursor-wait opacity-50" : ""}`}
            >
              {copy.login}
            </Button>
        </div>
      </form>
    </section>
  );
}

export default LogIn;
