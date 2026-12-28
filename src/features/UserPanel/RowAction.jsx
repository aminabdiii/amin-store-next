import { useMutation, useQueryClient, useIsMutating } from "@tanstack/react-query";
import { showDialog } from "@/ui/dialogs/dialogService";
import { usePanel } from "./usePanel";

export function useRowAction(resource, id, mutationFn, related = []) {
  const client = useQueryClient();
  const { t, message } = usePanel();
  const mutationKey = ["admin", resource, id];
  const pending = useIsMutating({ mutationKey }) > 0;
  const mutation = useMutation({
    mutationKey,
    mutationFn,
    onSettled: (_, error, value) => {
      if (error && error.statusCode !== 409 && error.statusCode > 0 && error.statusCode < 500) return;
      const keys = typeof related === "function" ? related(value) : related;
      const overview = ["users", "orders", "reviews", "products"].includes(resource)
        ? [["admin", "overview"]]
        : [];
      return Promise.all(
        [["admin", resource], ...overview, ...keys].map((queryKey) => client.invalidateQueries({ queryKey })),
      );
    },
  });
  async function run(value, label, description, destructive = false) {
    if (client.isMutating({ mutationKey })) return;
    if (
      !(await showDialog({
        title: label,
        description,
        status: destructive ? "warning" : "question",
        destructive,
        confirmation: true,
        confirmLabel: label,
      }))
    )
      return;
    if (!client.isMutating({ mutationKey })) mutation.mutate(value);
  }
  return {
    pending,
    run,
    feedback: mutation.isError ? (
      <p role="alert">{message(mutation.error)}</p>
    ) : mutation.isSuccess ? (
      <p className="good" role="status">
        {t.saved}
      </p>
    ) : null,
  };
}
