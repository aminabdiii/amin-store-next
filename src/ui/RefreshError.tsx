"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function RefreshError() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <section role="alert" className="mx-auto flex max-w-xl flex-col items-center gap-4 p-8 text-center">
      <p>We couldn&apos;t load this content. Please try again.</p>
      <button type="button" disabled={pending} onClick={() => startTransition(() => router.refresh())}
        className="rounded-xl bg-violet-500 px-5 py-3 text-white">
        {pending ? "Trying again…" : "Try again"}
      </button>
    </section>
  );
}
