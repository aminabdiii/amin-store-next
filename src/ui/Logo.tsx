import type { Locale } from "@/routing/paths";
import Image from "next/image";
import Link from "next/link";
import { homePath } from "@/routing/paths";

export default function Logo({ locale = "en" }: { locale?: Locale }) {
  return (
    <Link href={homePath(locale)} className="wordmark" dir="ltr" lang="en" aria-label="Amin Store">
      <Image src="/brand/mark.png" className="brand-mark" width={64} height={64} alt="" unoptimized />
      <span>
        amin<span className="brand-period">.</span>store
      </span>
    </Link>
  );
}
