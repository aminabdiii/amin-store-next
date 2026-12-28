"use client";
type ProductDialog = { mode: "new"; item?: undefined } | { mode: "edit" | "stock"; item: Product };
import type { Product } from "@/lib/contracts";
import ActionsMenu from "../ActionsMenu";
import { FiPlus, FiEdit2, FiBox, FiArchive, FiRotateCcw } from "react-icons/fi";
import { categoryTitle } from "@/lib/category-title";
import { useState } from "react";
import Link from "next/link";
import { useCategories } from "@/hooks/useCategories";
import { productPath } from "@/routing/paths";
import { setArchived } from "@/services/adminApi";
import { discountedPrice } from "@/utils/money";
import MediaImage from "@/ui/MediaImage";
import PageLoader from "@/ui/PageLoader";
import QueryError from "@/ui/QueryError";
import { usePanel } from "../usePanel";
import { useRowAction } from "../RowAction";
import AdminList from "../AdminList";
import ProductForm from "./ProductForm";
import Inventory from "./Inventory";

function ProductRow({ item, onOpen }: { item: Product; onOpen: (dialog: ProductDialog) => void }) {
  const { t, number, money, locale } = usePanel();
  const { id, title, archivedAt, variants, price, discount, saleEnabled, isPreSale, images, category } = item;
  const stock = variants.reduce((total, v) => total + v.stock, 0);
  const label = archivedAt ? t.restore : t.archive;
  const { pending, run, feedback } = useRowAction("products", id, () => setArchived(id, !archivedAt), [
    ["products"],
    ["product-" + id],
    ["cart"],
  ]);
  const identity = (
    <>
      <MediaImage src={images[0]?.url} className="size-12 rounded-lg" />
      <span>
        <strong>
          <bdi>{title}</bdi>
        </strong>
        <small>
          #{number(id)} · <bdi>{categoryTitle(category, locale)}</bdi>
        </small>
      </span>
    </>
  );
  return (
    <tr>
      <td>
        {archivedAt ? (
          <div className="person">{identity}</div>
        ) : (
          <Link href={productPath(id, locale)} className="person">
            {identity}
          </Link>
        )}
        {feedback}
      </td>
      <td data-label={t.finalPrice}>
        <strong>{money(discountedPrice(price, discount))}</strong>
        {discount > 0 && (
          <small className="block">
            <s>{money(price)}</s> · {number(discount)}%
          </small>
        )}
      </td>
      <td className="stock-total" data-label={t.stock}>
        {number(stock)}
        <small className="block">
          {number(variants.length)} {t.variants}
        </small>
      </td>
      <td>
        <span className={"badge " + (!archivedAt && saleEnabled ? "good" : "")}>
          {archivedAt ? t.archived : saleEnabled ? t.active : t.inactive}
        </span>
        {isPreSale && <small className="block">{t.preSale}</small>}
      </td>
      <td>
        <ActionsMenu
          target={title}
          pending={pending}
          items={[
            { label: t.edit, icon: FiEdit2, onSelect: () => onOpen({ item, mode: "edit" }) },
            !archivedAt && {
              label: t.manageStock,
              icon: FiBox,
              onSelect: () => onOpen({ item, mode: "stock" }),
            },
            {
              label,
              icon: archivedAt ? FiRotateCcw : FiArchive,
              danger: !archivedAt,
              onSelect: () =>
                run(
                  undefined,
                  label,
                  title + "\n" + (archivedAt ? t.restoreHint : t.archiveHint),
                  !archivedAt,
                ),
            },
          ]}
        />
      </td>
    </tr>
  );
}

export default function Products() {
  const { t, locale } = usePanel();
  const [dialog, setDialog] = useState<ProductDialog | null>(null);
  const { categories, isLoading, error, refetch } = useCategories();
  if (error && !categories) return <QueryError onRetry={refetch} locale={locale} />;
  if (isLoading) return <PageLoader locale={locale} />;
  const close = () => setDialog(null);
  return (
    <>
      <AdminList<Product>
        resource="products"
        categories={categories ?? []}
        action={
          <button className="btn primary" onClick={() => setDialog({ mode: "new" })}>
            <FiPlus />
            {t.newProduct}
          </button>
        }
      >
        {(rows) => (
          <table className="panel-table">
            <thead>
              <tr>
                {[t.product, t.finalPrice, t.stock, t.status, t.actions].map((k) => (
                  <th key={k} scope="col">
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <ProductRow key={item.id} item={item} onOpen={setDialog} />
              ))}
            </tbody>
          </table>
        )}
      </AdminList>
      {dialog &&
        (dialog.mode === "stock" ? (
          <Inventory id={dialog.item.id} onClose={close} />
        ) : (
          <ProductForm
            product={dialog.item}
            categories={categories ?? []}
            onClose={close}
            onCreated={(item) => setDialog({ mode: "stock", item })}
          />
        ))}
    </>
  );
}
