import type { Metadata } from "next";
import AboutUs from "@/views/AboutUs";

export const metadata: Metadata = { title: "About Us", alternates: { canonical: "/about-us" } };

export default function AboutPage() {
  return <main id="main-content"><AboutUs /></main>;
}
