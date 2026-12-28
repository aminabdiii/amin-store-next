"use client";
import type { IconType } from "react-icons";
import { useId, useLayoutEffect, useRef } from "react";
import { FiMoreVertical } from "react-icons/fi";
import { useDisclosure } from "@/hooks/useDisclosure";
import { usePanel } from "./usePanel";

export default function ActionsMenu({
  target,
  pending,
  items,
}: {
  target: string;
  pending: boolean;
  items: (false | { label: string; icon: IconType; onSelect: () => void; danger?: boolean })[];
}) {
  const { t } = usePanel();
  const { root, button, expanded, setExpanded } = useDisclosure();
  const menu = useRef<HTMLDivElement>(null);
  const last = useRef(false);
  const id = useId();
  const label = t.actions + " · " + target;
  useLayoutEffect(() => {
    if (!expanded) return;
    const list = menu.current;
    if (!list || !button.current) return;
    const bounds = button.current.getBoundingClientRect();
    list.classList.toggle(
      "above",
      bounds.bottom + list.offsetHeight + 8 > window.innerHeight &&
        bounds.top > window.innerHeight - bounds.bottom,
    );
    const item = last.current ? list.lastElementChild : list.firstElementChild;
    if (item instanceof HTMLElement) item.focus({ preventScroll: true });
    last.current = false;
  }, [expanded, button]);

  function navigate(event: React.KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
    const current = buttons.findIndex((button) => button === document.activeElement);
    switch (event.key) {
      case "ArrowDown":
        buttons[(current + 1) % buttons.length].focus();
        break;
      case "ArrowUp":
        buttons[(current + buttons.length - 1) % buttons.length].focus();
        break;
      case "Home":
        buttons[0].focus();
        break;
      case "End":
        buttons.at(-1)?.focus();
        break;
      case "Tab":
        button.current?.focus();
        setExpanded(false);
        return;
      default:
        return;
    }
    event.preventDefault();
  }
  return (
    <div ref={root} className="row-menu">
      <button
        ref={button}
        className="icon-btn"
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={expanded}
        aria-controls={expanded ? id : undefined}
        disabled={pending}
        aria-busy={pending}
        onClick={() => setExpanded(!expanded)}
        onKeyDown={(event) => {
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            last.current = event.key === "ArrowUp";
            setExpanded(true);
          }
        }}
      >
        <FiMoreVertical aria-hidden />
      </button>
      {expanded && (
        <div id={id} role="menu" aria-label={label} ref={menu} onKeyDown={navigate}>
          {items
            .filter((item) => !!item)
            .map(({ label, icon: Icon, onSelect, danger }) => (
              <button
                key={label}
                type="button"
                tabIndex={-1}
                role="menuitem"
                className={danger ? "danger" : undefined}
                onClick={() => {
                  setExpanded(false);
                  button.current?.focus({ preventScroll: true });
                  onSelect();
                }}
              >
                <Icon aria-hidden />
                {label}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
