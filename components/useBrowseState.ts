"use client";
import { useEffect, useState } from "react";

// Each directory owns only its declared keys. Preserve fragments, comparison
// selections and any other controls on the same page.
export function useBrowseState<T extends Record<string, string>>(defaults: T) {
  const [initial] = useState(defaults);
  const [state, set] = useState(initial);
  useEffect(() => {
    function restore() {
      const params = new URLSearchParams(location.search);
      set(
        Object.fromEntries(
          Object.entries(initial).map(([k, v]) => [k, params.get(k) || v]),
        ) as T,
      );
    }
    restore();
    addEventListener("popstate", restore);
    return () => removeEventListener("popstate", restore);
  }, [initial]);
  function change(patch: Partial<T>, typing = false) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(patch)) {
      if (value && value !== initial[key]) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href)
      history[typing ? "replaceState" : "pushState"](history.state, "", url);
    set((previous) => ({ ...previous, ...patch }));
  }
  return [state, change, () => change(initial)] as const;
}
