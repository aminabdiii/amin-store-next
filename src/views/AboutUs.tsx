import type { Locale } from "@/routing/paths";
import Image from "next/image";
import Link from "next/link";
import { catalogPath } from "../routing/paths";
export default function AboutUs({ locale }: { locale: Locale }) {
  const fa = locale === "fa";
  return (
    <div className="shell page-content grid items-center gap-8 md:grid-cols-2 lg:gap-20">
      <div className="space-y-6">
        <h1 className="page-title">{fa ? "سلام، من امین عبدی‌ام" : "Hi, I’m Amin Abdi"}</h1>
        <p className="max-w-prose leading-8 text-[var(--muted)]">
          {fa
            ? "مهندس نرم‌افزارم. از کشف مسئله تا طراحی و پیاده‌سازی راه‌حل، از تمام مسیر ساخت نرم‌افزار لذت می‌برم."
            : "I’m a software engineer. I enjoy every part of building software, from figuring out what people need to designing a solution and writing the code."}
        </p>
        <p className="max-w-prose leading-8 text-[var(--muted)]">
          {fa ? (
            <>
              فروشگاه را با <bdi dir="ltr">Next.js</bdi> و <bdi dir="ltr">NestJS</bdi> ساختم. یکی از چالش‌ها
              این بود که اگر پاسخ سرور به خریدار نرسید، بتواند دوباره تلاش کند بدون اینکه سفارش تکراری ثبت شود
              یا موجودی دوباره کم شود.
            </>
          ) : (
            "I built this store with Next.js and NestJS. One challenge was making sure shoppers could retry checkout after a lost connection without placing a second order or deducting stock twice."
          )}
        </p>
        <div className="flex flex-wrap gap-5">
          <a
            className="underline"
            href={fa ? "https://aminabdi.vercel.app/fa" : "https://aminabdi.vercel.app"}
          >
            {fa ? "نمونه‌کارهای من" : "My portfolio"}
          </a>
          <a
            className="underline"
            href={fa ? "https://aminabdi.vercel.app/fa#contact" : "https://aminabdi.vercel.app#contact"}
          >
            {fa ? "تماس با من" : "Get in touch"}
          </a>
        </div>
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
