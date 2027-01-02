const metric = [
  "Core Web Vital",
  "value",
  "metric_rating",
  "metric_id",
] as const;
const repo = [
  "Repository visit",
  "repository",
  "link_url",
  "outbound",
] as const;
const newsletter = ["Newsletter interaction", "placement"] as const;
const save = [
  "Workbench membership change",
  "project_slug",
  "placement",
] as const;
const file = ["Download", "file", "file_name", "link_url"] as const;
const item = ["Project discovery", "items"] as const;
// GA4 ecommerce for PCB art direct checkout. Values are US dollars.
const cart = [
  "PCB art cart change",
  "currency",
  "value",
  "items",
] as const;
export const events = {
  sign_up: ["Account created", "method"],
  login: ["Signed in", "method"],
  studio_template_select: ["Select PCB template", "template"],
  studio_export: [
    "Download artwork",
    "template",
    "mask_color",
    "finish",
    "fab",
  ],
  studio_order_click: ["Open fab quote", "fab", "template"],
  studio_share: ["Share board", "method", "template"],
  page_view: ["One document view including missing pages"],
  view_item: [
    "Project or PCB art discovery",
    "items",
    "currency",
    "value",
  ],
  select_item: item,
  view_item_list: [
    "PCB art list shown",
    "item_list_id",
    "item_list_name",
    "items",
  ],
  add_to_cart: cart,
  remove_from_cart: cart,
  begin_checkout: [
    "Stripe Checkout opened",
    "currency",
    "value",
    "items",
    "coupon",
  ],
  purchase: [
    "Paid PCB art order",
    "transaction_id",
    "value",
    "currency",
    "shipping",
    "coupon",
    "items",
  ],
  generate_lead: [
    "Event badge quote sent",
    "lead_source",
    "currency",
    "value",
  ],
  affiliate_click: [
    "Store visit including direct sourcing",
    "network",
    "merchant",
    "product_id",
    "product_name",
    "price",
    "placement",
    "link_url",
    "outbound",
  ],
  purchase_click: [
    "Legacy sourcing alias for existing dashboards",
    "product",
    "destination",
    "merchant",
    "affiliate",
  ],
  outbound_click: ["External non-store link", "link_url", "outbound"],
  repo_click: repo,
  outbound_repo_click: [
    "Legacy repository key event",
    "repository",
    "link_url",
    "outbound",
  ],
  video_autoplay: ["X demo autoplay started", "video_id"],
  video_play: ["X demo started", "video_id"],
  video_complete: ["X demo finished", "video_id"],
  reel_sort: ["Reel feed sorted", "sort"],
  reel_view: ["Reel clip viewed", "index", "id"],
  reel_complete: ["Reel clip completed", "index", "id"],
  reel_sound_on: ["Reel sound enabled", "index", "id"],
  reel_share: ["Reel shared", "id", "method"],
  reel_build_click: ["Reel build link clicked", "id", "link_url"],
  search: [
    "Committed directory search, text always redacted",
    "search_term",
    "results_count",
  ],
  directory_search: ["Legacy finder search", "query_length"],
  directory_filter: ["Legacy finder facet", "filter_name", "filter_value"],
  filter_apply: ["Facet selected", "filter_name", "filter_value"],
  sort_change: ["Ordering selected", "sort_by"],
  save_project: save,
  unsave_project: save,
  share_shortlist: ["Shortlist copied"],
  newsletter_form_view: newsletter,
  newsletter_form_start: newsletter,
  newsletter_submit: newsletter,
  newsletter_error: newsletter,
  newsletter_signup: newsletter,
  newsletter_confirmed: newsletter,
  newsletter_prompt_view: newsletter,
  newsletter_prompt_dismiss: newsletter,
  advertise_view: ["Inquiry page shown"],
  advertise_inquiry: ["Inquiry submitted"],
  sponsorship_inquiry_click: ["Sponsorship CTA"],
  featured_click: ["Featured placement", "featured_id"],
  scroll_depth: ["Page threshold reached", "percent_scrolled"],
  file_download: file,
  catalog_download: file,
  checklist_download: file,
  blog_cta_click: ["Journal navigation", "link_url"],
  copy_code: ["Code copied"],
  chart_copied: ["Chart copied"],
  calculator_use: ["Calculator interaction", "calculator"],
  tool_used: ["Legacy tool interactions including planner", "action"],
  badge_referral: ["Inbound project badge"],
  badge_select: ["Badge selected", "variant", "format"],
  badge_copy: ["Badge copied", "variant", "format"],
  flash_start: ["Firmware write started", "board", "firmware"],
  flash_success: ["Firmware verified", "board", "firmware"],
  flash_fail: ["Firmware write failed", "board", "firmware"],
  pcbcard_generate: ["PCB art or business card generated", "mode", "shape", "finish"],
  pcbcard_download: ["PCB art Gerber ZIP or SVG downloaded", "mode", "format"],
  pcbcard_order_click: ["PCB art fab order link clicked", "fab", "mode"],
  LCP: metric,
  INP: metric,
  CLS: metric,
} as const;
export type EventName = keyof typeof events;
type Fields<N extends EventName> = Partial<
  Record<
    (typeof events)[N] extends readonly [string, ...infer P extends string[]]
      ? P[number]
      : never,
    string | number | boolean | Record<string, string | number>[]
  >
