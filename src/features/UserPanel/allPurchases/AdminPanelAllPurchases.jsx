"use client";

import Empty from "../../../ui/Empty";
import QueryError from "../../../ui/QueryError";
import PageLoader from "../../../ui/PageLoader";
import UserPanelContainer from "../UserPanelContainer";
import { useAllPurchases } from "./useAllPurchases";
import Order from "../purchases/Order";
import { useDeliveryPurchase } from "./useDeliveryPurchase";
import LoadMoreButton from "../../../ui/LoadMoreButton";

function AdminPanelAllPurchases() {
  const query = useAllPurchases();
  const { error, refetch, isLoading, data } = query;
  const { deliveryPurchase } = useDeliveryPurchase();

  if (error && !data) return <QueryError onRetry={refetch} />;

  if (isLoading) return <PageLoader />;

  return (
    <UserPanelContainer>
      <div className="flex flex-col gap-6">
        {data.pages
          .flatMap((page) => page.data)
          .map((purchaseItem) => {
            return (
              <Order
                deliveryPurchase={deliveryPurchase}
                key={purchaseItem.id}
                purchaseItem={purchaseItem}
                type="admin"
              />
            );
          })}
        {!data.pages[0].data.length && <Empty title="No orders yet" />}
        <LoadMoreButton query={query} />
      </div>
    </UserPanelContainer>
  );
}

export default AdminPanelAllPurchases;
