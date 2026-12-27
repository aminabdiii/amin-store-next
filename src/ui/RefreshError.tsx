"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Locale } from "@/routing/paths";

export default function RefreshError({ locale = "en" }: { locale?: Locale }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <section role="alert" className="empty-state mx-auto my-6 max-w-xl">
      <p>
        {locale === "fa"
          ? "بارگیری محتوا انجام نشد. دوباره تلاش کنید."
          : "We couldn't load this content. Please try again."}
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => router.refresh())}
        className="action"
      >
        {locale === "fa"
          ? pending
            ? "در حال تلاش دوباره…"
            : "تلاش دوباره"
          : pending
            ? "Trying again…"
            : "Try again"}
      </button>
    </section>
  );
}