>;
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    setAnalyticsLocation?: () => void;
    startAnalytics?: () => void;
  }
}
export function privacyOptOut() {
  return (
    navigator.doNotTrack === "1" ||
    !!(navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl
  );
}
export function context() {
  const missing = !!document.querySelector(".missing-page");
  const page_path = missing
    ? "/404"
    : location.pathname.startsWith("/tools/pcb-art-studio/s/")
      ? "/tools/pcb-art-studio/s/shared"
      : location.pathname;
  return {
    page_path,
    page_type: missing ? "404" : page_path.split("/")[1] || "home",
    ...(cookie("internal") === "1" ? { traffic_type: "internal" } : {}),
  };
}
export function cookie(name: string) {
  try {
    return document.cookie
      .split("; ")
      .find((x) => x.startsWith("sa_" + name + "="))
      ?.split("=")[1];
  } catch {
    return undefined;
  }
}
export function write(name: string, value: string, age = 34128000) {
  try {
    document.cookie =
      "sa_" +
      name +
      "=" +
      value +
      "; Max-Age=" +
      age +
      "; Path=/; SameSite=Lax; Secure";
  } catch {
    /* Storage blocked */
  }
}
let visitor = "",
  attribution: Record<string, string> = {};
export function identify(grant: boolean) {
  visitor = "";
  attribution = {};
  if (!grant) {
    for (const key of ["vid", "ft", "lt"]) if (cookie(key)) write(key, "", 0);
    return;
  }
  const old = cookie("vid");
  const id = old && /^[a-f0-9-]{36}$/.test(old) ? old : crypto.randomUUID();
  if (id !== old) write("vid", id);
  if (cookie("vid") !== id) return;
  visitor = id;
  const query = new URLSearchParams(location.search);
  const host = document.referrer ? new URL(document.referrer).hostname : "";
  const external = host && !/(^|\.)shipatoms\.com$/.test(host) ? host : "";
  const touch: Record<string, string> = {
    landing: context().page_path,
    referrer: host,
    timestamp: new Date().toISOString(),
  };
  for (const key of ["source", "medium", "campaign", "content", "term"]) {
    const raw = query.get("utm_" + key) || "";
    touch[key] = /^[\w .+-]{1,80}$/.test(raw) && !/\d{8}/.test(raw) ? raw : "";
  }
  const campaign = ["source", "medium", "campaign", "content", "term"].some(
    (k) => touch[k],
  );
  touch.source ||= external || "(direct)";
  touch.medium ||= external ? "referral" : "(none)";
  for (const key of ["ft", "lt"]) {
    let data = touch;
    const stored = cookie(key);
    if (stored && !(key === "lt" && (campaign || external))) {
      try {
        data = JSON.parse(decodeURIComponent(stored)) || touch;
      } catch {
        /* malformed cookie */
      }
    } else write(key, encodeURIComponent(JSON.stringify(touch)));
    for (const field of ["source", "medium", "campaign", "landing"]) {
      const value = data[field];
      if (typeof value === "string" && /^[\w .+()\/-]{0,100}$/.test(value))
        attribution[key + "_" + field] = value;
    }
  }
}
export function properties() {
  return visitor ? { sa_vid: visitor } : {};
}
const pending: (() => void)[] = [];
let ready = typeof window !== "undefined" && !window.startAnalytics;
export function flush() {
  ready = true;
  pending.splice(0).forEach((send) => send());
}
export function track<N extends EventName>(name: N, fields: Fields<N> = {}) {
  if (!window.gtag || privacyOptOut() || !Object.hasOwn(events, name)) return;
  const allowed = events[name].slice(1) as string[];
  const clean = Object.fromEntries(
    Object.entries(fields).filter(([key]) => allowed.includes(key)),
  );
  const send = () => {
    try {
      window.gtag?.("event", name, {
        ...clean,
        ...context(),
        ...properties(),
        ...([
          "affiliate_click",
          "newsletter_signup",
          "newsletter_confirmed",
          "advertise_inquiry",
          "purchase",
          "generate_lead",
        ].includes(name)
          ? attribution
          : {}),
      });
    } catch {
      /* Analytics must never interrupt actions */
    }
  };
  if (ready) send();
  else pending.push(send);
}
