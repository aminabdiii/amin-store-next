"use client";

import Share from "@mui/icons-material/Share";
import { toast } from "react-toastify";

export default function ShareArticle({ title }: { title: string }) {
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        toast.success("Link copied");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        toast.error("Could not share this link.");
      }
    }
  }

  return (
    <button type="button" onClick={share} aria-label="Share article"
      className="fixed bottom-4 left-4 flex size-14 items-center justify-center rounded-full bg-blue-600 text-3xl text-white transition-colors hover:bg-blue-700">
      <Share fontSize="inherit" />
    </button>
  );
}
