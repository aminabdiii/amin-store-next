import type { Locale } from "@/routing/paths";
import { homePath } from "@/routing/paths";
import { panelCopy } from "./panel-copy";
import { useMutation } from "@tanstack/react-query";
import { logoutApi } from "../../services/userApi";
import { showDialog } from "../../ui/dialogs/dialogService";

export function useLogout(locale: Locale) {
  const { mutate: logout, isPending: isLogOuting } = useMutation({
    mutationKey: ["user"],
    mutationFn: logoutApi,

    onSuccess: () => {
      // A fresh document drops the private route tree and query cache together.
      window.location.replace(homePath(locale));
    },
    onError: () => {
      showDialog({
        title: panelCopy[locale].failed,
        status: "error",
      });
    },
  });

  return { logout, isLogOuting };
}
