import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getArticle } from "@/lib/public-data";
import { articlePath } from "@/routing/paths";
import ArticleContent from "@/features/DetailsArticle/ArticleContent";
import MediaImage from "@/ui/MediaImage";
import RefreshError from "@/ui/RefreshError";
import ShareArticle from "@/ui/ShareArticle";

type Props = { params: Promise<{ articleId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const article = await getArticle((await params).articleId).catch(() => null);
  if (!article) return { title: "Article", robots: { index: false } };
  const path = articlePath(article.id);
  const description = article.content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 155);
  return {
    title: article.title,
    description,
    alternates: { canonical: path },
    openGraph: { title: article.title, description, url: path, images: article.image?.url },
  };
}

export default async function ArticlePage({ params }: Props) {
  await connection();
  const result = await getArticle((await params).articleId).then((article) => ({ article }), () => null);
  if (!result) return <RefreshError />;
  if (!result.article) notFound();
  const { title, content, image } = result.article;
  return (
    <article className="relative mx-auto flex max-w-6xl flex-col gap-5 bg-white p-5">
      <div className="mb-5">
        <MediaImage className="mx-auto w-full rounded-3xl" src={image?.url}
          alt={title} kind="article" loading="eager" />
      </div>
      <h1 className="text-3xl font-semibold leading-10 md:text-4xl">{title}</h1>
      <ArticleContent content={content} />
      <ShareArticle title={title} />
    </article>
  );
}
