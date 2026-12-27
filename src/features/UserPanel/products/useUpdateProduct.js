import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProductApi } from "../../../services/productsApi";
import { toast } from "react-toastify";

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  const { mutateAsync: updateProduct } = useMutation({
    mutationFn: updateProductApi,

    onSuccess() {
      toast.success("Product updated.");
      queryClient.invalidateQueries();
    },
  });

  return { updateProduct };
}
