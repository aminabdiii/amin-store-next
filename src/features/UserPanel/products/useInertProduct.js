import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insertNewProductApi } from "../../../services/productsApi";

export function useInsertProduct() {
  const queryClient = useQueryClient();

  const { mutateAsync: insetNewProduct, isPending } = useMutation({
    mutationFn: insertNewProductApi,
    onSuccess() {
      queryClient.invalidateQueries();
    },
  });

  return { insetNewProduct, isPending };
}
