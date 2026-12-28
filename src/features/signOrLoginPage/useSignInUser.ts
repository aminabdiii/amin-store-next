import type { Locale } from "@/routing/paths";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signInUser } from "../../services/signInOrLoginApi";
import { showDialog } from "../../ui/dialogs/dialogService";
import { authCopy } from "./auth-copy";

export function useSignInUser(locale: Locale = "en") {
  const queryClient = useQueryClient();
  const copy = authCopy[locale];
  const { mutate: signIn, isPending } = useMutation({
    mutationFn: signInUser,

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
        title: copy.registered,
        confirmLabel: locale === "fa" ? copy.loginConfirm : undefined,
        status: "success",
      });
    },
    onError: (error) => {
      showDialog({
        title: copy.failed,
        description: locale === "fa" ? authCopy.fa.registrationError : error.message,
        confirmLabel: locale === "fa" ? copy.loginConfirm : undefined,
        status: "error",
      });
    },
  });

  return { signIn, isPending };
}
