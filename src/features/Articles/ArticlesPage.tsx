import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { articlesPath, type Locale } from "@/routing/paths";
import { publicData } from "@/lib/public-data";
import type { Article, Page } from "@/lib/contracts";
import Container from "@/ui/Container";
import ArticleItem from "@/ui/ArticleItem";
import Empty from "@/ui/Empty";
import RefreshError from "@/ui/RefreshError";

export type ArticlesProps = { searchParams: Promise<{ page?: string | string[] }> };

function pageNumber({ page }: Awaited<ArticlesProps["searchParams"]>) {
  if (page === undefined) return 1;
  if (typeof page !== "string" || !/^[1-9]\d{0,5}$/.test(page) || Number(page) > 100000) notFound();
  return Number(page);
}

function listPath(locale: Locale, page: number) {
  return articlesPath(locale) + (page > 1 ? "?page=" + page : "");
}

export async function listMetadata({ searchParams }: ArticlesProps, locale: Locale): Promise<Metadata> {
  const page = pageNumber(await searchParams);
  const title = locale === "fa" ? "مقاله‌ها" : "Articles";
  return {
    title: page === 1 ? title : title + " · " + page.toLocaleString(locale),
    alternates: {
      canonical: listPath(locale, page),
      languages: { en: listPath("en", page), fa: listPath("fa", page) },
    },
  };
}

export default async function ArticlesPage({ locale, searchParams }: ArticlesProps & { locale: Locale }) {
  const fa = locale === "fa";
  const page = pageNumber(await searchParams);
  const articles = await publicData<Page<Article>>("/articles", { page, limit: 8 }, "articles").catch(
    () => null,
  );
  if (!articles) return <RefreshError locale={locale} />;
  const { data, meta } = articles;
  if (page > 1 && !data.length) notFound();
  return (
    <Container>
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b pb-4 sm:mb-8">
        <h1 className="page-title">{fa ? "مقاله‌ها" : "Articles"}</h1>
        {meta.total > 0 && (
          <span className="text-sm text-[var(--muted)]">
            {meta.total.toLocaleString(locale)} {fa ? "مقاله" : meta.total === 1 ? "article" : "articles"}
          </span>
        )}
      </div>
      {data.length === 0 ? (
        <Empty title={fa ? "هنوز مقاله‌ای منتشر نشده است." : "No articles yet"} />
      ) : (
        <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-6">
          {data.map((article, index) => (
            <ArticleItem key={article.id} locale={locale} article={article} expanded lead={index < 2} />
          ))}
        </div>
      )}
      {meta.totalPages > 1 && (
        <nav
          className="mt-10 flex items-center justify-between gap-2 border-t pt-6 font-medium"
          aria-label={fa ? "صفحه‌های مقاله‌ها" : "Article pages"}
        >
          {page > 1 && (
            <Link
              className="inline-flex min-h-11 items-center gap-2 hover:underline"
              rel="prev"
              href={listPath(locale, page - 1)}
            >
              <FiArrowLeft className="rtl:rotate-180" />
              {fa ? "قبلی" : "Previous"}
            </Link>
          )}
          <span className="mx-auto text-sm text-[var(--muted)]">
            {page.toLocaleString(locale)} {fa ? "از" : "of"} {meta.totalPages.toLocaleString(locale)}
          </span>
          {page < meta.totalPages && (
            <Link
              className="inline-flex min-h-11 items-center gap-2 hover:underline"
              rel="next"
              href={listPath(locale, page + 1)}
            >
              {fa ? "بعدی" : "Next"}
              <FiArrowRight className="rtl:rotate-180" />
            </Link>
          )}
        </nav>
      )}
    </Container>
  );
}
