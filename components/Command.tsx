"use client";
import { useEffect, useState } from "react";

const load = () => import("./SearchPalette");
let data: Promise<string[][]> | undefined;
function index() {
  return (data ??= fetch("/api/search")
    .then((response) => {
      if (!response.ok) throw Error("Index unavailable");
      return response.json();
    })
    .catch((error) => {
      data = undefined;
      throw error;
    }));
}
function preload() {
  Promise.all([load(), index()])
    .then(([palette, rows]) => palette.prepare(rows))
    .catch(() => {});
}
export const searchIntent = {
  onPointerEnter: preload,
  onFocus: preload,
  onTouchStart: preload,
  "aria-haspopup": "dialog" as const,
};
export function openSearch() {
  window.dispatchEvent(new Event("open-search"));
}
export function SearchButton() {
  return (
    <button {...searchIntent} className="rail-search" onClick={openSearch}>
      Search <kbd>⌘ K</kbd>
    </button>
  );
}
export function Command() {
  const [Palette, setPalette] =
    useState<Awaited<ReturnType<typeof load>>["default"]>();
  useEffect(() => {
    function show() {
      preload();
      load()
        .then((module) => setPalette(() => module.default))
        .catch(() => location.assign("/directory#search"));
    }
    function idle() {
      if ("requestIdleCallback" in window) window.requestIdleCallback(preload);
    }
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle);
    window.addEventListener("open-search", show);
    return () => {
      window.removeEventListener("load", idle);
      window.removeEventListener("open-search", show);
    };
  }, []);
  return Palette ? (
    <Palette index={index} dismiss={() => setPalette(undefined)} />
  ) : null;
}
