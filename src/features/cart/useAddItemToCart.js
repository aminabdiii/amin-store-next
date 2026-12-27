import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addItemToCartApi } from "../../services/cartApi";
import { showDialog } from "../../ui/dialogs/dialogService";
import { toast } from "react-toastify";

export function useAddItemToCart(locale = "en") {
  const queryClient = useQueryClient();
  const { mutate: addToCart, isPending } = useMutation({
    mutationFn: addItemToCartApi,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["cart"],
      });

      toast.success(locale === "fa" ? "به سبد خرید اضافه شد." : "added successfully!", {
        autoClose: 3600,
      });
    },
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
