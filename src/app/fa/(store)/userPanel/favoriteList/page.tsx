import type { Metadata } from "next";
import { Suspense } from "react";
import FavoriteList from "@/features/UserPanel/favoriteList/FavoriteList";
import AuthGate from "@/ui/AuthGate";
import PageLoader from "@/ui/PageLoader";

export const metadata: Metadata = { title: "علاقه‌مندی‌ها", robots: { index: false, follow: false } };

export default function PersianFavoriteListPage() {
  return (
    <div className="shell page-content">
      <Suspense fallback={<PageLoader locale="fa" />}>
        <AuthGate locale="fa">
          <FavoriteList locale="fa" />
        </AuthGate>
      </Suspense>
    </div>
  );
}
