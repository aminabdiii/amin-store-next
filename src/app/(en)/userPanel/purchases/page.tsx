import { panelCopy } from "@/features/UserPanel/panel-copy";
export const metadata = { title: panelCopy.en.purchases };
import PageContent from "@/features/UserPanel/purchases/Purchases";

export default function Page() {
  return <PageContent locale="en" />;
}
