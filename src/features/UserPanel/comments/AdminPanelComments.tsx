"use client";
import type { Review as ReviewData } from "@/lib/contracts";
import { useState } from "react";
import Modal from "@/ui/dialogs/Modal";
import ActionsMenu from "../ActionsMenu";
import { FiEye, FiCheck, FiRotateCcw, FiTrash2 } from "react-icons/fi";
import Link from "next/link";
import { productPath } from "@/routing/paths";
import { moderateReview, deleteCommentApi } from "@/services/commentsApi";
import { usePanel } from "../usePanel";
import { useRowAction } from "../RowAction";
import AdminList from "../AdminList";

function Review({ review }: { review: ReviewData }) {
  const { t, number, date, locale } = usePanel();
  const { user, content, approved, rating, productId, createdAt, id } = review;
  const { pending, run, feedback } = useRowAction(
    "reviews",
    id,
    (value: boolean | "delete") =>
      value === "delete" ? deleteCommentApi({ id }) : moderateReview(id, value),
    [[`comments-${productId}`], [`product-${productId}`], ["products"], ["admin", "products"]],
  );
  const [detailsOpen, setDetailsOpen] = useState(false);
  const status = (
    <span className={"badge " + (approved ? "good" : "wait")}>{approved ? t.approved : t.pending}</span>
  );
  const product = (
    <Link className="inline-link" href={productPath(productId, locale)}>
      {t.product} #{number(productId)}
    </Link>
  );
  const characters = Array.from(content.trim().replace(/\s+/gu, " "));
  const preview = characters.slice(0, 120).join("") + (characters.length > 120 ? "…" : "");
  const label = approved ? t.unapprove : t.approve;
  const description = [user.fullName, t.product + " #" + productId, preview].join("\n");
  return (
    <tr>
      <td>
        <strong>
          <bdi>{user.fullName}</bdi>
        </strong>
        <p className="muted my-1">{date(createdAt)}</p>
        <p dir="auto" className="line-clamp-2 leading-5">
          {preview}
        </p>
        {feedback}
      </td>
      <td>{product}</td>
      <td>
        <bdi>{number(rating)} ★</bdi>
      </td>
      <td>{status}</td>
      <td>
        <ActionsMenu
          target={"#" + number(id)}
          pending={pending}
          items={[
            { label: t.details, icon: FiEye, onSelect: () => setDetailsOpen(true) },
            {
              label,
              icon: approved ? FiRotateCcw : FiCheck,
              onSelect: () => run(!approved, label, description),
            },
            {
              label: t.delete,
              icon: FiTrash2,
              danger: true,
              onSelect: () => run("delete", t.delete, description + "\n" + t.removeHint, true),
            },
          ]}
        />
        {detailsOpen && (
          <Modal
            wide
            locale={locale}
            title={t.reviewDetails + " #" + number(id)}
            onClose={() => setDetailsOpen(false)}
          >
            <div className="row-actions justify-between">
              <strong>
                <bdi>{user.fullName}</bdi>
              </strong>
              {status}
            </div>
            <div className="row-actions mt-2">
              {product}
              <bdi>{number(rating)} ★</bdi>
              <span className="muted">{date(createdAt)}</span>
            </div>
            <div className="review-content" role="region" aria-label={t.review} tabIndex={0} dir="auto">
              {content}
            </div>
          </Modal>
        )}
      </td>
    </tr>
  );
}
export default function Reviews() {
  const { t } = usePanel();
  return (
    <AdminList<ReviewData> resource="reviews">
      {(rows) => (
        <table className="panel-table">
          <thead>
            <tr>
              {[t.review, t.product, t.rating, t.status, t.actions].map((k) => (
                <th key={k} scope="col">
                  {k}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((review) => (
              <Review key={review.id} review={review} />
            ))}
          </tbody>
        </table>
      )}
    </AdminList>
  );
}
