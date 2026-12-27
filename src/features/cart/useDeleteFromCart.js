import { useMutation, useQueryClient } from "@tanstack/react-query";
import { removeItemToCartApi } from "../../services/cartApi";
import { showDialog } from "../../ui/dialogs/dialogService";

export function useDeleteFromCart(locale) {
  const queryClient = useQueryClient();

  const { mutate: removeFromCartById, isPending } = useMutation({
    mutationKey: ["cart"],
    mutationFn: removeItemToCartApi,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
    onError: (error) => {
      showDialog({
        title: locale === "fa" ? "حذف محصول انجام نشد." : error.message,
        status: "error",
      });
    },
  });

  return { removeFromCartById, isPending };
}
