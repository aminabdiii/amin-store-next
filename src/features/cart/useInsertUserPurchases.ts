import { ApiError } from "@/lib/api-error";
import type { Locale } from "@/routing/paths";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insertUserPurchases } from "../../services/purchasesApi";
import { finishCheckout } from "../../utils/checkout";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { purchasesPath } from "../../routing/paths";

export function useInsertUserPurchases(locale: Locale) {
  const router = useRouter();
  const client = useQueryClient();
  const {
    mutate: insertPurchases,
    isPending,
    error,
  } = useMutation({
    mutationKey: ["cart"],
    mutationFn: insertUserPurchases,
    onSuccess: async (_, { userId }) => {
      finishCheckout(userId);
      await Promise.all([
        client.invalidateQueries({ queryKey: ["cart"] }),
        client.invalidateQueries({ queryKey: ["purchases"] }),
        client.invalidateQueries({
          predicate: (query) => String(query.queryKey[0]).startsWith("product"),
        }),
      ]);
      toast.success(locale === "fa" ? "سفارش شما ثبت شد." : "Your order has been registered");
      router.push(purchasesPath(locale));
    },
    onError: (error) => {
      if (error instanceof ApiError && error.statusCode === 409)
        return client.invalidateQueries({ queryKey: ["cart"] });
    },
  });
  return { insertPurchases, isPending, error };
}
