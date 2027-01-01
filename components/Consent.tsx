"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  context,
  cookie,
  write,
  identify,
  properties,
  flush,
  track,
  privacyOptOut,
} from "@/lib/analytics";
const id = "G-TY7HHWE8EP";
function apply(grant: boolean, initial = false) {
  const value = grant ? "granted" : "denied";
  window.gtag?.("consent", initial ? "default" : "update", {
    analytics_storage: value,
    ad_storage: value,
    ad_user_data: value,
    ad_personalization: value,
  });
  window.setAnalyticsLocation?.();
  identify(grant);
  if (!grant) {
    for (const name of ["_ga", "_ga_TY7HHWE8EP"]) {
      for (const scope of ["", "; Domain=shipatoms.com"])
        document.cookie =
          name + "=; Max-Age=0; Path=/; Secure; SameSite=Lax" + scope;
    }
  }
  window.gtag?.("set", "user_properties", {
    sa_vid: properties().sa_vid ?? null,
  });
  // The live tag can emit enhanced measurements on js, before config.
  window.gtag?.("set", { ...context(), sa_vid: properties().sa_vid ?? null });
  if (initial) window.gtag?.("js", new Date());
  window.gtag?.("config", id, {
    ...context(),
    sa_vid: properties().sa_vid ?? null,
    cookie_domain: "auto",
    cookie_flags: "SameSite=Lax;Secure",
    send_page_view: false,
    ...(!initial ? { update: true } : {}),
  });
  if (initial) {
    flush();
    view();
    window.startAnalytics?.();
  }
}
function view() {
  track("page_view");
  const slug = location.pathname.match(/^\/projects\/([^/]+)$/)?.[1];
  if (slug && context().page_type !== "404")
    track("view_item", { items: [{ item_id: slug }] });
}
async function region() {
  const saved = cookie("region");
  if (saved === "0" || saved === "1") return saved === "1";
  try {
    const response = await fetch("/api/consent-region", {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok) {
      const { consentRequired } = await response.json();
      if (typeof consentRequired === "boolean") {
        write("region", consentRequired ? "1" : "0", 86400);
        return consentRequired;
      }
    }
  } catch {
    /* Fail closed */
  }
  return true;
}
export function Consent() {
  const path = usePathname();
  const initialized = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const internal = new URLSearchParams(location.search).get("internal");
    if (internal === "1") write("internal", "1");
    else if (internal === "0") write("internal", "", 0);
    if (!window.startAnalytics || privacyOptOut()) return;
    if (initialized.current) {
      window.setAnalyticsLocation?.();
      window.gtag?.("set", context());
      view();
      return;
    }
    let active = true;
    const choice = cookie("consent");
    if (choice === "yes" || choice === "no") {
      initialized.current = true;
      apply(choice === "yes", true);
    } else
      void region().then((required) => {
        if (!active || initialized.current) return;
        initialized.current = true;
        apply(!required, true);
        if (required) dialog.current?.show();
      });
    return () => {
      active = false;
    };
  }, [path]);
  function choose(yes: boolean) {
    write("consent", yes ? "yes" : "no");
    if (window.startAnalytics && !privacyOptOut()) {
      apply(yes, !initialized.current);
      initialized.current = true;
    }
    dialog.current?.close();
    if (window.startAnalytics && !yes) location.reload();
  }
  return (
    <>
      <button type="button" onClick={() => dialog.current?.show()}>
        Cookie settings
      </button>
      <dialog
        ref={dialog}
        className="cookie-choice"
        aria-labelledby="cookie-title"
      >
        <strong id="cookie-title">Cookie settings</strong>
        <p>
          Allow analytics and advertising cookies to measure visits and
          referrals? Browser privacy signals always take priority.{" "}
          <a href="/privacy#cookies">Details</a>
        </p>
        <button type="button" autoFocus onClick={() => choose(true)}>
          Accept
        </button>
        <button type="button" onClick={() => choose(false)}>
          Decline
        </button>
      </dialog>
    </>
  );
}
