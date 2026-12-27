import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteUserApi } from "../../../services/userApi";
import { toast } from "react-toastify";

export function useDeleteUser() {
  const queryClient = useQueryClient();
  const { mutate: deleteUser, isPending } = useMutation({
    mutationFn: deleteUserApi,

    onSuccess() {
      toast.success("Account disabled.");
      queryClient.invalidateQueries({
        queryKey: ["allUser"],
      });
    },
    onError(error) {
      toast.error(error.message);
    },
  });

  return { deleteUser, isPending };
}
