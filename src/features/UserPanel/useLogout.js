import { useMutation } from "@tanstack/react-query";
import { logoutApi } from "../../services/userApi";
import { showDialog } from "../../ui/dialogs/dialogService";

export function useLogout() {
  const { mutate: logout, isPending: isLogOuting } = useMutation({
    mutationKey: ["user"],
    mutationFn: logoutApi,

    onSuccess: () => {
      // A fresh document drops the private route tree and query cache together.
      window.location.replace("/home");
    },
    onError: (error) => {
      showDialog({
        title: error.message,
        status: "error",
      });
    },
  });

  return { logout, isLogOuting };
}
