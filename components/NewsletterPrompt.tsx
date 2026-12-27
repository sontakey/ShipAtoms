"use client";
import { useEffect, useRef } from "react";
import { eventHit } from "./Instruments";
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
    if (source === "mobile") d.show();
    else d.showModal();
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        dismiss();
      }
    };
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("keydown", escape);
      d.close();
    };
  }, [source]);
  function dismiss() {
    try {
      localStorage.setItem("sa-dismiss", String(Date.now() + 30 * 86400000));
    } catch {}
    const d = ref.current;
    if (!d || d.classList.contains("leaving")) return;
    eventHit("newsletter_prompt_dismiss");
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
      aria-label="ShipAtoms Field Notes"
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <button className="nl-close" onClick={dismiss}>
        Close
      </button>
      <Signup source={source} mock={mock} />
    </dialog>
  );
}
