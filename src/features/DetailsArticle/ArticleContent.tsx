import "../../Styles/articleContent.css";

export default function ArticleContent({ content }: { content: string }) {
  // Only render published HTML sanitized by the content API. Keep embedded links, images and captions intact.
  return (
    <div
      dir="auto"
      className="ck-content article-body mx-auto max-w-3xl"
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}
