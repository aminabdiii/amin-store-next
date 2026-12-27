import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addItemToCartApi } from "../../services/cartApi";
import { showDialog } from "../../ui/dialogs/dialogService";
import { toast } from "react-toastify";

export function useAddItemToCart(locale = "en") {
  const queryClient = useQueryClient();
  const { mutate: addToCart, isPending } = useMutation({
    mutationKey: ["cart"],
    mutationFn: addItemToCartApi,
    onSuccess: () => {
      toast.success(locale === "fa" ? "به سبد خرید اضافه شد." : "Added to cart.", {
        autoClose: 3600,
      });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
    onError: (error) => {
      showDialog({
        status: "error",
        title: locale === "fa" ? "افزودن به سبد خرید انجام نشد." : error.message,
        confirmLabel: locale === "fa" ? "باشه" : undefined,
      });
    },
  });

  return { addToCart, isPending };
}
