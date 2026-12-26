"use client";
import { useEffect } from "react";
export function Events() {
  useEffect(() => {
    const track = (name: string, destination?: string) => {
      (window as Window & { gtag?: (...args: unknown[]) => void }).gtag?.(
        "event",
        name,
        {
          page_path: location.pathname,
          ...(destination ? { link_url: destination } : {}),
        },
      );
    };
    const handle = (e: Event) => track((e as CustomEvent).detail);
    function click(e: MouseEvent) {
      const anchor = (e.target as Element)?.closest?.("a");
      const event = anchor?.dataset.blogEvent;
      if (anchor && event) track(event, anchor.pathname);
      if ((e.target as Element)?.closest?.('a[href^="https://github.com/"]'))
        track("outbound_repo_click");
    }
    document.addEventListener("click", click);
    window.addEventListener("shipatoms", handle);
    return () => {
      document.removeEventListener("click", click);
      window.removeEventListener("shipatoms", handle);
    };
  }, []);
  return null;
}
