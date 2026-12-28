"use client";

import type { Locale } from "@/routing/paths";
import { ErrorBoundary } from "react-error-boundary";
import { usePathname } from "next/navigation";
import QueryError from "./QueryError";

export default function ContentBoundary({
  children,
  locale = "en",
}: {
  children: React.ReactNode;
  locale?: Locale;
}) {
  const pathname = usePathname();
  return (
    <ErrorBoundary
      resetKeys={[pathname]}
      fallbackRender={({ resetErrorBoundary }) => <QueryError locale={locale} onRetry={resetErrorBoundary} />}
    >
      {children}
    </ErrorBoundary>
  );
}
