import "./globals.css";
import "./studio.css";
import "./build.css";
import localFont from "next/font/local";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
const switzer = localFont({
  src: [
    { path: "../public/fonts/switzer-400.woff2", weight: "400" },
    { path: "../public/fonts/switzer-500.woff2", weight: "500" },
    { path: "../public/fonts/switzer-600.woff2", weight: "600" },
    { path: "../public/fonts/switzer-700.woff2", weight: "700" },
  ],
  display: "swap",
  preload: false,
});
import Navigation, { Brand } from "@/components/Navigation";
import { Events } from "@/components/Events";
import Subscribe from "@/components/Subscribe";
export const metadata = {
  metadataBase: new URL("https://shipatoms.com"),
  twitter: { card: "summary_large_image" },
};
// Queue the page view and early interactions immediately. Load each vendor once
// after load, or sooner if the visitor is already leaving the page.
const analytics = `
if (["shipatoms.com","www.shipatoms.com"].includes(location.hostname)) {
window.dataLayer = window.dataLayer || [];
window.gtag = function(){dataLayer.push(arguments)};
gtag('js', new Date());
// Keep attribution on landing pages without forwarding directory searches or planner inputs.
function analyticsUrl(value) {
  const url = new URL(value);
  if (!/^https?:$/.test(url.protocol)) return "";
  const clean = new URL(url.origin + url.pathname);
  for (const [key, value] of url.searchParams) {
    if (/^(utm_[a-z0-9_]+|gclid|dclid|gclsrc|gbraid|wbraid|gad_source|gad_campaignid|srsltid|msclkid|fbclid|ttclid|twclid|li_fat_id|_gl)$/i.test(key))
      clean.searchParams.append(key, value);
  }
  return clean.href;
}
gtag('config', 'G-TY7HHWE8EP', {
  page_location: analyticsUrl(location.href),
  page_referrer: document.referrer ? analyticsUrl(document.referrer) : ''
});
(function () {
  let started = false;
  function load(src, key) {
    const tag = document.createElement('script');
    tag.async = true;
    tag.fetchPriority = 'low';
    tag.src = src;
    if (key) tag.dataset.key = key;
    document.head.appendChild(tag);
  }
  function start() {
    if (started) return;
    started = true;
    removeEventListener('pagehide', start);
    load('https://www.googletagmanager.com/gtag/js?id=G-TY7HHWE8EP');
    load('https://analytics.ahrefs.com/analytics.js', 'cO8vWL/pKU+nSSDuT4ozqw');
  }
  addEventListener('pagehide', start, {once: true});
  addEventListener('load', function () {
    if (window.requestIdleCallback) requestIdleCallback(start, {timeout: 1000});
    else setTimeout(start, 0);
  }, {once: true});
})();
}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('shipatoms-theme')==='light')document.documentElement.dataset.theme='light'}catch{}",
          }}
        />
        <script dangerouslySetInnerHTML={{ __html: analytics }} />
      </head>
      <body className={switzer.className}>
        <Navigation />
        <Events />
        <main>{children}</main>
        <footer className="wrap">
          <Subscribe
            active={process.env.SUBSCRIBE_WEBHOOK_URL?.startsWith("https://")}
          />
          <div className="row">
            <Brand />
            <div className="flex gap-5 flex-wrap">
              <a href="/blog">Blog</a>
              <a href="/esp32-build-planner">ESP32 build planner</a>
              <a href="/authors">Author Map</a>
              <a href="/about">About</a>
              <a href="/directory">Directory</a>
              <a href="/sitemap-html">Site map</a>
              <a href="/llms.txt">LLMs</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
