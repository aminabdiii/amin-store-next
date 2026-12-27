"use client";
import { FiShare2 } from "react-icons/fi";
import { toast } from "react-toastify";
import type { Locale } from "@/routing/paths";

export default function ShareButton({ title, locale = "en" }: { title: string; locale?: Locale }) {
  const persian = locale === "fa";
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        toast.success(persian ? "پیوند کپی شد." : "Link copied");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        toast.error(persian ? "اشتراک‌گذاری انجام نشد." : "Could not share this link.");
    }
  }
  return (
    <button className="action secondary" type="button" onClick={share}>
      <FiShare2 />
      {persian ? "اشتراک‌گذاری" : "Share"}
    </button>
  );
}
