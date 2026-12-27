import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getArticle } from "@/lib/public-data";
import { articleSummary, publicationDate } from "../Articles/article-text";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import { articlePath, articlesPath, type Locale } from "@/routing/paths";
import ArticleContent from "@/features/DetailsArticle/ArticleContent";
import MediaImage from "@/ui/MediaImage";
import RefreshError from "@/ui/RefreshError";
import ShareButton from "@/ui/ShareButton";

export type Props = { params: Promise<{ articleId: string }> };

export async function articleMetadata({ params }: Props, locale: Locale): Promise<Metadata> {
  await connection();
  const article = await getArticle((await params).articleId).catch(() => null);
  if (!article) return { title: locale === "fa" ? "مقاله" : "Article", robots: { index: false } };
  const path = articlePath(article.id, locale);
  const description = articleSummary(article.content);
  return {
    title: article.title,
    description,
    alternates: {
      canonical: path,
      languages: { en: articlePath(article.id), fa: articlePath(article.id, "fa") },
    },
    openGraph: { title: article.title, description, url: path, images: article.image?.url },
  };
}

export default async function ArticlePage({ params, locale }: Props & { locale: Locale }) {
  await connection();
  const result = await getArticle((await params).articleId).then(
    (article) => ({ article }),
    () => null,
  );
  if (!result) return <RefreshError locale={locale} />;
  if (!result.article) notFound();
  const { title, content, image, createdAt } = result.article;
  const date = publicationDate(createdAt, locale);
  return (
    <article className="shell page-content max-w-5xl">
      <div className="mb-8 flex items-center justify-between gap-3 border-b pb-5">
        <Link
          href={articlesPath(locale)}
          className="inline-flex min-h-11 items-center gap-2 font-semibold hover:underline"
        >
          <FiArrowLeft className="rtl:rotate-180" aria-hidden />
          {locale === "fa" ? "مقاله‌ها" : "Articles"}
        </Link>
        <ShareButton title={title} locale={locale} />
      </div>
      <header className="mx-auto mb-7 max-w-3xl space-y-3">
        {date && (
          <time dateTime={createdAt} className="block text-sm text-[var(--muted)]">
            {date}
          </time>
        )}
        <h1 className="page-title" dir="auto">
          {title}
        </h1>
      </header>
      {image?.url && (
        <MediaImage
          className="mb-8 w-full rounded-2xl md:aspect-[2.4/1]"
          src={image.url}
          kind="article"
          loading="eager"
        />
      )}
      <ArticleContent content={content} />
    </article>
  );
}
