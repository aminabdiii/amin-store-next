import type { Locale } from "@/routing/paths";
import { categoryTitle } from "@/lib/category-title";
import { Suspense } from "react";
import { useDisclosure } from "@/hooks/useDisclosure";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { HiChevronDown, HiChevronRight } from "react-icons/hi2";
import { catalogPath, homePath, aboutPath, articlesPath } from "@/routing/paths";
import { useCategories } from "@/hooks/useCategories";
import { storeCopy } from "./store-copy";
import QueryError from "./QueryError";

function Categories({ locale }: { locale: Locale }) {
  const { categories = [], isLoading, error, refetch } = useCategories();
  const copy = storeCopy[locale];
  const { root, button, expanded, setExpanded } = useDisclosure();
  return (
    <div ref={root} className="relative">
      <button type="button" ref={button} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {copy.categories} <HiChevronDown className={expanded ? "rotate-180" : ""} />
      </button>
      {expanded && (
        <div className="category-links">
          {error ? (
            <QueryError onRetry={refetch} locale={locale} />
          ) : isLoading ? (
            <p className="p-3" role="status">
              {copy.loading}
            </p>
          ) : (
            <>
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={catalogPath(locale, category.slug)}
                  onClick={() => setExpanded(false)}
                >
                  <bdi>{categoryTitle(category, locale)}</bdi>
                  <HiChevronRight className="rtl:rotate-180" />
                </Link>
              ))}
              <Link href={catalogPath(locale)} onClick={() => setExpanded(false)}>
                {copy.allProducts}
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function CatalogLinks({
  catalog,
  copy,
  deals,
}: {
  catalog: string;
  copy: (typeof storeCopy)[Locale];
  deals?: boolean;
}) {
  return (
    <>
      <Link href={catalog} aria-current={deals === false ? "page" : undefined}>
        {copy.products}
      </Link>
      <Link href={catalog + "?discount-products=true"} aria-current={deals ? "page" : undefined}>
        {copy.deals}
      </Link>
    </>
  );
}

function CurrentCatalogLinks({ catalog, copy }: { catalog: string; copy: (typeof storeCopy)[Locale] }) {
  const deals = useSearchParams().get("discount-products") === "true";
  return <CatalogLinks catalog={catalog} copy={copy} deals={deals} />;
}

export default function Navbar({ locale, mobile = false }: { locale: Locale; mobile?: boolean }) {
  const copy = storeCopy[locale];
  const pathname = usePathname();
  const catalog = catalogPath(locale);
  const links = <CatalogLinks catalog={catalog} copy={copy} />;
  return (
    <nav aria-label={copy.store} className={mobile ? "store-nav mobile-nav" : "store-nav desktop-nav"}>
      {mobile && <Link href={homePath(locale)}>{copy.home}</Link>}
      {pathname === catalog ? (
        <Suspense fallback={links}>
          <CurrentCatalogLinks copy={copy} catalog={catalog} />
        </Suspense>
      ) : (
        links
      )}
      <Categories locale={locale} />
      <Link
        href={articlesPath(locale)}
        aria-current={pathname.startsWith(articlesPath(locale)) ? "page" : undefined}
      >
        {copy.articles}
      </Link>
      <Link href={aboutPath(locale)} aria-current={pathname === aboutPath(locale) ? "page" : undefined}>
        {copy.about}
      </Link>
    </nav>
  );
}
