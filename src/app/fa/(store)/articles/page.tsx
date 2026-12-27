import ArticlesPage, { listMetadata, type ArticlesProps } from "@/features/Articles/ArticlesPage";

export function generateMetadata(props: ArticlesProps) {
  return listMetadata(props, "fa");
}

export default function Page(props: ArticlesProps) {
  return <ArticlesPage {...props} locale="fa" />;
}
