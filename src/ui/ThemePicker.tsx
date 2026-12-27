"use client";
import { useEffect, type MouseEvent } from "react";
import { FiCheck, FiMonitor, FiMoon, FiSun } from "react-icons/fi";
import { useDisclosure } from "@/hooks/useDisclosure";
import type { Locale } from "@/routing/paths";

const choices = [
  { id: "system", icon: FiMonitor, en: "System", fa: "سیستم" },
  { id: "light", icon: FiSun, en: "Light", fa: "روشن" },
  { id: "dark", icon: FiMoon, en: "Dark", fa: "تیره" },
] as const;

const preference = "(prefers-color-scheme: dark)";

function setAppearance(theme: string) {
  const html = document.documentElement;
  const dark = theme === "dark" || (theme === "system" && matchMedia(preference).matches);
  html.dataset.theme = theme;
  html.classList.toggle("dark", dark);
}

export default function ThemePicker({ locale }: { locale: Locale }) {
  const { root, button, expanded, setExpanded } = useDisclosure();
  const label = locale === "fa" ? "انتخاب تم" : "Choose theme";
  useEffect(() => {
    const media = matchMedia(preference);
    function sync() {
      if (document.documentElement.dataset.theme === "system") setAppearance("system");
    }
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  function choose(theme: string, event: MouseEvent<HTMLButtonElement>) {
    const rect = button.current!.getBoundingClientRect();
    setExpanded(false);
    button.current?.focus();
    if (theme === document.documentElement.dataset.theme) return;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* Private browsing may disable storage. */
    }
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAppearance(theme);
      return;
    }
    const x = event.detail ? event.clientX : rect.left + rect.width / 2;
    const y = event.detail ? event.clientY : rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transition = document.startViewTransition(() => setAppearance(theme));
    transition.ready.then(
      () => {
        document.documentElement.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 320, easing: "ease-out", pseudoElement: "::view-transition-new(root)" },
        );
      },
      () => {
        /* A later transition can supersede this one. */
      },
    );
  }

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        className="icon-btn"
        type="button"
        aria-expanded={expanded}
        aria-label={label}
        title={label}
        onClick={() => setExpanded(!expanded)}
      >
        <FiMoon className="light-only" />
        <FiSun className="dark-only" />
      </button>
      {expanded && (
        <div role="group" aria-label={label} className="theme-choices">
          {choices.map(({ id, icon: Icon, ...names }) => (
            <button
              type="button"
              key={id}
              aria-pressed={document.documentElement.dataset.theme === id}
              onClick={(event) => choose(id, event)}
            >
              <Icon />
              {names[locale]}
              <FiCheck className="ms-auto" aria-hidden />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
