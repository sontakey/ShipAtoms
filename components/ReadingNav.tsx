"use client";
import { useEffect, useId, useRef, useState } from "react";

export function ReadingNav({ items }: { items: string[][] }) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const targets = items.map(([key]) => document.getElementById(key));
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = Math.min(140, innerHeight * 0.22);
      const index = targets.findLastIndex(
        (el) => el && el.getBoundingClientRect().top <= line,
      );
      setCurrent(Math.max(0, index));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items]);

  useEffect(() => {
    const box = list.current;
    if (!box || button.current?.offsetWidth || box.matches(":focus-within"))
      return;
    const link = box.children[current] as HTMLElement;
    if (!link) return;
    if (
      link.offsetTop < box.scrollTop ||
      link.offsetTop + link.offsetHeight > box.scrollTop + box.clientHeight
    )
      box.scrollTop = link.offsetTop - box.clientHeight / 3;
  }, [current]);

  return (
    <nav
      className="reading-nav"
      aria-label="On this page"
      onKeyDown={(event) => {
        if (expanded && event.key === "Escape") {
          setExpanded(false);
          button.current?.focus();
        }
      }}
    >
      <div className="reading-label" aria-hidden="true">
        On this page
      </div>
      <button
        ref={button}
        type="button"
        aria-controls={id}
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        Jump to <span>{items[current]?.[1]}</span>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
          <path
            d="m3 6 5 5 5-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      </button>
      <div id={id} ref={list} data-expanded={expanded}>
        {items.map(([key, label], i) => (
          <a
            key={key}
            href={"#" + key}
            aria-current={current === i ? "location" : undefined}
            onClick={(event) => {
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              setExpanded(false);
              const target = document.getElementById(key);
              if (target) {
                if (target instanceof HTMLDetailsElement) target.open = true;
                target.tabIndex = -1;
                target.focus({ preventScroll: true });
              }
            }}
          >
            <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
