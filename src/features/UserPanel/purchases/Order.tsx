import type { Order as OrderData } from "@/lib/contracts";
import RowDetails from "../RowDetails";
import { productPath } from "@/routing/paths";
import Link from "next/link";
import { formatMoney, lineAmount } from "@/utils/money";
import ProductImage from "@/ui/ProductImage";
import { usePanel } from "../usePanel";

export default function Order({
  purchaseItem,
  admin = false,
  children,
  feedback,
}: {
  purchaseItem: OrderData;
  admin?: boolean;
  children?: React.ReactNode;
  feedback?: React.ReactNode;
}) {
  const { status, items, total, deliveryDate, createdAt, id, currency, paymentStatus, userId } = purchaseItem;
  const { t, locale, number, date, money } = usePanel();
  const badge: Partial<Record<OrderData["status"], string>> = {
    DELIVERED: "good",
    CANCELLED: "bad",
    PLACED: "wait",
  };
  const detail = (
    <div className="mt-3 space-y-3">
      {admin && userId && (
        <p>
          {t.buyer} <bdi>{userId}</bdi>
        </p>
      )}
      <p>
        {t.delivery} · {date(deliveryDate)} · {t[paymentStatus] || t.unknown}
      </p>
      {items.map((item) => {
        const content = (
          <>
            <ProductImage className="product-shot w-12" src={item.imageUrl} />
            <span>
              <strong>
                <bdi>{item.title}</bdi> × {number(item.quantity)}
              </strong>
              {Object.entries(item.options ?? {}).map(([name, value]) => (
                <small key={name}>
                  <bdi>{name}</bdi> · <bdi>{value}</bdi>
                </small>
              ))}
            </span>
          </>
        );
        return (
          <div key={item.id} className="row-actions justify-between border-t pt-3">
            {item.productId ? (
              <Link className="person" href={productPath(item.productId, locale)}>
                {content}
              </Link>
            ) : (
              <div className="person">{content}</div>
            )}
            {item.netUnitPrice != null && (
              <div className="muted">
                {t.unit} · {money(item.netUnitPrice)}
                <br />
                {t.subtotal} · {money(lineAmount(item.netUnitPrice, item.quantity))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
  return (
    <section className={admin ? "border-t p-3 sm:px-5 sm:py-4" : "surface p-4"}>
      <div className="flex items-start justify-between gap-1">
        <div className="space-y-2">
          <div className="row-actions">
            <h2>
              {admin ? (
                <>
                  <span className="sr-only sm:not-sr-only">{t.order} </span>#{number(id)}
                </>
              ) : (
                <>
                  {t.order}: {number(id)}
                </>
              )}
            </h2>
            <span className={"badge " + (badge[status] ?? "")}>{t[status]}</span>
          </div>
          <p className="muted">
            {date(createdAt)} ·{" "}
            <strong>{locale === "fa" ? money(total) : formatMoney(total) + " " + currency}</strong>
          </p>
        </div>
        {admin && (
          <div className="order-tools">
            <RowDetails compact target={t.order + " #" + number(id)}>
              <div className="row-actions justify-between">
                <span className={"badge " + (badge[status] ?? "")}>{t[status]}</span>
                <strong>{money(total)}</strong>
              </div>
              {detail}
            </RowDetails>
            {children}
          </div>
        )}
      </div>
      {feedback}
      {!admin && detail}
    </section>
  );
}
