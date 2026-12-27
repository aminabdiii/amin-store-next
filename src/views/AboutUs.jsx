import Image from "next/image";
import Link from "next/link";
import { catalogPath } from "../routing/paths";
export default function AboutUs({ locale }) {
  const fa = locale === "fa";
  return (
    <div className="shell page-content grid items-center gap-8 md:grid-cols-2 lg:gap-20">
      <div className="space-y-6">
        <h1 className="page-title">{fa ? "سلام، من امین هستم." : "Hi, I’m Amin."}</h1>
        <p className="max-w-prose leading-8 text-[var(--muted)]">
          {fa
            ? "من توسعه‌دهندهٔ فول‌استک هستم. این فروشگاه بخشی از نمونه‌کارهای من در طراحی و پیاده‌سازی تجربهٔ خرید آنلاین است."
            : "I’m a full-stack developer. I built this storefront as part of my portfolio to explore how design choices shape an online shopping experience."}
        </p>
        <p className="max-w-prose leading-8 text-[var(--muted)]">
          {fa
            ? "از نحوهٔ نمایش قیمت‌ها تا انتخاب گزینه‌های محصول در موبایل، به جزئیات طراحی و پیاده‌سازی اهمیت می‌دهم. رابط فروشگاه را با Next.js و Tailwind CSS و سرویس‌های سمت سرور را با NestJS و PostgreSQL ساخته‌ام."
            : "I care about the details, from how prices are displayed to how you select product options on a phone. I built the storefront with Next.js and Tailwind CSS, and the API with NestJS and PostgreSQL."}
        </p>
        <Link className="action" href={catalogPath(locale)}>
          {fa ? "مشاهدهٔ محصولات" : "Browse products"}
        </Link>
      </div>
      <div className="relative aspect-square overflow-hidden rounded-3xl">
        <Image src="/campaigns/camera.webp" alt="" fill unoptimized className="object-cover object-right" />
      </div>
    </div>
  );
}
