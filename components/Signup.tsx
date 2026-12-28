"use client";
import { ActionButton } from "@/components/ShellKit";
import { Arrow } from "./Arrow";
import { useState, useEffect, useRef, useId, lazy, Suspense } from "react";
import { eventHit } from "./Instruments";
const Prompt = lazy(() => import("./NewsletterPrompt"));
const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
export function Confirmed() {
  useEffect(() => {
    if (document.cookie.includes("sa_sub=1")) track("confirmed");
  }, []);
  return null;
}
function track(name: string) {
  eventHit("newsletter_" + name);
}
type Widget = {
  render: (el: HTMLElement, options: object) => string;
  remove: (id: string) => void;
};
export default function Signup({
  source,
  closing = false,
  tool = false,
  legacy = false,
  mock = false,
}: {
  source: string;
  closing?: boolean;
  tool?: boolean;
  legacy?: boolean;
  mock?: boolean;
}) {
  const [busy, setBusy] = useState(false),
    [done, setDone] = useState(false),
    [error, setError] = useState(""),
    [started, start] = useState(false),
    [attempt, retry] = useState(0);
  const id = useId(),
    box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = card.current!;
    let visible = false;
    const sync = () =>
      el.toggleAttribute("data-playing", visible && !document.hidden);
    document.addEventListener("visibilitychange", sync);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
      if (visible && !el.hasAttribute("data-seen")) {
        el.setAttribute("data-seen", "");
        track("form_view");
      }
    });
    observer.observe(card.current!);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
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
    setSubscriber(document.cookie.split("; ").includes("sa_sub=1"));
  }, []);
  useEffect(() => {
    if (done) result.current?.focus({ preventScroll: true });
  }, [done]);
  const complete = subscriber || done;
  const title = hero
    ? "Your next weekend build."
    : closing
      ? "Ready for Monday’s picks?"
      : prompt
        ? "A build for next weekend?"
        : "Find your next build.";
  const art =
    hero || prompt || complete
      ? "mailbox"
      : closing
        ? "feature-projects"
        : tool
          ? "feature-robots"
          : source === "article"
            ? "feature-blog"
            : "arm";
  return (
    <aside ref={card} className="subscribe dispatch" data-source={source}>
      <div className="dispatch-grid">
        <div className="dispatch-body">
          <small>Field Notes · Every Monday</small>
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
                : "Get the week’s top vibe-manufacturing projects in one email, with parts lists, source files and a test to try at your bench."}
          </p>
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
                action={legacy ? "/api/subscribe" : "/api/newsletter"}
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
                      legacy ? "/api/subscribe" : "/api/newsletter",
                      {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          email: fields.get("email"),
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
                  readOnly={busy}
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
              {hero && (
                <a className="dispatch-sample" href="#latest">
                  Preview the latest issue <Arrow />
                </a>
              )}
            </div>
          )}
        </div>
        <div className="dispatch-scene" aria-hidden="true">
          <img
            src={`/images/newsletter/${art}.webp`}
            width={art === "mailbox" ? 967 : 818}
            height="818"
            alt=""
            loading={hero || prompt ? "eager" : "lazy"}
          />
          <svg viewBox="0 0 300 300" fill="none">
            <g transform="rotate(-38 150 150) translate(0 90) scale(1 .4)">
              <circle
                cx="150"
                cy="150"
                r="138"
                stroke="#fff"
                strokeWidth="2"
                opacity=".63"
              />
              <g className="dispatch-satellite">
                <circle cx="288" cy="150" r="8" fill="white" opacity=".7" />
                <circle cx="288" cy="150" r="5" fill="#fb914f" />
              </g>
            </g>
            {["translate(37 72)", "translate(253 226)"].map((transform, i) => (
              <g key={transform} transform={transform}>
                <g className="dispatch-cube" fill={i ? "#75b997" : "#ffbc87"}>
                  <path d="M0 0l9-5 9 5v10l-9 5-9-5z" />
                  <path d="M0 0l9-5 9 5-9 5z" fill="white" opacity=".42" />
                  <path d="M9 5l9-5v10l-9 5z" fill="#173927" opacity=".24" />
                </g>
              </g>
            ))}
          </svg>
        </div>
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
        location.pathname === "/sponsors" ||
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
          location.pathname === "/sponsors" ||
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
        track("prompt_view");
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
