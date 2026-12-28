import type { Registration } from "@/services/signInOrLoginApi";
import type { Locale } from "@/routing/paths";
import Toggle from "@/ui/Toggle";
import { authPath, getReturnPath } from "../../routing/paths";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AuthField from "./AuthField";
import { authCopy } from "./auth-copy";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { useSignInUser } from "./useSignInUser";

function SignIn({ locale = "en" }: { locale?: Locale }) {
  const copy = authCopy[locale];
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<Registration & { confirmPassword: string }>();

  const router = useRouter();
  const returnTo = useSearchParams().get("returnTo");
  const { signIn, isPending } = useSignInUser(locale);
  const [isShowPassword, setIsShowPassword] = useState(false);

  const password = useWatch({ control, name: "password" });

  function onSubmit(values: Registration) {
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
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-5">
      <h1 className="page-title mb-2">{copy.signUp}</h1>
      <AuthField
        label={copy.fullName}
        type="text"
        autoComplete="name"
        {...register("fullName", {
          required: copy.fullNameRequired,
          maxLength: {
            value: 200,
            message: copy.maxLength(200),
          },
          validate: (value) => !!value.trim() || copy.enterFullName,
        })}
        error={errors.fullName?.message}
      />
      <AuthField
        label={copy.username}
        type="text"
        autoComplete="username"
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
        error={errors.userName?.message}
      />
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
        autoComplete="new-password"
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
        error={errors.password?.message}
      />
      <AuthField
        label={copy.confirmPassword}
        type={isShowPassword ? "text" : "password"}
        autoComplete="new-password"
        {...register("confirmPassword", {
          required: copy.confirmRequired,
          validate: (value) => value === password || copy.passwordMismatch,
        })}
        error={errors.confirmPassword?.message}
      />
      <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium">
        {copy.showPassword}
        <Toggle checked={isShowPassword} onChange={() => setIsShowPassword((show) => !show)} />
      </label>
      <button type="submit" className="action" disabled={isPending} aria-busy={isPending}>
        {isPending ? copy.pending : copy.register}
      </button>
      <Link
        className="justify-self-center py-1 text-sm font-semibold underline underline-offset-4"
        href={authPath("/login", returnTo, locale)}
      >
        {copy.haveAccount}
      </Link>
    </form>
  );
}
export default SignIn;
