import { productPath } from "../../../routing/paths";
import { FiCheckCircle, FiClock } from "react-icons/fi";
import Link from "next/link";
import { useState } from "react";
import { formatMoney } from "../../../utils/money";
import { nextOrderStatuses } from "../../../utils/orderStatus";
import { showDialog } from "../../../ui/dialogs/dialogService";
import ProductImage from "../../../ui/ProductImage";
import { catalogMoney } from "../../products/catalog-copy";

const persianStatus = {
  PLACED: "ثبت‌شده",
  PROCESSING: "در حال پردازش",
  SHIPPED: "ارسال‌شده",
  DELIVERED: "تحویل‌شده",
  CANCELLED: "لغوشده",
};
const persianDate = new Intl.DateTimeFormat("fa", { dateStyle: "medium", timeZone: "UTC" });

function Order({ purchaseItem, type = "user", deliveryPurchase, locale = "en" }) {
  const { status, items, total, deliveryDate, createdAt, id, currency, paymentStatus } = purchaseItem;
  const persian = locale === "fa";
  const date = (value) => (persian ? persianDate.format(new Date(value)) : value.slice(0, 10));
  const [pending, setPending] = useState(false);
  async function changeStatus(nextStatus) {
    const result = await showDialog({
      title: `Change order status to ${nextStatus.toLowerCase()}?`,
      status: "question",
      confirmation: true,
      confirmLabel: "Update status",
    });
    if (!result) return;
    setPending(true);
    deliveryPurchase({ id, status: nextStatus }, { onSettled: () => setPending(false) });
  }
  return (
    <section className="flex w-full flex-col rounded-2xl border bg-white">
      <div className="flex flex-col gap-5 border-b p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className={`flex items-center gap-1 ${status === "DELIVERED" ? "text-green-500" : "text-yellow-600"}`}
          >
            {status === "DELIVERED" ? <FiCheckCircle /> : <FiClock />}
            <h4 className="font-semibold capitalize">
              {persian ? (persianStatus[status] ?? status) : status.toLowerCase()}
            </h4>
          </div>
          {type === "admin" && (
            <div className="flex gap-2">
              {nextOrderStatuses[status]?.map((nextStatus) => (
                <button
                  key={nextStatus}
                  disabled={pending}
                  onClick={() => changeStatus(nextStatus)}
                  className="action secondary capitalize"
                >
                  {nextStatus.toLowerCase()}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="space-y-3 text-sm text-[var(--muted)]">
          <p>
            {persian ? "تاریخ تحویل:" : "Delivery date:"}{" "}
            <strong className="text-black">
              {deliveryDate ? date(deliveryDate) : persian ? "مشخص نیست" : "Not available"}
            </strong>
          </p>
          <div className="flex flex-wrap gap-3">
            <p>
              {persian ? "مبلغ کل:" : "Total price:"}{" "}
              <strong className="text-black">
                {persian ? catalogMoney(total, locale) : `${formatMoney(total)} ${currency}`}
              </strong>
            </p>
            <p>
              {persian ? "تاریخ ثبت:" : "Registered:"} {date(createdAt)}
            </p>
            <p>
              {persian ? "شمارهٔ سفارش:" : "Order:"} {persian ? Number(id).toLocaleString(locale) : id}
            </p>
          </div>
          <p>
            {paymentStatus === "LEGACY_UNKNOWN"
              ? persian
                ? "وضعیت پرداخت سفارش قبلی مشخص نیست."
                : "Historical payment status unavailable"
              : persian
                ? "مبلغی دریافت نشده است."
                : "Payment not collected"}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-4 p-5">
        {items.map((item) => {
          const content = (
            <>
              <ProductImage className="product-shot w-16" src={item.imageUrl} />
              <span>
                <bdi>{item.title}</bdi> × <bdi>{item.quantity.toLocaleString(locale)}</bdi>
              </span>
            </>
          );
          return item.productId ? (
            <Link
              href={productPath(item.productId, locale)}
              key={item.id}
              title={item.title}
              className="flex items-center gap-3 text-sm font-semibold"
            >
              {content}
            </Link>
          ) : (
            <div key={item.id} title={item.title} className="flex items-center gap-3 text-sm font-semibold">
              {content}
            </div>
          );
        })}
      </div>
    </section>
  );
}
export default Order;
