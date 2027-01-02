"use client";
import { ActionButton } from "@/components/ShellKit";
import DispatchScene from "./DispatchScene";
import { Arrow } from "./Arrow";
import { useState, useEffect, useRef, useId, lazy, Suspense } from "react";
import { recordEvent } from "./Events";
const Prompt = lazy(() => import("./NewsletterPrompt"));
const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
export function Confirmed() {
  const sent = useRef(false);
  useEffect(() => {
    if (!sent.current && document.cookie.split("; ").includes("sa_sub=1")) {
      sent.current = true;
      recordEvent("newsletter_confirmed", { placement: "confirmation" });
    }
  }, []);
  return null;
}
type Widget = {
  render: (el: HTMLElement, options: object) => string;
  remove: (id: string) => void;
};
export default function Signup({
  memberEmail,
  source,
  sample,
  closing = false,
  tool = false,
  legacy = false,
  mock = false,
}: {
  memberEmail?: string;
  source: string;
  sample?: string;
  closing?: boolean;
  tool?: boolean;
  legacy?: boolean;
  mock?: boolean;
}) {
  function track(name: string) {
    recordEvent("newsletter_" + name, { placement: closing ? "closing" : source });
  }
  const [busy, setBusy] = useState(false),
    [done, setDone] = useState(false),
    [error, setError] = useState(""),
    [started, start] = useState(false),
    [attempt, retry] = useState(0);
  const id = useId(),
    box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      track("form_view");
      observer.disconnect();
    });
    observer.observe(card.current!);
    return () => observer.disconnect();
  }, []);
  const challenge = sitekey && !legacy && !mock;
  useEffect(() => {
    if (!started || !challenge || done) return;
    const api = () => (window as Window & { turnstile?: Widget }).turnstile;
    let widget: string | undefined;
    const failed = () =>
      setError("Security check unavailable. Reload and try again.");
    const render = () => {
      if (box.current && api())
        widget = api()!.render(box.current, {
          sitekey,
          action: "newsletter",
          size: "flexible",
          "error-callback": failed,
        });
    };
    if (api()) render();
    else {
      let script = document.querySelector<HTMLScriptElement>("#sa-turnstile");
      if (!script) {
        script = document.createElement("script");
        script.id = "sa-turnstile";
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        document.head.append(script);
      }
      script.addEventListener("load", render);
      script.addEventListener("error", failed);
      return () => {
        script.removeEventListener("load", render);
        script.removeEventListener("error", failed);
        if (widget) api()?.remove(widget);
      };
    }
    return () => {
      if (widget) api()?.remove(widget);
    };
  }, [started, attempt, done, challenge]);
  const hero = source === "hero";
  const prompt = ["timer", "scroll", "mobile", "exit"].includes(source);
  const Heading = hero ? "h1" : prompt ? "h2" : "h3";
  const [subscriber, setSubscriber] = useState(false);
  const result = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    setSubscriber(!memberEmail && document.cookie.split("; ").includes("sa_sub=1"));
  }, []);
  useEffect(() => {
    if (done) result.current?.focus({ preventScroll: true });
  }, [done]);
  const complete = subscriber || done;
  const title = hero ? (
    <>
      Field <em>Notes</em>
    </>
  ) : closing ? (
    "Build along next Monday."
  ) : prompt ? (
    "Your next weekend build."
  ) : (
    "What will you build next?"
  );
  const art =
    complete || hero || prompt
      ? "post"
      : closing
        ? "projects"
        : tool
          ? "robots"
          : source === "article"
            ? "blog"
            : "bench";
  return (
    <aside
      ref={card}
      className="subscribe dispatch"
      data-source={source}
      data-closing={closing || undefined}
    >
      <div className="dispatch-grid">
        <div className="dispatch-body">
          <small>
            {hero ? "ShipAtoms weekly" : "Field Notes"} <span>/</span> Mondays
          </small>
          <Heading ref={result} tabIndex={complete ? -1 : undefined}>
            {subscriber
              ? "Already subscribed"
              : done
                ? legacy
                  ? "Request received"
                  : "Check your inbox"
                : title}
          </Heading>
          <p role="status">
            {subscriber
              ? "You’ve already confirmed Field Notes on this device. Catch up on the latest projects in the archive."
              : done
                ? legacy
                  ? "Thanks for signing up."
                  : "Open the link in your email within 48 hours to confirm. Already subscribed? You’re all set."
                : hero
                  ? "Every Monday, get a shortlist of hardware builds, the parts and source files you need, and a bench test to try."
                  : closing
                    ? "Get the next issue of Field Notes, a weekly email about the best vibe-manufacturing projects."
                    : "Every Monday, get hardware projects, parts lists and source files in one email, plus a test to try at your bench."}
          </p>
          {hero && !complete && (
            <p className="notes-bonus">
              Confirm your email to get the CSV project index, Markdown tool guide and Build-Guide Pack.
            </p>
          )}
          {complete ? (
            <div className="dispatch-actions">
              <a href="/newsletter/archive">
                Read past issues <Arrow />
              </a>
              <button
                type="button"
                onClick={() => {
                  setSubscriber(false);
                  setDone(false);
                  requestAnimationFrame(() =>
                    card.current
                      ?.querySelector<HTMLInputElement>("input[type=email]")
                      ?.focus(),
                  );
                }}
              >
                Use another email
              </button>
            </div>
          ) : (
            <div className="dispatch-fields">
              <label htmlFor={id + "-email"}>Email address</label>
              <form
                method="post"
                action={memberEmail ? "/api/account" : legacy ? "/api/subscribe" : "/api/newsletter"}
                aria-busy={busy}
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (busy) return;
                  const fields = new FormData(e.currentTarget);
                  if (challenge && !fields.get("cf-turnstile-response")) {
                    setError("Complete the security check first.");
                    return;
                  }
                  setBusy(true);
                  setError("");
                  track("submit");
                  try {
                    const response = await fetch(
                      memberEmail ? "/api/account" : legacy ? "/api/subscribe" : "/api/newsletter",
                      {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          ref: new URLSearchParams(location.search).get("ref"),
                          email: fields.get("email"),
                          kind: memberEmail ? "newsletter" : undefined,
                          website: fields.get("website"),
                          consent: true,
                          source,
                          token: mock
                            ? "mock-pass"
                            : fields.get("cf-turnstile-response"),
                        }),
                        signal: AbortSignal.timeout(25000),
                      },
                    );
                    if (!response.ok) {
                      setError(
                        (await response.json()).message ||
                          "Please try again in a few minutes.",
                      );
                      track("error");
                      retry((n) => n + 1);
                      return;
                    }
                    setDone(true);
                    track("signup");
                    try {
                      sessionStorage.setItem("sa-shown", "1");
                      localStorage.setItem(
                        "sa-dismiss",
                        String(Date.now() + 30 * 86400000),
                      );
                    } catch {}
                  } catch {
                    setError("Could not reach ShipAtoms. Try again later.");
                    track("error");
                    retry((n) => n + 1);
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  style={{ display: "none" }}
                />
                <input
                  type="email"
                  name="email"
                  required
                  maxLength={254}
                  id={id + "-email"}
                  defaultValue={memberEmail}
                  readOnly={busy || !!memberEmail}
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-describedby={id}
                  onFocus={() => {
                    if (!started) {
                      start(true);
                      track("form_start");
                    }
                  }}
                />
                <ActionButton type="submit" primary disabled={busy}>
                  {busy ? (
                    "Sending..."
                  ) : (
                    <>
                      Subscribe free <Arrow />
                    </>
                  )}
                </ActionButton>
                {challenge && <div ref={box} style={{ width: "100%" }} />}
              </form>
              {error && <p role="alert">{error}</p>}
              <p id={id}>
                Weekly Field Notes only. {legacy ? "" : "Confirm by email. "}
                Unsubscribe anytime.
              </p>
              {sample && !closing && ["article", "content", "footer"].includes(source) && (
                <a className="dispatch-sample" href={sample}>Read a sample issue</a>
              )}
              {hero && (
                <a className="dispatch-sample" href="#latest">
                  Read a sample issue <Arrow />
                </a>
              )}
            </div>
          )}
        </div>
        <DispatchScene art={art} delivered={complete} />
      </div>
    </aside>
  );
}
export function Prompts({ mock }: { mock: boolean }) {
  const [source, show] = useState("");
  useEffect(() => {
    try {
      if (
        /bot|crawl|spider|lighthouse|pagespeed|slurp/i.test(
          navigator.userAgent,
        ) ||
        location.pathname === "/advertise" ||
        location.pathname.startsWith("/newsletter") ||
        document.cookie.includes("sa_sub=1") ||
        sessionStorage.getItem("sa-shown") ||
        Number(localStorage.getItem("sa-dismiss")) > Date.now()
      )
        return;
      const mobile = matchMedia("(max-width: 760px)").matches;
      let engaged = false;
      function trigger(s: string) {
        if (
          document.hidden ||
          !engaged ||
          Number(localStorage.getItem("sa-dismiss")) > Date.now() ||
          document.activeElement?.closest("form, [contenteditable=true]") ||
          location.pathname === "/advertise" ||
          location.pathname.startsWith("/newsletter") ||
          document.cookie.includes("sa_sub=1") ||
          sessionStorage.getItem("sa-shown") ||
          document.activeElement?.matches("input,textarea,select") ||
          document.querySelector("dialog[open]") ||
          Array.from(document.querySelectorAll(".subscribe")).some((el) => {
            const rect = el.getBoundingClientRect();
            return rect.height && rect.top < innerHeight && rect.bottom > 0;
          })
        )
          return;
        sessionStorage.setItem("sa-shown", "1");
        recordEvent("newsletter_prompt_view", { placement: s });
        show(s);
      }
      function scroll() {
        if (scrollY > 160) engaged = true;
        if (
          seconds >= 10 &&
          scrollY > 0.55 * (document.documentElement.scrollHeight - innerHeight)
        )
          trigger(mobile ? "mobile" : "scroll");
      }
      function exit(e: MouseEvent) {
        if (
          seconds >= 10 &&
          engaged &&
          !mobile &&
          e.clientY <= 0 &&
          !e.relatedTarget
        )
          trigger("exit");
      }
      let seconds = 0;
      const timer = setInterval(() => {
        if (
          !document.hidden &&
          document.hasFocus() &&
          engaged &&
          ++seconds >= 35
        ) {
          trigger(mobile ? "mobile" : "timer");
          clearInterval(timer);
        }
      }, 1000);
      window.addEventListener("scroll", scroll);
      document.addEventListener("mouseout", exit);
      return () => {
        clearInterval(timer);
        window.removeEventListener("scroll", scroll);
        document.removeEventListener("mouseout", exit);
      };
    } catch {}
  }, []);
  return source ? (
    <Suspense fallback={null}>
      <Prompt source={source} mock={mock} close={() => show("")} />
    </Suspense>
  ) : null;
}
