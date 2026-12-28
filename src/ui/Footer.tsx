import type { Locale } from "@/routing/paths";
import Link from "next/link";
import { FiGithub, FiMail, FiSend } from "react-icons/fi";
import { catalogPath, aboutPath, articlesPath } from "@/routing/paths";
import { storeCopy } from "./store-copy";
import Logo from "./Logo";

export default function Footer({ locale }: { locale: Locale }) {
  const copy = storeCopy[locale];
  return (
    <footer className="store-footer">
      <div className="shell flex flex-wrap items-center justify-between gap-6 py-10">
        <Logo locale={locale} />
        <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
          <Link href={catalogPath(locale)}>{copy.allProducts}</Link>
          <Link href={articlesPath(locale)}>{copy.articles}</Link>
          <Link href={aboutPath(locale)}>{copy.about}</Link>
        </div>
        <div className="flex items-center gap-1">
          <a className="icon-btn" href="https://github.com/aminabdiii" aria-label="GitHub">
            <FiGithub />
          </a>
          <a className="icon-btn" href="https://t.me/AminAP9" aria-label="Telegram">
            <FiSend />
          </a>
          <a className="icon-btn" href="mailto:aminabdiii2006@gmail.com" aria-label="Email">
            <FiMail />
          </a>
        </div>
      </div>
    </footer>
  );
}
