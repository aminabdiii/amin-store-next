import ArticlesPage, { listMetadata, type ArticlesProps } from "@/features/Articles/ArticlesPage";

export function generateMetadata(props: ArticlesProps) {
  return listMetadata(props, "en");
}

export default function Page(props: ArticlesProps) {
  return <ArticlesPage {...props} locale="en" />;
}
