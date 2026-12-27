import type { Metadata } from "next";
import { connection } from "next/server";
import { publicList } from "@/lib/public-data";
import type { Article } from "@/lib/contracts";
import Container from "@/ui/Container";
import ArticleItem from "@/ui/ArticleItem";
import PageTitle from "@/ui/PageTitle";
import RefreshError from "@/ui/RefreshError";

export const metadata: Metadata = { title: "Articles", alternates: { canonical: "/articles" } };

export default async function ArticlesPage() {
  await connection();
  const articles = await publicList<Article>("/articles", "articles").catch(() => null);
  if (!articles) return <RefreshError />;
  return (
    <Container className="">
      <PageTitle category="" length={articles.length} categoryType="article" />
      <div className="my-5 grid grid-cols-1 gap-6 xs:grid-cols-2 850:grid-cols-3 xl:grid-cols-4">
        {articles.map((article) => <ArticleItem key={article.id} article={article} />)}
      </div>
    </Container>
  );
}
