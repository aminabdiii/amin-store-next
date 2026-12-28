import AboutUs from "@/views/AboutUs";
import { aboutPath } from "@/routing/paths";
export const metadata = {
  title: "دربارهٔ امین عبدی",
  alternates: { canonical: aboutPath("fa"), languages: { en: aboutPath("en"), fa: aboutPath("fa") } },
};
export default function AboutPage() {
  return <AboutUs locale="fa" />;
}
