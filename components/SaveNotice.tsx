"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { key } from "@/lib/workbench";
import "./save-notice.css";
export type Notice = {
  removed?: string;
  undo?: () => void;
  isRestored: () => boolean;
  warning: boolean;
  origin: Element | null;
};
export function SaveNotice() {
  const [notice, set] = useState<Notice>();
  const route = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    set(undefined);
    setHover(false);
    setFocused(false);
  }, [route]);
  useEffect(() => {
    if (!notice || hover || focused) return;
    const timer = window.setTimeout(() => set(undefined), 10000);
    return () => window.clearTimeout(timer);
  }, [notice, hover, focused]);
  const undo = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const receive = (e: Event) => set((e as CustomEvent<Notice>).detail);
    const sync = () => set((n) => (n?.isRestored() ? undefined : n));
    window.addEventListener(key, sync);
    window.addEventListener("storage", sync);
    window.addEventListener("save-notice", receive);
    return () => {
      window.removeEventListener("save-notice", receive);
      window.removeEventListener(key, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  useEffect(() => {
    if (!notice) {
      setHover(false);
      setFocused(false);
      return;
    }
    if (
      notice.origin &&
      !notice.origin.isConnected &&
      document.activeElement === document.body
    )
      undo.current?.focus({ preventScroll: true });
  }, [notice]);
  function finish(revert: boolean) {
    if (!notice) return;
    const { removed, origin } = notice;
    const returnFocus = root.current?.contains(document.activeElement);
    set(undefined);
    if (revert) notice.undo?.();
    if (!returnFocus) return;
    requestAnimationFrame(() => {
      if (
        document.activeElement !== document.body ||
        location.pathname !== route
      )
        return;
      const target =
        origin instanceof HTMLElement && origin.isConnected
          ? origin
          : (document.querySelector<HTMLElement>(
              '[data-save="' + removed + '"],[data-remove="' + removed + '"]',
            ) ??
            document.querySelector<HTMLElement>(
              ".saved-filter button,.project-bench",
            ));
      target?.focus({ preventScroll: true });
    });
  }
  return (
    <div
      className="save-notice"
      ref={root}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") finish(false);
      }}
    >
      <span role="status">
        {notice?.removed ? "Project removed. " : ""}
        {notice?.warning
          ? "Storage unavailable. Changes last only on this page."
          : ""}
      </span>
      {notice?.removed && (
        <button ref={undo} onClick={() => finish(true)}>
          Undo
        </button>
      )}
      {notice && (
        <button aria-label="Dismiss notification" onClick={() => finish(false)}>
          ×
        </button>
      )}
    </div>
  );
}
