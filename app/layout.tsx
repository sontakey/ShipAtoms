import { SaveNotice } from "@/components/SaveNotice";
import Subscribe, { NewsletterPrompts } from "@/components/Subscribe";
import "./tokens.css";
import "./globals.css";
import "./studio.css";
import "./build.css";
import "./scene-assets.css";
import "./scenes.css";
import "./newsletter.css";
import "./page-kit.css";
import "./library.css";
import "./browse.css";
import "./shell.css";
import "./reading.css";
import "./interactions.css";
import "./card-art.css";
import localFont from "next/font/local";
const plex = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2",
      weight: "500",
    },
    {
      path: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2",
      weight: "600",
    },
  ],
  variable: "--mono",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "Menlo", "Consolas", "monospace"],
  adjustFontFallback: false,
});
import { RouteArrival } from "@/components/RouteArrival";
import Navigation from "@/components/Navigation";
import { Events } from "@/components/Events";
import Footer from "@/components/Footer";
export const metadata = {
  metadataBase: new URL("https://shipatoms.com"),
  twitter: { card: "summary_large_image" },
};
// Queue the page view and early interactions immediately. Load each vendor once
// after load, or sooner if the visitor is already leaving the page.
const analytics = `
if (navigator.doNotTrack !== "1" && !navigator.globalPrivacyControl && ["shipatoms.com","www.shipatoms.com"].includes(location.hostname)) {
window.dataLayer = window.dataLayer || [];
window.gtag = function(){dataLayer.push(arguments)};
// Keep attribution on landing pages without forwarding directory searches or planner inputs.
function analyticsUrl(value) {
  const url = new URL(value, location.origin);
  if (!/^https?:$/.test(url.protocol)) return "";
  const clean = new URL(url.origin + url.pathname);
  if (clean.pathname.startsWith("/tools/pcb-art-studio/s/")) clean.pathname = "/tools/pcb-art-studio/s/shared";
  if (url.origin === location.origin && document.querySelector(".missing-page")) clean.pathname = "/404";
  for (const [key, value] of url.searchParams) {
    if (key === "ref" && ["mcp", "flash-button", "leaderboard"].includes(value))
      clean.searchParams.set(key, value);
    if (/^(utm_[a-z0-9_]+|gclid|dclid|gclsrc|gbraid|wbraid|gad_source|gad_campaignid|srsltid|msclkid|fbclid|ttclid|twclid|li_fat_id|_gl)$/i.test(key))
      if (!value.includes("@") && !/\\d{3}[-. ]?\\d{3}[-. ]?\\d{4}/.test(value)) clean.searchParams.append(key, value);
  }
  return clean.href;
}
window.setAnalyticsLocation = function(){gtag('set', {
  cookie_domain: "auto", cookie_flags: "SameSite=Lax;Secure",
  send_page_view: false,
  ...(location.pathname.startsWith("/tools/pcb-art-studio/s/") ? {page_title:"Shared PCB art"} : {}),
  page_location: analyticsUrl(location.href),
  page_referrer: document.referrer ? analyticsUrl(document.referrer) : ''
});};
// Enhanced measurement reads the raw document URL, so clean each GA4 hit on its way out.
// The tag stays in this document, which keeps scroll, click and engagement tracking.
(function () {
  function clean(params) {
    return params.split('&').map(function (pair) {
      const at = pair.indexOf('=');
      if (at < 0) return pair;
      const key = decodeURIComponent(pair.slice(0, at));
      if (key === 'ep.search_term') return 'ep.search_term=redacted';
      if (key !== 'dl' && key !== 'dr' && key !== 'ep.link_url' && key !== 'ep.form_destination') return pair;
      const value = decodeURIComponent(pair.slice(at + 1).replace(/\\+/g, ' '));
      return value ? key + '=' + encodeURIComponent(analyticsUrl(value)) : pair;
    }).join('&');
  }
  function isHit(value) {
    try {
      const url = new URL(value, location.href);
      return /(^|\\.)(google-analytics\\.com|analytics\\.google\\.com)$/.test(url.hostname) && url.pathname.endsWith('/collect');
    } catch (e) { return false; }
  }
  function cleanUrl(value) {
    const text = String(value), at = text.indexOf('?');
    return at < 0 ? text : text.slice(0, at + 1) + clean(text.slice(at + 1));
  }
  function cleanBody(body) {
    return typeof body === 'string' && body ? body.split('\\r\\n').map(clean).join('\\r\\n') : body;
  }
  const send = window.fetch;
  window.fetch = function (input, init) {
    try {
      if ((typeof input === 'string' || input instanceof URL) && isHit(input)) {
        const url = cleanUrl(input);
        const next = init && init.body ? Object.assign({}, init, {body: cleanBody(init.body)}) : init;
        return send.call(this, url, next);
      }
    } catch (e) {}
    return send.apply(this, arguments);
  };
  if (navigator.sendBeacon) {
    const beacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = function (url, body) {
      try {
        if (isHit(url)) return beacon(cleanUrl(url), cleanBody(body));
      } catch (e) {}
      return beacon(url, body);
    };
  }
})();
(function () {
  let started = false, ready = false, idle = false;
  function load(src, key) {
    const tag = document.createElement('script');
    tag.async = true;
    tag.fetchPriority = 'low';
    tag.src = src;
    if (key) {
      tag.dataset.key = key;
      // Ahrefs retains fragments when it filters query parameters.
      tag.dataset.pageLocation = analyticsUrl(location.href);
    }
    document.head.appendChild(tag);
  }
  function start() {
    idle = true;
    if (started || !ready) return;
    started = true;
    removeEventListener('pagehide', start);
    load('https://www.googletagmanager.com/gtag/js?id=G-TY7HHWE8EP');
    if (document.cookie.includes('sa_vid=')) load('https://analytics.ahrefs.com/analytics.js', 'cO8vWL/pKU+nSSDuT4ozqw');
  }
  window.startAnalytics = function(){ready=true; if(idle) start()};
  addEventListener('pagehide', start, {once: true});
  addEventListener('load', function () {
    if (window.requestIdleCallback) requestIdleCallback(start, {timeout: 1000});
    else setTimeout(start, 0);
  }, {once: true});
})();
}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=b1" />
        <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48 64x64" />
        <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
        <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png" />
        <link rel="icon" type="image/png" sizes="512x512" href="/favicon-512x512.png" />
        <link rel="icon" type="image/svg+xml" sizes="any" href="/icon.svg" />
        <link rel="manifest" href="/site.webmanifest" />
        {/* On narrow screens prioritize body and heading text. On desktop,
            start heavier weights before the larger banner images arrive. */}
        {[400, 500, 600, 700].map((weight) => (
          <link
            key={weight}
            rel="preload"
            href={`/fonts/switzer-${weight}.woff2`}
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
            media={weight >= 600 ? "(min-width: 901px)" : undefined}
          />
        ))}
        <meta name="theme-color" content="#f8faf8" suppressHydrationWarning />
        <meta name="color-scheme" content="light" suppressHydrationWarning />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('shipatoms-theme-v2')==='dark'){document.documentElement.dataset.theme='dark';document.querySelector('meta[name=theme-color]').content='#000000';document.querySelector('meta[name=color-scheme]').content='dark'}}catch{}",
          }}
        />
        <script dangerouslySetInnerHTML={{ __html: analytics }} />
        {/* @ts-expect-error Impact requires a value attribute, which React's meta types omit. */}
        <meta name="impact-site-verification" value="6bb76066-1649-4c2f-9601-cb77a74ce9fd" content="6bb76066-1649-4c2f-9601-cb77a74ce9fd" />
      </head>
      <body className={plex.variable}>
        <Navigation />
        <Events />
        <RouteArrival />
        <main id="main-content" tabIndex={-1}>{children}<div className="wrap nl-tail"><Subscribe source="content" /></div></main>
        <Footer />
        <NewsletterPrompts />
        <SaveNotice />
      </body>
    </html>
  );
}
