"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";
import QueryError from "@/ui/QueryError";

export default function RouteError({ reset }: { reset: () => void }) {
  const router = useRouter();
  return <main id="main-content"><QueryError onRetry={() => startTransition(() => {
    router.refresh();
    reset();
  })} /></main>;
}
