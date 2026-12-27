import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clearUserCart } from "../../services/cartApi";
import { toast } from "react-toastify";
export function useClearUserCart(locale) {
  const client = useQueryClient();
  const { mutate: clearCart, isPending } = useMutation({
    mutationKey: ["cart"],
    mutationFn: clearUserCart,
    onSettled: () => client.invalidateQueries({ queryKey: ["cart"] }),
    onError: (error) => toast.error(locale === "fa" ? "سبد خرید خالی نشد." : error.message),
  });
  return { clearCart, isPending };
}
