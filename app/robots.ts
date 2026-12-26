import { base } from "@/lib";
export default function robots() {
  return {
    rules: [
      "*",
      "GPTBot",
      "ChatGPT-User",
      "OAI-SearchBot",
      "ClaudeBot",
      "Claude-SearchBot",
      "PerplexityBot",
      "Google-Extended",
    ].map((userAgent) => ({
      userAgent,
      allow: "/",
      disallow: ["/app/", "/login/", "/signup/", "/member/", "/download/"],
    })),
    sitemap: base + "/sitemap.xml",
  };
}
