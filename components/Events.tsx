"use client";
import { useEffect } from "react";
export function privacyOptOut() {
  return (
    navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl === true
  );
}
export function recordEvent(
  name: string,
  fields: Record<string, string | number> = {},
) {
  window.dispatchEvent(
    new CustomEvent("shipatoms", { detail: { name, fields } }),
  );
}
export function Events() {
  useEffect(() => {
    const track = (
      name: string,
      fields: Record<string, string | number> = {},
    ) => {
      if (privacyOptOut()) return;
      try {
        (window as Window & { gtag?: (...args: unknown[]) => void }).gtag?.(
          "event",
          name,
          {
            page_path: location.pathname,
            ...fields,
          },
        );
      } catch {
        /* A blocked analytics provider must not interrupt site actions. */
      }
    };
    const handle = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (typeof detail === "string") track(detail);
      else if (detail?.name) track(detail.name, detail.fields);
    };
    if (
      !privacyOptOut() &&
      location.pathname.startsWith("/projects/") &&
      new URLSearchParams(location.search).get("ref") === "badge"
    )
      track("badge_referral");
    // Native change fires when an edit is committed, including range releases.
    function change(e: Event) {
      if (
        e.target instanceof Element &&
        e.target.closest(".workbench, .trace-width, .allowance")
      )
        track("tool_used");
    }
    function click(e: MouseEvent) {
      if (e.button !== (e.type === "auxclick" ? 1 : 0)) return;
      const anchor = (e.target as Element)?.closest?.("a");
      if (
        e.type === "click" &&
        anchor?.hasAttribute("download") &&
        /^\/data\/(research|catalog)\.(csv|json)$/.test(anchor.pathname) &&
        !privacyOptOut()
      )
        track("catalog_download", { file: anchor.pathname.split("/").pop()! });
      if (anchor?.dataset.featured) {
        track("featured_click", { featured_id: anchor.dataset.featured });
        return;
      }
      if (anchor?.dataset.inquiry === "sponsorship") {
        track("sponsorship_inquiry_click");
        return;
      }
      if (anchor?.dataset.purchase && anchor.dataset.board) {
        track("purchase_click", {
          product: anchor.dataset.board,
          destination: anchor.dataset.purchase,
          merchant: anchor.dataset.merchant || anchor.hostname,
          affiliate: Number(anchor.relList.contains("sponsored")),
        });
        return;
      }
      if (e.type === "auxclick") return;
      const event = anchor?.dataset.blogEvent;
      if (anchor && event) track(event, { link_url: anchor.pathname });
      if (anchor?.origin === "https://github.com") {
        const repo = /^\/([\w-]+)\/([\w.-]+)(?:\/|$)/.exec(anchor.pathname);
        if (repo)
          track("outbound_repo_click", {
            repository: repo[1] + "/" + repo[2],
            link_url: anchor.origin + "/" + repo[1] + "/" + repo[2],
          });
      }
      if ((e.target as Element)?.closest?.(".workbench button"))
        track("tool_used");
    }
    document.addEventListener("change", change);
    document.addEventListener("click", click);
    document.addEventListener("auxclick", click);
    window.addEventListener("shipatoms", handle);
    return () => {
      document.removeEventListener("change", change);
      document.removeEventListener("click", click);
      document.removeEventListener("auxclick", click);
      window.removeEventListener("shipatoms", handle);
    };
  }, []);
  return null;
}
