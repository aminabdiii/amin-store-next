import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProductCountFromCart } from "../../services/cartApi";
import { toast } from "react-toastify";

export function useUpdateProductCountFromCart(locale) {
  const queryClient = useQueryClient();
  const { mutate: countUpdater, isPending } = useMutation({
    mutationKey: ["cart"],
    mutationFn: updateProductCountFromCart,
    onSuccess: () => {
      toast.success(locale === "fa" ? "تعداد تغییر کرد." : "Quantity updated.", { autoClose: 1000 });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
    onError: (error) => {
      toast.error(locale === "fa" ? "تغییر تعداد انجام نشد." : error.message);
    },
  });

  return { countUpdater, isPending };
}
