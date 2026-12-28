import type { Locale } from "@/routing/paths";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { loginUserApi } from "../../services/signInOrLoginApi";
import { showDialog } from "../../ui/dialogs/dialogService";
import { authCopy } from "./auth-copy";

export function useLoginUser(locale: Locale = "en") {
  const queryClient = useQueryClient();
  const copy = authCopy[locale];
  const { mutate: login, isPending } = useMutation({
    mutationFn: loginUserApi,

    onSuccess: async (data) => {
      if (data.user) {
        await queryClient.cancelQueries();
        queryClient.removeQueries({
          predicate: (query) => query.queryKey[0] !== "user",
        });
        queryClient.setQueryData(["user"], data.user);
        queryClient.invalidateQueries({ queryKey: ["userRole"] });
        queryClient.invalidateQueries({ queryKey: ["cart"] });
      }
      showDialog({
        status: "success",
        title: copy.loggedIn,
        confirmLabel: copy.loginConfirm,
      });
    },
    onError: (error) => {
      showDialog({
        title: copy.failed,
        description: locale === "fa" ? authCopy.fa.loginError : error.message,
        confirmLabel: locale === "fa" ? copy.loginConfirm : undefined,
        status: "error",
      });
    },
  });

  return { login, isPending };
}

export default useLoginUser;
