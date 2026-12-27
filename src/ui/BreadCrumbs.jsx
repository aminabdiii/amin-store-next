import { catalogPath } from "../routing/paths";
import { FiChevronRight } from "react-icons/fi";
import Link from "next/link";

export default function BreadCrumbs({ title, category, locale = "en" }) {
  const fa = locale === "fa";
  return (
    <nav
      aria-label={fa ? "مسیر صفحه" : "Breadcrumb"}
      className="flex items-center gap-2 text-sm text-[var(--muted)]"
    >
      <Link href={catalogPath(locale)} className="hover:underline">
        {fa ? "محصولات" : "Products"}
      </Link>
      {category && (
        <>
          <FiChevronRight className="shrink-0 rtl:rotate-180" />
          <Link className="hover:underline" href={catalogPath(locale, category.slug ?? category)}>
            {category.title ?? category}
          </Link>
        </>
      )}
      <FiChevronRight className="shrink-0 rtl:rotate-180" />
      <span dir="auto" className="truncate" aria-current="page">
        {title}
      </span>
    </nav>
  );
}
