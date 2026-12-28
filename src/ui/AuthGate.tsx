"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ApiError } from "@/services/apiClient";
import { useGetUser } from "@/hooks/useGetUser";
import { authPath, getReturnPath, panelPath, type Locale } from "@/routing/paths";
import PageLoader from "./PageLoader";
import QueryError from "./QueryError";

export default function AuthGate({
  mode = "member",
  locale = "en",
  children,
}: {
  mode?: "guest" | "member" | "admin";
  locale?: Locale;
  children: ReactNode;
}) {
  const { user, isLoading, error, refetch } = useGetUser();
  const pathname = usePathname();
  const search = useSearchParams();
  const router = useRouter();
  const returnTo = pathname + (search.size ? `?${search}` : "");
  let target: string | undefined;
  if (!isLoading && !error) {
    if (mode === "guest" && user) target = getReturnPath(search.get("returnTo"), locale);
    if (mode !== "guest" && !user) target = authPath("/login", returnTo, locale);
    if (mode === "admin" && user && user.role !== "ADMIN") target = panelPath(undefined, locale);
  }
  useEffect(() => {
    if (target) router.replace(target);
  }, [router, target]);
  // Keep the mounted editor through a transient background failure.
  const backgroundFailure =
    user &&
    mode !== "guest" &&
    (mode !== "admin" || user.role === "ADMIN") &&
    error instanceof ApiError &&
    (!error.statusCode || error.statusCode >= 500);
  if (error && !backgroundFailure) return <QueryError onRetry={refetch} locale={locale} />;
  if (isLoading || target) return <PageLoader locale={locale} />;
  return children;
}
