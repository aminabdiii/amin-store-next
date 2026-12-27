import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateInventoryApi } from "../../../services/productsApi";

export default function Inventory({ variants }) {
  const client = useQueryClient();
  const update = useMutation({
    mutationFn: updateInventoryApi,
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: ["admin-products"] }),
        client.invalidateQueries({ predicate: (query) => String(query.queryKey[0]).startsWith("product") }),
        client.invalidateQueries({ queryKey: ["cart"] }),
      ]),
  });

  function adjust(event, variantId) {
    event.preventDefault();
    if (update.isPending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const delta = Number(data.get("delta"));
    const reason = data.get("reason").trim();
    if (!delta || reason.length < 3) {
      const input = form.elements.namedItem(!delta ? "delta" : "reason");
      input.setCustomValidity(
        !delta ? "Enter a non-zero stock change." : "Enter a reason of at least three characters.",
      );
      input.reportValidity();
      return;
    }
    update.mutate({ variantId, delta, reason }, { onSuccess: () => form.reset() });
  }

  return (
    <section className="mb-6">
      <h3 className="font-semibold">Inventory</h3>
      <p className="mt-1 text-sm text-[var(--muted)]">
        Enter a positive or negative change. Each adjustment is saved immediately.
      </p>
      <div className="mt-4 divide-y border-y">
        {variants.map((variant) => {
          const active = update.variables?.variantId === variant.id;
          const options = Object.values(variant.options ?? {}).join(" / ");
          return (
            <form
              key={variant.id}
              onSubmit={(event) => adjust(event, variant.id)}
              onInput={(event) => {
                event.target.setCustomValidity("");
                if (active && !update.isPending) update.reset();
              }}
              aria-label={`Variant ${variant.id}`}
              className="py-4"
            >
              <fieldset
                disabled={update.isPending}
                className="grid min-w-0 grid-cols-2 items-center gap-3 text-sm sm:grid-cols-[minmax(0,1fr)_6rem_1.7fr_auto]"
              >
                <div className="min-w-0 break-words">
                  <p className="font-medium">
                    <bdi>{options || `Variant ${variant.id}`}</bdi>
                  </p>
                  <p className="text-[var(--muted)]">{variant.stock} in stock</p>
                </div>
                <input
                  required
                  min={Math.max(-1000000, -variant.stock)}
                  max={1000000}
                  className="min-h-11 min-w-0 rounded-xl border px-3 text-base"
                  name="delta"
                  aria-label={`Stock change for variant ${variant.id}`}
                  type="number"
                  step="1"
                  placeholder="± stock"
                />
                <input
                  required
                  minLength={3}
                  maxLength={500}
                  className="col-span-2 min-h-11 min-w-0 rounded-xl border px-3 text-base sm:col-span-1"
                  name="reason"
                  aria-label={`Reason for variant ${variant.id}`}
                  placeholder="Reason"
                />
                <button className="action secondary col-span-2 sm:col-span-1">
                  {active && update.isPending ? "Saving…" : "Apply"}
                </button>
              </fieldset>
              {active && update.isError && (
                <p className="mt-2 text-sm text-[var(--danger)]" role="alert">
                  Couldn’t confirm the update. Check stock before retrying.
                </p>
              )}
              {active && update.isSuccess && (
                <p className="mt-2 text-sm" role="status">
                  Inventory updated.
                </p>
              )}
            </form>
          );
        })}
      </div>
    </section>
  );
}
