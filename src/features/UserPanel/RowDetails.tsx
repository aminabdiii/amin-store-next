import { useState } from "react";
import { FiEye } from "react-icons/fi";
import Modal from "@/ui/dialogs/Modal";
import { usePanel } from "./usePanel";

export default function RowDetails({
  target,
  children,
  compact = false,
}: {
  target: string;
  children: React.ReactNode;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { t, locale } = usePanel();
  const title = t.details + " · " + target;
  return (
    <>
      <button
        type="button"
        className={compact ? "icon-btn details-icon" : "text-button"}
        title={title}
        aria-label={title}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <FiEye aria-hidden />
        {!compact && t.details}
      </button>
      {open && (
        <Modal wide locale={locale} title={title} onClose={() => setOpen(false)}>
          {children}
        </Modal>
      )}
    </>
  );
}
