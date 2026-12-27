import ArticlePage, { articleMetadata, type Props } from "@/features/DetailsArticle/ArticlePage";
export function generateMetadata(props: Props) {
  return articleMetadata(props, "en");
}
export default function Page(props: Props) {
  return <ArticlePage {...props} locale="en" />;
}
