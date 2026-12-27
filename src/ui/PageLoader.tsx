import type { Locale } from "@/routing/paths";

export default function PageLoader({ locale = "en" }: { locale?: Locale }) {
  return (
    <div role="status" className="flex min-h-[16rem] items-center justify-center">
      <span
        aria-hidden
        className="size-9 rounded-full border-4 border-[var(--line)] border-t-[var(--ink)] motion-safe:animate-spin"
      />
      <span className="sr-only">{locale === "fa" ? "در حال بارگیری…" : "Loading…"}</span>
    </div>
  );
}
