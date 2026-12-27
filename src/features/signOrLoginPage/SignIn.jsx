import { authPath, getReturnPath } from "../../routing/paths";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Logo from "../../ui/Logo";
import { authCopy } from "./auth-copy";
import { useState } from "react";
import { Button } from "@mui/material";
import { Login } from "@mui/icons-material";
import { useForm, useWatch } from "react-hook-form";

import { useSignInUser } from "./useSignInUser";

function SignIn({ locale = "en" }) {
  const copy = authCopy[locale];
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm();

  const router = useRouter();
  const returnTo = useSearchParams().get("returnTo");
  const { signIn, isPending } = useSignInUser(locale);
  const [isShowPassword, setIsShowPassword] = useState(false);

  const password = useWatch({ control, name: "password" });

  function onSubmit(values) {
    const { fullName, userName, email, password } = values;

    signIn(
      { fullName, userName, email, password },
      {
        onSuccess: (data) => {
          router.replace(getReturnPath(data.user ? returnTo : null, locale));
          reset();
        },
      },
    );
  }

  return (
    <section className="flex min-h-dvh w-full flex-col items-center gap-8 bg-gray-100 p-5 xs:justify-center">
      <div className="scale-125">
        <Logo locale={locale} />
      </div>

      <form
        className="relative z-10 mx-auto w-full max-w-sm rounded-lg bg-white p-5 shadow-md shadow-[#3f4bff]"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <h1 className="text-3xl font-black text-[#3f4bff]">{copy.signUp}</h1>
          </div>
          <div className="flex w-full flex-col gap-4">
            <div>
              <input
                type="text"
                className="w-full rounded border p-2 px-3 outline-none focus:ring-2 focus:ring-[#3f4bff]"
                placeholder={copy.fullName} aria-label={copy.fullName} autoComplete="name"
                {...register("fullName", {
                  required: copy.fullNameRequired,
                  maxLength: {
                    value: 200,
                    message: copy.maxLength(200),
                  },
                  validate: (value) =>
                    !!value.trim() || copy.enterFullName,
                })}
              />
              {errors["fullName"]?.message && (
                <span className="block px-3 py-1 text-xs font-medium text-red-400">
                  {errors["fullName"]?.message}
                </span>
              )}
            </div>
            <div>
              <input
                type="text"
                className="w-full rounded border p-2 px-3 outline-none focus:ring-2 focus:ring-[#3f4bff]"
                placeholder={copy.username} aria-label={copy.username} dir="ltr" autoComplete="username"
                {...register("userName", {
                  required: copy.usernameRequired,
                  minLength: {
                    value: 3,
                    message: copy.minLength(3),
                  },
                  maxLength: {
                    value: 100,
                    message: copy.maxLength(100),
                  },
                  pattern: {
                    value: /^[a-zA-Z0-9_.-]+$/,
                    message: copy.usernamePattern,
                  },
                })}
              />
              {errors["userName"]?.message && (
                <span className="block px-3 py-1 text-xs font-medium text-red-400">
                  {errors["userName"]?.message}
                </span>
              )}
            </div>
            <div>
              <input
                type="text"
                className="w-full rounded border p-2 px-3 outline-none focus:ring-2 focus:ring-[#3f4bff]"
                placeholder={copy.email} aria-label={copy.email} dir="ltr" autoComplete="email"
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
                placeholder={copy.password} aria-label={copy.password} dir="ltr" autoComplete="new-password"
                {...register("password", {
                  required: copy.passwordRequired,
                  minLength: {
                    value: 12,
                    message: copy.minLength(12),
                  },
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
            <div>
              <input
                type="password"
                className="w-full rounded border p-2 px-3 outline-none focus:ring-2 focus:ring-[#3f4bff]"
                placeholder={copy.confirmPassword} aria-label={copy.confirmPassword} dir="ltr" autoComplete="new-password"
                {...register("confirmPassword", {
                  required: copy.confirmRequired,
                  validate: (value) => value === password || copy.passwordMismatch,
                })}
              />
              {errors["confirmPassword"]?.message && (
                <span className="block px-3 py-1 text-xs font-medium text-red-400">
                  {errors["confirmPassword"]?.message}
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
              <Link href={authPath("/login", returnTo, locale)}>
                {copy.haveAccount}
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
              {copy.register}
            </Button>
        </div>
      </form>
    </section>
  );
}

export default SignIn;
