"use client";
import type { Order as OrderData } from "@/lib/contracts";
import ActionsMenu from "../ActionsMenu";
import { FiArrowRightCircle, FiXCircle } from "react-icons/fi";
import { updateOrderStatus } from "@/services/purchasesApi";
import { nextOrderStatuses } from "@/utils/orderStatus";
import { usePanel } from "../usePanel";
import { useRowAction } from "../RowAction";
import AdminList from "../AdminList";
import Order from "../purchases/Order";

function AdminOrder({ order }: { order: OrderData }) {
  const { t, number } = usePanel();
  const { id, status } = order;
  const { pending, run, feedback } = useRowAction(
    "orders",
    id,
    (next: OrderData["status"]) => updateOrderStatus({ id, status: next }),
    (next) => [
      ["purchases"],
      ...(next === "CANCELLED"
        ? [
            ["admin", "products"],
            ["admin", "inventory"],
            ["products"],
            ["cart"],
            ...order.items.map((item) => ["product-" + item.productId]),
          ]
        : []),
    ],
  );
  return (
    <Order purchaseItem={order} admin feedback={feedback}>
      {nextOrderStatuses[status]?.length > 0 && (
        <ActionsMenu
          target={"#" + number(id)}
          pending={pending}
          items={nextOrderStatuses[status].map((next) => {
            const cancel = next === "CANCELLED";
            return {
              label: cancel ? t.cancelOrder : t[next],
              icon: cancel ? FiXCircle : FiArrowRightCircle,
              danger: cancel,
              onSelect: () =>
                run(
                  next,
                  cancel ? t.cancelOrder : t.updateStatus,
                  [t.order + " #" + number(id), t[status] + " → " + t[next], cancel ? t.cancelHint : ""].join(
                    "\n",
                  ),
                  cancel,
                ),
            };
          })}
        />
      )}
    </Order>
  );
}
export default function Orders() {
  return (
    <AdminList<OrderData> resource="orders">
      {(rows) => rows.map((order) => <AdminOrder key={order.id} order={order} />)}
    </AdminList>
  );
}
