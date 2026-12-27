"use client";

import { useEffect, useEffectEvent, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const searchDelayMs = 350;

function readSearch(query: string) {
  return new URLSearchParams(query).get("s")?.slice(0, 200) ?? "";
}

export function useCatalogSearch() {
  const committed = useSearchParams().toString();
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [composing, setComposing] = useState(false);
  const [state, setState] = useState(() => ({
    committed,
    target: committed,
    draft: readSearch(committed),
  }));

  if (state.committed !== committed) {
    setState({
      committed,
      target: committed,
      draft: state.target === committed ? state.draft : readSearch(committed),
    });
  }

  function updateParams(update: (params: URLSearchParams) => void) {
    const next = new URLSearchParams(state.target);
    update(next);
    const target = next.toString();
    if (target === state.target) return;

    setState((current) => ({ ...current, target }));
    const href = target ? `${pathname}?${target}` : pathname;
    startTransition(() => {
      if (target === committed) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    });
  }

  function setDraft(draft: string) {
    setState((current) => ({ ...current, draft }));
  }

  function submitSearch(draft: string) {
    const search = draft.trim();
    updateParams((params) => {
      if (search) params.set("s", search);
      else params.delete("s");
    });
  }

  const applyDraft = useEffectEvent(() => submitSearch(state.draft));
  const appliedSearch = readSearch(state.target);

  useEffect(() => {
    if (composing || state.draft === appliedSearch || state.draft.trim() === appliedSearch) return;
    const timer = window.setTimeout(() => applyDraft(), searchDelayMs);
    const cancel = () => window.clearTimeout(timer);
    window.addEventListener("popstate", cancel);
    return () => {
      cancel();
      window.removeEventListener("popstate", cancel);
    };
  }, [appliedSearch, composing, state.draft]);

  return {
    params: new URLSearchParams(state.target),
    draft: state.draft,
    setDraft,
    composing,
    setComposing,
    submitSearch,
    updateParams,
    pending,
  };
}
