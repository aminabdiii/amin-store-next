"use client";

import type { Locale } from "@/routing/paths";
import QueryError from "../../../ui/QueryError";
import Order from "./Order";
import Empty from "../../../ui/Empty";
import UserPanelContainer from "../UserPanelContainer";
import LoadMoreButton from "../../../ui/LoadMoreButton";
import { useGetUserPurchases } from "./useGetUserPurchases";
import PageLoader from "../../../ui/PageLoader";

function Purchases({ locale = "en" }: { locale?: Locale }) {
  const persian = locale === "fa";
  const query = useGetUserPurchases();
  const { error, refetch, isLoading, data } = query;

  if (error && !data) return <QueryError onRetry={refetch} locale={locale} />;

  if (isLoading || !data) return <PageLoader locale={locale} />;

  return (
    <UserPanelContainer>
      <div className="flex items-center justify-between gap-3">
        <h1 className="page-title">{persian ? "سوابق خرید" : "Purchase history"}</h1>{" "}
      </div>
      <div className="flex flex-col gap-6">
        {data.pages
          .flatMap((page) => page.data)
          .map((purchaseItem) => {
            return <Order key={purchaseItem.id} purchaseItem={purchaseItem} />;
          })}
        {!data.pages[0].data.length && (
          <Empty title={persian ? "هنوز خریدی ثبت نشده است." : "You have not made a purchase."} />
        )}
        <LoadMoreButton query={query} locale={locale} />
      </div>
    </UserPanelContainer>
  );
}

export default Purchases;
