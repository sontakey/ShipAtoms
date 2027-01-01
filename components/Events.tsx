"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useReportWebVitals } from "next/web-vitals";
import { events, track, privacyOptOut, type EventName } from "@/lib/analytics";
export { privacyOptOut };
export function recordEvent(
  name: string,
  fields: Record<string, string | number> = {},
) {
  window.dispatchEvent(
    new CustomEvent("shipatoms", { detail: { name, fields } }),
  );
}
function merchantNetwork(a: HTMLAnchorElement) {
  const host = a.hostname.replace(/^www\./, "");
  const q = new URL(a.href).searchParams;
  if (host === "awin1.com") return "awin";
  if (host === "amazon.com" || host.endsWith(".amazon.com")) return "amazon";
  if (host === "omi.me") return "omi";
  if (host === "pcbway.com" && a.pathname.startsWith("/g/")) return "pcbway";
  if (host === "dfrobot.com" && q.has("tracking")) return "dfrobot";
  if (host === "seeedstudio.com" && q.has("sensecap_affiliate")) return "seeed";
  if (host === "sparkfun.com" && q.has("affiliate_code")) return "sparkfun";
  if (host === "lilygo.cc" && q.has("bg_ref")) return "bixgrow";
  return "direct";
}
function merchantPlacement(a: HTMLAnchorElement) {
  if (a.closest(".buy-row")) return "where_to_buy";
  if (a.closest("table")) return "comparison_table";
  if (a.closest("details.buy-panel")) return "detail_cta";
  if (a.closest("article, li, .card, [class*='card']")) return "card";
  return "inline";
}
function report({
  name,
  value,
  rating,
  id,
}: Parameters<typeof useReportWebVitals>[0] extends (metric: infer M) => void
  ? M
  : never) {
  if (name === "LCP" || name === "CLS" || name === "INP")
    track(name, { value, metric_rating: rating, metric_id: id });
}
function click(e: MouseEvent) {
  if (
    e.button !== (e.type === "auxclick" ? 1 : 0) ||
    !(e.target instanceof Element)
  )
    return;
  const node = e.target;
  if (node.closest(".workbench button")) track("tool_used");
  if (
    node.closest(
      "#convert button,.calculator button,.allowance button,.trace-width button",
    )
  )
    calculator();
  const a = node.closest("a");
  if (!a) return;
  const data = a.dataset;
  const link_url = /^https?:$/.test(a.protocol) ? a.origin + a.pathname : "";
  if (
    a.hasAttribute("download") ||
    /\.(pdf|zip|csv|stl|step|ino|json|md)$/i.test(a.pathname)
  ) {
    const file = link_url ? a.pathname.split("/").pop() : "download";
    track("file_download", { file_name: file, link_url });
    if (/^\/data\/(research|catalog)\.(csv|json)$/.test(a.pathname))
      track("catalog_download", { file });
  }
  if (data.featured) track("featured_click", { featured_id: data.featured });
  if (data.inquiry === "sponsorship") track("sponsorship_inquiry_click");
  if (data.purchase && data.board) {
    const merchant = data.merchant || a.hostname;
    track("affiliate_click", {
      network: merchantNetwork(a),
      merchant,
      product_id: data.board,
      product_name:
        a.closest(".buy-row")?.querySelector("strong")?.textContent?.trim() ||
        data.board,
      placement: merchantPlacement(a),
      link_url,
      outbound: true,
      ...(data.price ? { price: Number(data.price) } : {}),
    });
    track("purchase_click", {
      product: data.board,
      destination: data.purchase,
      merchant,
      affiliate: Number(a.relList.contains("sponsored")),
    });
    return;
  }
  if (data.blogEvent === "blog_cta_click")
    track("blog_cta_click", { link_url: a.pathname });
  if (
    a.origin === location.origin &&
    a.closest(".save-preview") &&
    a.pathname.startsWith("/projects/")
  )
    track("select_item", { items: [{ item_id: a.pathname.split("/")[2] }] });
  if (!link_url || a.origin === location.origin) return;
  track("outbound_click", { link_url, outbound: true });
  if (a.origin === "https://github.com") {
    const repo = /^\/([\w-]+)\/([\w.-]+)(?:\/|$)/.exec(a.pathname);
    if (repo) {
      const repository = repo[1] + "/" + repo[2];
      const fields = {
        repository,
        link_url: a.origin + "/" + repository,
        outbound: true,
      };
      track("repo_click", fields);
      track("outbound_repo_click", fields);
    }
  }
}
function calculator() {
  track("calculator_use", { calculator: location.pathname.split("/").pop() });
}
function change(e: Event) {
  if (!(e.target instanceof Element)) return;
  if (e.target.closest(".workbench,.trace-width,.allowance"))
    track("tool_used");
  if (e.target.closest("#convert,.calculator,.trace-width,.allowance"))
    calculator();
}
function video(e: Event) {
  const v = e.target;
  if (!(v instanceof HTMLVideoElement) || v.loop) return;
  const video_id = v.closest<HTMLElement>("[data-x-demo]")?.dataset.xDemo;
  if (video_id)
    track(e.type === "play" ? "video_play" : "video_complete", { video_id });
}
function handle(e: Event) {
  const d = (e as CustomEvent).detail;
  const name = typeof d === "string" ? d : d?.name;
  if (typeof name === "string" && Object.hasOwn(events, name))
    track(name as EventName, d.fields);
}
export function Events() {
  const path = usePathname();
  useReportWebVitals(report);
  useEffect(() => {
    if (privacyOptOut()) return;
    if (
      location.pathname.startsWith("/projects/") &&
      new URLSearchParams(location.search).get("ref") === "badge"
    )
      track("badge_referral");
    const thresholds = [25, 50, 75, 90];
    function scroll() {
      const depth =
        (100 * (scrollY + innerHeight)) / document.documentElement.scrollHeight;
      while (thresholds.length && depth >= thresholds[0])
        track("scroll_depth", { percent_scrolled: thresholds.shift() });
    }
    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener("scroll", scroll, { signal, passive: true });
    document.addEventListener("change", change, { signal });
    document.addEventListener("click", click, { signal });
    document.addEventListener("auxclick", click, { signal });
    for (const event of ["play", "ended"])
      document.addEventListener(event, video, { capture: true, signal });
    window.addEventListener("shipatoms", handle, { signal });
    return () => controller.abort();
  }, [path]);
  return null;
}
