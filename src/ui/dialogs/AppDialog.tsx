import type { DialogOptions } from "./dialogService";
import type { Locale } from "@/routing/paths";
import { FiAlertTriangle, FiAlertCircle, FiCheckCircle, FiHelpCircle, FiInfo, FiX } from "react-icons/fi";
import Modal from "./Modal";
const icons = {
  success: FiCheckCircle,
  warning: FiAlertTriangle,
  error: FiAlertCircle,
  question: FiHelpCircle,
  info: FiInfo,
};
export default function AppDialog({
  title,
  description,
  status,
  confirmation,
  destructive,
  confirmLabel,
  cancelLabel,
  onClose,
  onConfirm,
  locale,
}: DialogOptions & { onClose: () => void; onConfirm: () => void; locale: Locale }) {
  const Icon = icons[status ?? "info"] ?? FiInfo;
  const fa = locale === "fa";
  return (
    <Modal title={title} onClose={onClose}>
      <div className="flex items-center justify-between">
        <Icon
          size={28}
          className={
            status === "success"
              ? "text-emerald-600"
              : destructive || status === "error"
                ? "text-[var(--danger)]"
                : "text-[var(--muted)]"
          }
        />
        <button
          className="icon-btn"
          type="button"
          onClick={onClose}
          aria-label={fa ? "بستن" : "Close dialog"}
        >
          <FiX />
        </button>
      </div>
      <h2 className="my-4 break-words text-xl font-semibold">{title}</h2>
      {description && (
        <p className="whitespace-pre-wrap break-words leading-7 text-[var(--muted)]">{description}</p>
      )}
      <div className="mt-7 flex flex-wrap justify-end gap-3">
        {confirmation && (
          <button className="action secondary" type="button" data-initial-focus onClick={onClose}>
            {cancelLabel ?? (fa ? "انصراف" : "Cancel")}
          </button>
        )}
        <button
          className={destructive ? "action destructive" : "action"}
          data-initial-focus={confirmation ? undefined : true}
          type="button"
          onClick={onConfirm}
        >
          {confirmLabel ?? (fa ? "باشه" : confirmation ? "Confirm" : "Got it")}
        </button>
      </div>
    </Modal>
  );
}
