import { panelCopy } from "@/features/UserPanel/panel-copy";
export const metadata = { title: panelCopy.fa.favoriteList };
import PageContent from "@/features/UserPanel/favoriteList/FavoriteList";

export default function Page() {
  return <PageContent locale="fa" />;
}
