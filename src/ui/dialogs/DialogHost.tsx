import type { Locale } from "@/routing/paths";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AUTH_EVENT } from "@/services/authSession";
import AppDialog from "./AppDialog";
import { dialogStore } from "./dialogService";

export default function DialogHost({ locale }: { locale: Locale }) {
  useEffect(() => {
    // A confirmation opened by a previous account cannot authorize the next one.
    window.addEventListener(AUTH_EVENT, dialogStore.cancelAll);
    return () => window.removeEventListener(AUTH_EVENT, dialogStore.cancelAll);
  }, []);
  const request = useSyncExternalStore(dialogStore.subscribe, dialogStore.getSnapshot, () => null);
  const [closing, setClosing] = useState(false);
  // Let the dialog restore focus before mounting the next queued request.
  const finish = (confirmed: boolean) => {
    if (closing || !request) return;
    setClosing(true);
    dialogStore.settle(request, confirmed);
  };
  if (closing) return <FocusReset onDone={() => setClosing(false)} />;
  if (!request) return null;
  return (
    <AppDialog
      {...request.options}
      locale={locale}
      onConfirm={() => finish(true)}
      onClose={() => finish(false)}
    />
  );
}

function FocusReset({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    onDone();
  }, [onDone]);
  return null;
}
