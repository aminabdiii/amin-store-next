import { sessionGeneration } from "@/services/authSession";
import { useEffect, useRef } from "react";
import { showDialog } from "@/ui/dialogs/dialogService";
import { usePanel } from "./usePanel";

export function useDraft(dirty: boolean, saving: boolean, onClose: () => void) {
  const { t } = usePanel();
  const active = dirty || saving;
  const asking = useRef(false);
  async function close() {
    if (saving || asking.current) return;
    asking.current = true;
    const discard =
      !dirty ||
      (await showDialog({
        title: t.discardTitle,
        status: "warning",
        confirmation: true,
        destructive: true,
        confirmLabel: t.discard,
        cancelLabel: t.keep,
      }));
    asking.current = false;
    if (discard) onClose();
  }

  useEffect(() => {
    if (!active) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [active]);

  // A modal draft occupies one history entry so Back can dismiss it safely.
  const dismiss = useRef(close);
  useEffect(() => {
    dismiss.current = close;
  });
  useEffect(() => {
    if (!active) return;
    const generation = sessionGeneration();
    const marker = crypto.randomUUID();
    const guard = () => history.pushState({ panelDraft: marker }, "", location.href);
    guard();
    function back() {
      guard();
      dismiss.current();
    }
    window.addEventListener("popstate", back);
    return () => {
      window.removeEventListener("popstate", back);
      if (generation === sessionGeneration() && history.state?.panelDraft === marker) history.back();
    };
  }, [active]);
  return close;
}
