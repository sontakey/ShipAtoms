"use client";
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
  legacy = false,
  mock = false,
}: {
  source: string;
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
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        track("form_view");
        observer.disconnect();
      }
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
  return (
    <aside ref={card} className="subscribe" data-source={source}>
      <img
        alt=""
        className="nl-art"
        loading={source === "hero" ? "eager" : "lazy"}
        src={
          "/images/newsletter/newsletter-bg-" +
          (source === "hero"
            ? "hero"
            : ["content", "article", "footer"].includes(source)
              ? "banner"
              : "modal") +
          ".webp"
        }
      />
      <div>
        <small>SHIPATOMS / FIELD NOTES</small>
        <h3>
          {done
            ? legacy
              ? "Request received"
              : "Check your inbox"
            : "From sketch to workbench"}
        </h3>
        <p role="status">
          {done
            ? legacy
              ? "Thanks for signing up."
              : "Follow the link within 48 hours to get the project index. Already subscribed? You're all set."
            : "A weekly email on AI-assisted hardware, from routing a PCB to printing a case that fits."}
        </p>
      </div>
      {!done && (
        <div className="nl-fields">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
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
                  setError((await response.json()).message);
                  track("error");
                  retry((n) => n + 1);
                  return;
                }
                setDone(true);
                track("signup");
                try {
                  sessionStorage.setItem("sa-shown", "1");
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
              aria-label="Email address"
              autoComplete="email"
              placeholder="Email address"
              aria-describedby={id}
              onFocus={() => {
                if (!started) {
                  start(true);
                  track("form_start");
                }
              }}
            />
            <button type="submit" className="btn primary" disabled={busy}>
              {busy ? "Sending..." : "Subscribe"}
            </button>
            {challenge && <div ref={box} style={{ width: "100%" }} />}
          </form>
          <p id={id}>
            By subscribing, you agree to receive ShipAtoms Field Notes.
            Unsubscribe anytime.
          </p>
          {error && <p role="alert">{error}</p>}
        </div>
      )}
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
          location.pathname.startsWith("/newsletter") ||
          document.cookie.includes("sa_sub=1") ||
          sessionStorage.getItem("sa-shown") ||
          document.activeElement?.matches("input,textarea,select") ||
          document.querySelector("dialog[open]")
        )
          return;
        sessionStorage.setItem("sa-shown", "1");
        track("prompt_view");
        show(s);
      }
      function scroll() {
        if (scrollY > 0) engaged = true;
        if (
          scrollY >
          0.55 * (document.documentElement.scrollHeight - innerHeight)
        )
          trigger(mobile ? "mobile" : "scroll");
      }
      function exit(e: MouseEvent) {
        if (engaged && !mobile && e.clientY <= 0 && !e.relatedTarget)
          trigger("exit");
      }
      let seconds = 0;
      const timer = setInterval(() => {
        if (!document.hidden && document.hasFocus() && ++seconds >= 25) {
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
