"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useGetUser } from "@/hooks/useGetUser";
import { authPath, getReturnPath, panelPath } from "@/routing/paths";
import PageLoader from "./PageLoader";
import QueryError from "./QueryError";

export default function AuthGate({ mode = "member", children }: {
  mode?: "guest" | "member" | "admin";
  children: ReactNode;
}) {
  const { user, isLoading, error, refetch } = useGetUser();
  const pathname = usePathname();
  const search = useSearchParams();
  const router = useRouter();
  const returnTo = pathname + (search.size ? `?${search}` : "");
  let target: string | undefined;
  if (!isLoading && !error) {
    if (mode === "guest" && user) target = getReturnPath(search.get("returnTo"));
    if (mode !== "guest" && !user) target = authPath("/login", returnTo);
    if (mode === "admin" && user && user.role !== "ADMIN") target = panelPath();
  }
  useEffect(() => {
    if (target) router.replace(target);
  }, [router, target]);
  if (error) return <QueryError onRetry={refetch} />;
  if (isLoading || target) return <PageLoader />;
  return children;
}
