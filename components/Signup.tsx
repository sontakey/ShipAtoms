"use client";
import NewsletterArt from "./NewsletterArt";
import { Scene } from "./Scene";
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
  sharedScene = false,
  tool = false,
  legacy = false,
  mock = false,
}: {
  source: string;
  closing?: boolean;
  sharedScene?: boolean;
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
  const footer = source === "footer";
  const scene = hero
    ? "hero"
    : prompt
      ? "modal"
      : closing
        ? "closing"
        : footer
          ? "inline"
          : source === "article"
            ? "feature-blog"
            : "feature-hero";
  const headline = hero
    ? "The week’s best vibe-manufacturing projects."
    : prompt
      ? "What will you build next?"
      : closing
        ? "Start Monday with a new build."
        : footer
          ? "A better way to find your next project."
          : source === "article"
            ? "From reading to building."
            : "See what makers are shipping.";
  const description = hero
    ? "Find a build worth trying, see which parts you’ll need and go straight to the source files."
    : prompt
      ? "Get the week’s top vibe-manufacturing projects in one short email."
      : closing
        ? "Join Field Notes for the week’s best builds, from the first line of firmware to the final enclosure."
        : footer
          ? "Every Monday, we pick the best vibe-manufacturing projects and show you how to build them."
          : source === "article"
            ? "Get a weekly project shortlist with the boards, files and bench tests behind each build."
            : "Discover the week’s standout hardware projects and the design files you can use in your own build.";
  return (
    <aside
      ref={card}
      className="subscribe"
      data-source={source}
      data-scene={scene}
    >
      {sharedScene ? (
        <div className="nl-picture nl-shared">
          <Scene variant="backdrop" art="newsletter" />
        </div>
      ) : hero ? (
        <div className="nl-picture" />
      ) : (
        <div className="nl-picture">
          {!closing && (
            <NewsletterArt
              art={
                prompt
                  ? "modal"
                  : footer
                    ? "inline"
                    : tool
                      ? "robots"
                      : source === "article"
                        ? "blog"
                        : "hero"
              }
              eager={prompt}
            />
          )}
          <img
            alt=""
            className="nl-art"
            width={prompt ? 3 : 16}
            height={prompt ? 4 : 9}
            loading={prompt ? "eager" : "lazy"}
            src={`/images/newsletter/${scene}.webp`}
            srcSet={
              scene.startsWith("feature")
                ? undefined
                : `/images/newsletter/${scene}-sm.webp 960w, /images/newsletter/${scene}.webp ${prompt ? 1080 : 2000}w`
            }
            sizes={prompt ? "480px" : "(max-width:760px) 760px, 1200px"}
          />
        </div>
      )}
      <div className="nl-copy">
        <small>{prompt ? "Field Notes" : "ShipAtoms / Field Notes"}</small>
        <Heading>
          {done ? (legacy ? "Request received" : "Check your inbox") : headline}
        </Heading>
        <p role="status">
          {done
            ? legacy
              ? "Thanks for signing up."
              : "Follow the link within 48 hours to get the project index. Already subscribed? You're all set."
            : description}
        </p>
        {!done && prompt && (
          <ul className="nl-list">
            <li>Parts lists and links to source files</li>
            <li>One practical test to try at your bench</li>
            <li>CSV project index and Markdown tool guide</li>
          </ul>
        )}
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
              placeholder="Your email"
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
          <p id={id}>
            Subscribe to weekly ShipAtoms Field Notes by email, Mondays around 9
            AM CT. Unsubscribe anytime.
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
        location.pathname === "/sponsors" || location.pathname.startsWith("/newsletter") ||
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
          location.pathname === "/sponsors" || location.pathname.startsWith("/newsletter") ||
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
