"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Locale } from "@/routing/paths";

export default function RefreshError({ locale = "en" }: { locale?: Locale }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <section role="alert" className="mx-auto flex max-w-xl flex-col items-center gap-4 p-8 text-center">
      <p>{locale === "fa" ? "بارگیری محتوا انجام نشد. دوباره تلاش کنید." : "We couldn't load this content. Please try again."}</p>
      <button type="button" disabled={pending} onClick={() => startTransition(() => router.refresh())}
        className="rounded-xl bg-violet-500 px-5 py-3 text-white">
        {locale === "fa" ? (pending ? "در حال تلاش دوباره…" : "تلاش دوباره") : (pending ? "Trying again…" : "Try again")}
      </button>
    </section>
  );
}
