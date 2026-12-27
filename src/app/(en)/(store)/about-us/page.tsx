import AboutUs from "@/views/AboutUs";
import { aboutPath } from "@/routing/paths";
export const metadata = {
  title: "About Us",
  alternates: { canonical: aboutPath("en"), languages: { en: aboutPath("en"), fa: aboutPath("fa") } },
};
export default function AboutPage() {
  return <AboutUs locale="en" />;
}
