import type { Locale } from "@/routing/paths";

// Summaries are rendered as text, never as markup.
export function articleSummary(html: string) {
  const text = html
    .replace(/<[^<>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 155 ? text.slice(0, 154).trimEnd() + "…" : text;
}

export function publicationDate(value: string | undefined, locale: Locale) {
  if (!value) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  return date.toLocaleDateString(locale === "fa" ? "fa-IR" : "en-US", { dateStyle: "long", timeZone: "UTC" });
}
