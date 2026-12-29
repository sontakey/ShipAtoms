"use client";
import { useEffect, useRef } from "react";
import { recordEvent } from "./Events";
import Signup from "./Signup";
export default function Prompt({
  source,
  mock,
  close,
}: {
  source: string;
  mock: boolean;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    const previous = document.activeElement;
    const mobile = source === "mobile";
    const start = d.querySelector<HTMLElement>(".nl-start")!;
    start.autofocus = true;
    if (mobile) {
      d.show();
      if (previous instanceof HTMLElement)
        previous.focus({ preventScroll: true });
    } else {
      d.showModal();
      start.focus({ preventScroll: true });
    }
    const handleKey = (e: KeyboardEvent) => {
      if (!mobile && e.key === "Tab") {
        const controls = d.querySelectorAll<HTMLElement>(
          "a[href], button:enabled, input[type=email], iframe",
        );
        const first = controls[0],
          last = controls[controls.length - 1];
        const active = document.activeElement;
        if (
          active === d ||
          active?.matches("[tabindex='-1']") ||
          active === (e.shiftKey ? first : last)
        ) {
          e.preventDefault();
          (e.shiftKey ? last : first)?.focus();
        }
      }
      if (e.key === "Escape") {
        e.preventDefault();
        dismiss();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      const restore = !mobile || d.contains(document.activeElement);
      d.close();
      if (restore && previous instanceof HTMLElement)
        previous.focus({ preventScroll: true });
    };
  }, [source]);
  function dismiss() {
    try {
      localStorage.setItem("sa-dismiss", String(Date.now() + 30 * 86400000));
    } catch {}
    const d = ref.current;
    if (!d || d.classList.contains("leaving")) return;
    recordEvent("newsletter_prompt_dismiss", { placement: source });
    d.classList.add("leaving");
    setTimeout(
      close,
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 160,
    );
  }
  return (
    <dialog
      ref={ref}
      className="nl-dialog"
      data-mobile={source === "mobile"}
      aria-label="ShipAtoms Field Notes"
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <span
        className="nl-start"
        tabIndex={-1}
        aria-label="ShipAtoms Field Notes"
        role="group"
      />
      <button className="nl-close" aria-label="Close" onClick={dismiss}>
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path
            d="M4 4l10 10M14 4L4 14"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      </button>
      <Signup source={source} mock={mock} />
    </dialog>
  );
}
