import type { Locale } from "@/routing/paths";
import { useLayoutEffect, useRef } from "react";
import { FiX } from "react-icons/fi";
export default function Modal({
  title,
  onClose,
  children,
  wide = false,
  locale = "en",
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
  locale?: Locale;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-initial-focus]")?.focus();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={wide ? "store-modal wide" : "store-modal"}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      <div className="p-5 sm:p-7">
        {wide && (
          <div className="mb-5 flex items-center justify-between border-b pb-3">
            <h2 className="text-xl font-semibold">{title}</h2>
            <button
              type="button"
              className="icon-btn"
              aria-label={locale === "fa" ? "بستن" : "Close dialog"}
              onClick={onClose}
            >
              <FiX />
            </button>
          </div>
        )}
        {children}
      </div>
    </dialog>
  );
}
