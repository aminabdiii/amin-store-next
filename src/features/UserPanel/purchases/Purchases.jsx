"use client";

import QueryError from "../../../ui/QueryError";
import Order from "./Order";
import Empty from "../../../ui/Empty";
import UserPanelContainer from "../UserPanelContainer";
import LoadMoreButton from "../../../ui/LoadMoreButton";
import { useInView } from "react-intersection-observer";
import useInfiniteScroll from "../../../hooks/useInfiniteScroll";
import { useGetUserPurchases } from "./useGetUserPurchases";
import { Skeleton } from "@mui/material";
import LanguageLink from "../../../ui/LanguageLink";
import { purchasesPath } from "../../../routing/paths";

const SKELETON_NUMBER = 4;

function Purchases({ locale = "en" }) {
  const persian = locale === "fa";
  const otherLocale = persian ? "en" : "fa";
  const {
    error,
    refetch,
    purchasePages,
    isLoading,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
  } = useGetUserPurchases();
  const { ref, inView } = useInView();

  useInfiniteScroll({ fetchNextPage, inView });

  if (error) return <QueryError onRetry={refetch} locale={locale} />;

  if (isLoading) {
    return (
      <UserPanelContainer>
        <div className="flex flex-col gap-6">
          {Array(SKELETON_NUMBER)
            .fill(0)
            .map((_, index) => {
              return (
                <Skeleton
                  key={`skeleton-${index}`}
                  variant="rounded"
                  animation="wave"
                  className="!h-[305px] !rounded-[27px] xs:!h-60"
                />
              );
            })}
        </div>
      </UserPanelContainer>
    );
  }
  const isHavePurchases = purchasePages.some((items) => items.length > 0);

  return (
    <UserPanelContainer>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{persian ? "سوابق خرید" : "Purchase history"}</h1>
        <LanguageLink locale={otherLocale} href={purchasesPath(otherLocale)} />
      </div>
      <div className="flex flex-col gap-6">
        {purchasePages.map((allPurchasePerPage) => {
          return allPurchasePerPage.map((purchaseItem) => {
            return <Order key={purchaseItem.id} purchaseItem={purchaseItem} locale={locale} />;
          });
        })}
        {!isHavePurchases && <Empty title={persian ? "هنوز خریدی ثبت نشده است." : "You have not made a purchase."} />}
        {hasNextPage && (
          <div ref={ref} className="flex w-full justify-center">
            <LoadMoreButton
              fetchNextPage={fetchNextPage}
              isFetchingNextPage={isFetchingNextPage}
              locale={locale}
            />
          </div>
        )}
      </div>
    </UserPanelContainer>
  );
}

export default Purchases;
