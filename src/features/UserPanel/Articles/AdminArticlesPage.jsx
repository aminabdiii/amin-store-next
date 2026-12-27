"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { FiEdit2, FiPlus } from "react-icons/fi";
import { articlePath } from "../../../routing/paths";
import { useArticles } from "../../Articles/useArticles";
import { publicationDate } from "../../Articles/article-text";
import MediaImage from "../../../ui/MediaImage";
import Empty from "../../../ui/Empty";
import LoadMoreButton from "../../../ui/LoadMoreButton";
import PageLoader from "../../../ui/PageLoader";
import QueryError from "../../../ui/QueryError";
import UserPanelContainer from "../UserPanelContainer";

const ArticleForm = dynamic(() => import("./ArticleForm"), { loading: () => <PageLoader /> });

export default function AdminArticlesPage() {
  const [editing, setEditing] = useState(null);
  const query = useArticles();
  if (query.isLoading) return <PageLoader />;
  if (query.error && !query.data) return <QueryError onRetry={query.refetch} />;
  const articles = query.data.pages.flatMap((page) => page.data);

  return (
    <UserPanelContainer>
      <button className="action" onClick={() => setEditing("new")}>
        <FiPlus />
        New article
      </button>
      {articles.length === 0 ? (
        <Empty title="No articles yet" />
      ) : (
        <ul className="divide-y border-y">
          {articles.map((article) => {
            const date = publicationDate(article.createdAt, "en");
            return (
              <li key={article.id} className="flex items-center gap-3 py-5 sm:gap-6">
                <Link
                  href={articlePath(article.id)}
                  className="flex min-w-0 grow items-center gap-3 hover:underline sm:gap-6"
                >
                  <MediaImage kind="article" className="w-20 rounded-lg sm:w-36" src={article.image?.url} />
                  <div className="min-w-0">
                    <h2 className="line-clamp-3 break-words font-semibold">
                      <bdi>{article.title}</bdi>
                    </h2>
                    {date && (
                      <time className="mt-1 block text-sm text-[var(--muted)]" dateTime={article.createdAt}>
                        {date}
                      </time>
                    )}
                  </div>
                </Link>
                <button
                  className="icon-btn"
                  aria-label={`Edit ${article.title}`}
                  title="Edit"
                  onClick={() => setEditing(article.id)}
                >
                  <FiEdit2 size={20} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <LoadMoreButton query={query} automatic={false} />
      {editing !== null && (
        <ArticleForm
          key={editing}
          articleId={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </UserPanelContainer>
  );
}
