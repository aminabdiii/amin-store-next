"use client";
type Movement = {
  id: number;
  productTitle: string;
  variantId: number;
  options: Record<string, string>;
  type: "SALE" | "ADJUSTMENT" | "CANCELLATION";
  delta: number;
  createdAt: string;
  reason: string | null;
  actorId: string | null;
  orderId: number | null;
  productId: number;
};
import RowDetails from "../RowDetails";
import Link from "next/link";
import { panelPath } from "@/routing/paths";
import { usePanel } from "../usePanel";
import AdminList from "../AdminList";

export default function History() {
  const { locale, t, date, number } = usePanel();
  return (
    <AdminList<Movement> resource="inventory">
      {(rows) => (
        <table className="panel-table">
          <thead>
            <tr>
              {[t.product, t.movement, t.delta, t.date, t.details].map((k) => (
                <th key={k} scope="col">
                  {k}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <strong>
                    <bdi>{row.productTitle}</bdi>
                  </strong>
                  <small className="block">
                    #{number(row.variantId)}
                    {Object.keys(row.options).length > 0 && (
                      <>
                        {" "}
                        · <bdi>{Object.values(row.options).join(" / ")}</bdi>
                      </>
                    )}
                  </small>
                </td>
                <td>{t[row.type]}</td>
                <td>
                  <bdi dir="ltr" className={row.delta < 0 ? "danger" : "good"}>
                    {row.delta > 0 ? "+" : ""}
                    {number(row.delta)}
                  </bdi>
                </td>
                <td>{date(row.createdAt)}</td>
                <td>
                  <RowDetails compact target={t.movementDetail + " #" + number(row.id)}>
                    <dl className="detail-grid movement-details">
                      {[
                        [t.product, row.productTitle],
                        [
                          t.variant,
                          "#" + number(row.variantId) + " " + Object.values(row.options).join(" / "),
                        ],
                        [t.movement, t[row.type]],
                        [t.delta, number(row.delta)],
                        [t.date, date(row.createdAt)],
                        [t.time, new Date(row.createdAt).toLocaleTimeString(locale, { timeZone: "UTC" })],
                        [
                          t.reason,
                          row.type === "SALE"
                            ? t.placedReason
                            : row.type === "CANCELLATION"
                              ? t.cancelReason
                              : row.reason,
                        ],
                        [t.actorId, row.actorId],
                        [t.order, row.orderId && number(row.orderId)],
                      ]
                        .filter(([, value]) => value != null)
                        .map(([label, value]) => (
                          <div key={label}>
                            <dt>{label}</dt>
                            <dd>
                              <bdi>{value}</bdi>
                            </dd>
                          </div>
                        ))}
                    </dl>
                    <Link
                      className="btn mt-6 w-fit"
                      href={panelPath("products", locale) + "?search=" + row.productId}
                    >
                      {t.product} #{number(row.productId)}
                    </Link>
                  </RowDetails>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </AdminList>
  );
}
