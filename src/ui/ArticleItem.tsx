import type { Article } from "@/lib/contracts";
import type { Locale } from "@/routing/paths";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { articlePath } from "../routing/paths";
import { articleSummary, publicationDate } from "../features/Articles/article-text";
import MediaImage from "./MediaImage";

export default function ArticleItem({
  article,
  locale = "en",
  expanded = false,
  lead = false,
}: {
  article: Article;
  locale?: Locale;
  expanded?: boolean;
  lead?: boolean;
}) {
  const Heading = expanded ? "h2" : "h3";
  const date = publicationDate(article.createdAt, locale);
  return (
    <Link
      href={articlePath(article.id, locale)}
      aria-label={article.title}
      className={`group min-w-0 ${expanded ? (lead ? "lg:col-span-3" : "lg:col-span-2") : ""}`}
    >
      <MediaImage
        src={article.image?.url}
        kind="article"
        loading={lead ? "eager" : "lazy"}
        className={`w-full rounded-2xl motion-safe:[&_img]:transition-transform motion-safe:group-hover:[&_img]:scale-[1.03] ${lead ? "lg:aspect-[2/1]" : ""}`}
      />
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-2">
          {expanded && date && (
            <time className="block text-sm text-[var(--muted)]" dateTime={article.createdAt}>
              {date}
            </time>
          )}
          <Heading
            className={`line-clamp-2 break-words font-semibold leading-snug ${lead ? "text-xl sm:text-2xl" : "text-lg"}`}
          >
            <bdi>{article.title}</bdi>
          </Heading>
          {expanded && (
            <p className="line-clamp-2 break-words text-sm leading-7 text-[var(--muted)] sm:text-base">
              <bdi>{articleSummary(article.content)}</bdi>
            </p>
          )}
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--soft)] text-xl group-hover:bg-[var(--ink)] group-hover:text-[var(--paper)]">
          <FiArrowUpRight className="rtl:-scale-x-100" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
