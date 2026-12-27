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
  const hero = source === "hero";
  const prompt = ["timer", "scroll", "mobile", "exit"].includes(source);
  const Heading = hero ? "h1" : prompt ? "h2" : "h3";
  return (
    <aside ref={card} className="subscribe" data-source={source}>
      <div className="nl-picture">
        <img
          alt=""
          className="nl-art"
          width="500"
          height="460"
          loading={hero || prompt ? "eager" : "lazy"}
          src="/images/newsletter/letter.webp"
          srcSet="/images/newsletter/letter-small.webp 320w, /images/newsletter/letter.webp 500w"
          sizes={
            hero
              ? "(max-width: 760px) 260px, 500px"
              : prompt
                ? "320px"
                : "190px"
          }
        />
      </div>
      <div className="nl-copy">
        <small>{hero ? "ShipAtoms weekly" : "ShipAtoms / Field Notes"}</small>
        <Heading>
          {done
            ? legacy
              ? "Request received"
              : "Check your inbox"
            : hero
              ? "Field Notes"
              : prompt
                ? "What will you build next?"
                : "Find your next build"}
        </Heading>
        <p role="status">
          {done
            ? legacy
              ? "Thanks for signing up."
              : "Follow the link within 48 hours to get the project index. Already subscribed? You're all set."
            : "Get the week’s top vibe-manufacturing projects, the parts they use and a test to try at your bench."}
        </p>
        {!done && <div className="nl-time">Mondays around 9 AM CT</div>}
      </div>
      {!done && (
        <div className="nl-fields">
          {prompt && (
            <p className="nl-bonus">
              Confirm your email to get the project index (CSV) and tool guide
              (Markdown).
            </p>
          )}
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
              placeholder={prompt ? "Your email" : "you@example.com"}
              aria-describedby={id}
              onFocus={() => {
                if (!started) {
                  start(true);
                  track("form_start");
                }
              }}
            />
            <button type="submit" className="btn primary" disabled={busy}>
              {busy ? "Sending..." : "Subscribe free"}
            </button>
            {challenge && <div ref={box} style={{ width: "100%" }} />}
          </form>
          <p id={id}>Weekly Field Notes. Unsubscribe anytime.</p>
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
