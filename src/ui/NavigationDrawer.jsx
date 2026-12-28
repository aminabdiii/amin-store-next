"use client";
import { useLayoutEffect, useId, useRef, useState } from "react";
import { HiBars3, HiXMark } from "react-icons/hi2";
import Logo from "./Logo";
import { storeCopy } from "./store-copy";

export default function NavigationDrawer({ label, locale, children }) {
  const copy = storeCopy[locale];
  const id = useId();
  const trigger = useRef(null);
  const menu = useRef(null);
  const closeButton = useRef(null);
  const [phase, setPhase] = useState("closed");
  const closeMenu = () => menu.current.close();

  useLayoutEffect(() => {
    const dialog = menu.current;
    if (phase !== "open") return;
    dialog.showModal();
    closeButton.current.focus();
    const resize = new ResizeObserver(([entry]) => {
      if (!entry.contentRect.width) dialog.close();
    });
    resize.observe(trigger.current);
    return () => resize.disconnect();
  }, [phase]);
  return (
    <>
      <button
        type="button"
        className="icon-btn menu-trigger"
        ref={trigger}
        aria-label={label}
        aria-controls={id}
        aria-haspopup="dialog"
        aria-expanded={phase === "open"}
        onClick={() => setPhase("open")}
      >
        <HiBars3 aria-hidden />
      </button>
      <dialog
        ref={menu}
        className="store-drawer"
        aria-label={label}
        id={id}
        inert={phase === "closing"}
        onClose={async (event) => {
          // Release focus immediately. Keep the content visible for the exit transition.
          const dialog = event.currentTarget;
          if (dialog.open) return;
          setPhase("closing");
          await Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished));
          if (!dialog.open) setPhase("closed");
        }}
        onClick={(event) => {
          if (event.target === menu.current || event.target.closest("a")) closeMenu();
        }}
      >
        {phase !== "closed" && (
          <div className="min-h-full p-5">
            <div className="flex items-center justify-between border-b pb-5">
              <Logo locale={locale} />
              <button
                type="button"
                className="icon-btn"
                aria-label={copy.closeMenu}
                ref={closeButton}
                onClick={closeMenu}
              >
                <HiXMark />
              </button>
            </div>
            {children}
          </div>
        )}
      </dialog>
    </>
  );
}
