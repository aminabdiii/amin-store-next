import type { Locale } from "@/routing/paths";
import Link from "next/link";
import { homePath } from "../routing/paths";
export default function NotFound({ locale = "en" }: { locale?: Locale }) {
  return (
    <div className="shell empty-state page-content min-h-[50dvh]">
      <span className="text-6xl font-bold" aria-hidden>
        404
      </span>
      <h1 className="first-letter:uppercase">{locale === "fa" ? "صفحه پیدا نشد" : "page not found"}</h1>
      <Link href={homePath(locale)} className="action">
        {locale === "fa" ? "بازگشت به خانه" : "Back to home"}
      </Link>
    </div>
  );
}
