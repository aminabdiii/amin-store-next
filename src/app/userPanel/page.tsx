import { redirect } from "next/navigation";
import { panelPath } from "@/routing/paths";

export default function PanelIndex() {
  redirect(panelPath());
}
