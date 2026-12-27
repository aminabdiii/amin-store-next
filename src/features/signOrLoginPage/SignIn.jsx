import { authPath, getReturnPath } from "../../routing/paths";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Logo from "../../ui/Logo";
import { useState } from "react";
import { Button } from "@mui/material";
import { Login } from "@mui/icons-material";
import { useForm, useWatch } from "react-hook-form";

import { useSignInUser } from "./useSignInUser";

function SignIn() {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm();

  const router = useRouter();
  const returnTo = useSearchParams().get("returnTo");
  const { signIn, isPending } = useSignInUser();
  const [isShowPassword, setIsShowPassword] = useState(false);

  const password = useWatch({ control, name: "password" });

  function onSubmit(values) {
    const { fullName, userName, email, password } = values;

    signIn(
      { fullName, userName, email, password },
      {
        onSuccess: (data) => {
          router.replace(data.user ? getReturnPath(returnTo) : "/home");
          reset();
        },
      },
    );
  }

  return (
    <section className="flex min-h-dvh w-full flex-col items-center gap-8 bg-gray-100 p-5 xs:justify-center">
      <div className="scale-125">
        <Logo />
      </div>

      <form
        className="relative z-10 mx-auto w-full max-w-sm rounded-lg bg-white p-5 shadow-md shadow-[#3f4bff]"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <h1 className="text-3xl font-black text-[#3f4bff]">Sign Up</h1>
          </div>
          <div className="flex w-full flex-col gap-4">
            <div>
              <input
                type="text"
                className="w-full rounded border p-2 px-3 outline-none focus:ring-2 focus:ring-[#3f4bff]"
                placeholder="Full name" aria-label="Full name" autoComplete="name"
                {...register("fullName", {
                  required: "Full name is required.",
                  maxLength: {
                    value: 200,
                    message: "Use at most 200 characters.",
                  },
                  validate: (value) =>
                    !!value.trim() || "Enter your full name.",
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
                placeholder="Username" aria-label="Username" autoComplete="username"
                {...register("userName", {
                  required: "Username is required.",
                  minLength: {
                    value: 3,
                    message: "Use at least 3 characters.",
                  },
                  maxLength: {
                    value: 100,
                    message: "Use at most 100 characters.",
                  },
                  pattern: {
                    value: /^[a-zA-Z0-9_.-]+$/,
                    message:
                      "Use letters, numbers, underscores, dots or hyphens.",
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
                placeholder="Email address" aria-label="Email address" autoComplete="email"
                {...register("email", {
                  required: "email field is required",
                  pattern: {
                    value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                    message:
                      "Email must include letters, numbers, and @, with at least 8 characters",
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
                placeholder="Password" aria-label="Password" autoComplete="new-password"
                {...register("password", {
                  required: "Password is required.",
                  minLength: {
                    value: 12,
                    message: "Use at least 12 characters.",
                  },
                  maxLength: {
                    value: 128,
                    message: "Use at most 128 characters.",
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
                placeholder="Confirm password" aria-label="Confirm password" autoComplete="new-password"
                {...register("confirmPassword", {
                  required: "confirm password field is required",
                  validate: (value) =>
                    value === password ||
                    "Password & confirm password must be the same",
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
                show Password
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
              <Link href={authPath("/login", returnTo)}>
                Already have account?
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
              Sign In
            </Button>
        </div>
      </form>
    </section>
  );
}

export default SignIn;
