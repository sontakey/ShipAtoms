import "./globals.css";
import "./studio.css";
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
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-TY7HHWE8EP"
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-TY7HHWE8EP');",
          }}
        />
        <script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="cO8vWL/pKU+nSSDuT4ozqw"
          async
        />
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
