import HomePage from "@/features/home/HomePage";
import { homePath } from "@/routing/paths";
export const metadata = {
  alternates: { canonical: homePath("en"), languages: { en: homePath("en"), fa: homePath("fa") } },
};
export default function Page() {
  return <HomePage locale="en" />;
}
