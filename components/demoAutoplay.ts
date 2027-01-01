type Card = { ratio: number; preview: (start: boolean) => void };
const cards = new Map<Element, Card>();
let observer: IntersectionObserver | undefined;
let winner: Card | undefined;
let manual: Card | undefined;
let cleanup: () => void;

export function selectManual(frame: Element) {
  manual = cards.get(frame);
  if (winner !== manual) winner?.preview(false);
  winner = undefined;
}

function observe() {
  const mobile = matchMedia("(max-width: 767px), (any-pointer: coarse)");
  const reduce = matchMedia(
    "(prefers-reduced-motion: reduce), (prefers-reduced-data: reduce)",
  );
  const connection = (
    navigator as Navigator & {
      connection?: EventTarget & { saveData?: boolean; effectiveType?: string };
    }
  ).connection;

  function choose() {
    let next: Card | undefined;
    if (manual && manual.ratio < 0.5) manual = undefined;
    if (
      !manual &&
      mobile.matches &&
      !reduce.matches &&
      !document.hidden &&
      !connection?.saveData &&
      !["2g", "slow-2g"].includes(connection?.effectiveType ?? "")
    ) {
      // Keep the current preview on ties, including two fully visible cards.
      if (winner && winner.ratio >= 0.5) next = winner;
      for (const card of cards.values()) {
        if (card.ratio >= 0.5 && (!next || card.ratio > next.ratio))
          next = card;
      }
    }
    if (winner === next) return;
    winner?.preview(false);
    winner = next;
    next?.preview(true);
  }

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const card = cards.get(entry.target);
        if (card) card.ratio = entry.intersectionRatio;
      }
      choose();
    },
    { threshold: Array.from({ length: 51 }, (_, i) => 0.5 + i / 100) },
  );

  const controller = new AbortController();
  const { signal } = controller;
  for (const target of [mobile, reduce, connection])
    target?.addEventListener("change", choose, { signal });
  document.addEventListener("visibilitychange", choose, { signal });
  cleanup = () => {
    controller.abort();
    observer?.disconnect();
    observer = undefined;
  };
  return choose;
}

let refresh: () => void;
export function registerDemo(frame: Element, preview: Card["preview"]) {
  if (!observer) refresh = observe();
  const card = { ratio: 0, preview };
  cards.set(frame, card);
  observer!.observe(frame);
  return () => {
    observer?.unobserve(frame);
    cards.delete(frame);
    if (manual === card) manual = undefined;
    if (winner === card) winner = undefined;
    if (!cards.size) cleanup();
    else queueMicrotask(refresh);
  };
}
