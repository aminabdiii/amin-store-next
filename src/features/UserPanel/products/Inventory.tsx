import type { Product } from "@/lib/contracts";
import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient, useIsMutating } from "@tanstack/react-query";
import { adminProduct } from "@/services/adminApi";
import { updateInventoryApi } from "@/services/productsApi";
import { panelPath } from "@/routing/paths";
import Modal from "@/ui/dialogs/Modal";
import QueryError from "@/ui/QueryError";
import PageLoader from "@/ui/PageLoader";
import { usePanel } from "../usePanel";

function Adjustment({
  variant,
  productId,
  refresh,
  hidden,
}: {
  variant: Product["variants"][number];
  productId: number;
  refresh: () => Promise<{ isSuccess: boolean }>;
  hidden: boolean;
}) {
  const { id, stock, options } = variant;
  const { t, locale, number } = usePanel();
  const [delta, setDelta] = useState("");
  const [invalid, setInvalid] = useState(false);
  const client = useQueryClient();
  const update = useMutation({
    mutationKey: ["stock", productId, id],
    mutationFn: updateInventoryApi,
    onSuccess: async () => {
      await Promise.all(
        [
          ["admin", "products"],
          ["admin", "inventory"],
          ["admin", "overview"],
          ["products"],
          ["cart"],
          ["product-" + productId],
        ].map((queryKey) => client.invalidateQueries({ queryKey })),
      );
    },
    onError: () => refresh(),
  });
  async function adjust(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (update.isPending || update.isError || client.isMutating({ mutationKey: ["stock", productId, id] }))
      return;
    const form = e.currentTarget;
    const reason = String(new FormData(form).get("reason") ?? "").trim();
    if (!Number(delta) || reason.length < 3) {
      setInvalid(true);
      return;
    }
    update.mutate(
      { variantId: id, delta: Number(delta), reason },
      {
        onSuccess: () => {
          form?.reset();
          setDelta("");
        },
      },
    );
  }
  return (
    <form hidden={hidden} onSubmit={adjust} aria-label={t.variant + " " + id} className="border-t">
      <fieldset
        disabled={update.isPending || update.isError}
        className="stock-form min-w-0"
        onInput={() => {
          setInvalid(false);
          update.reset();
        }}
      >
        <div>
          <strong>
            <bdi>{Object.values(options).join(" / ") || t.variant}</bdi>
          </strong>
          <p>
            {number(stock)} {t.inStock}
            {delta && <bdi> → {number(stock + Number(delta))}</bdi>}
          </p>
          <Link className="muted underline" href={panelPath("inventory", locale) + "?variantId=" + id}>
            {t.inventory} #{number(id)}
          </Link>
        </div>
        <label>
          {t.delta}
          <input
            type="number"
            dir="ltr"
            step="1"
            min={Math.max(-stock, -1000000)}
            max={1000000}
            name="delta"
            required
            value={delta}
            onChange={(e) => setDelta(e.target.value)}
          />
        </label>
        <label>
          {t.reason}
          <input name="reason" dir="auto" required minLength={3} maxLength={500} />
        </label>
        <button className="btn primary">{update.isPending ? t.saving : t.apply}</button>
      </fieldset>
      {invalid && <p role="alert">{t.adjustInvalid}</p>}
      {update.isSuccess && (
        <p role="status" className="good mb-3">
          {t.stockSaved}
        </p>
      )}
      {update.isError && (
        <div className="row-actions mb-3">
          <p role="alert">{t.adjustError}</p>
          <button
            className="btn"
            type="button"
            onClick={async (e) => {
              const form = e.currentTarget.form;
              const result = await refresh();
              if (result.isSuccess) {
                update.reset();
                setDelta("");
                form?.reset();
              }
            }}
          >
            {t.refreshStock}
          </button>
        </div>
      )}
    </form>
  );
}

export default function Inventory({ id, onClose }: { id: number; onClose: () => void }) {
  const { t, locale } = usePanel();
  const [search, setSearch] = useState("");
  const busy = useIsMutating({ mutationKey: ["stock", id] });
  const { data, error, refetch, isLoading } = useQuery({
    queryKey: ["admin", "products", "detail", id],
    queryFn: ({ signal }) => adminProduct(id, signal),
  });
  const matches = (v: Product["variants"][number]) =>
    [v.id, ...Object.values(v.options)].join(" ").toLowerCase().includes(search.trim().toLowerCase());
  return (
    <Modal
      title={t.manageStock}
      wide
      locale={locale}
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      {error ? (
        <QueryError locale={locale} onRetry={refetch} />
      ) : isLoading || !data ? (
        <PageLoader locale={locale} />
      ) : (
        <>
          <h3 className="font-semibold">
            <bdi>{data.title}</bdi>
          </h3>
          <p className="muted mt-2">{t.adjustHint}</p>
          <input
            type="search"
            aria-label={t.searchVariant}
            className="control my-4"
            placeholder={t.searchVariant}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {!data.variants.some(matches) && t.noResults}
          {data.variants.map((variant) => (
            <Adjustment
              hidden={!matches(variant)}
              key={variant.id}
              variant={variant}
              productId={id}
              refresh={refetch}
            />
          ))}
        </>
      )}
    </Modal>
  );
}
