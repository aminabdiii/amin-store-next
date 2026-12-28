"use client";

import { ErrorBoundary } from "react-error-boundary";
import { usePathname } from "next/navigation";
import QueryError from "./QueryError";

export default function ContentBoundary({ children, locale = "en" }) {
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
