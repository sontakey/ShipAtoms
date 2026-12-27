"use client";
import { useState } from "react";
import "./hub.css";
import "./growth.css";
export function Copy({
  onCopied,
  label = "Copy",
  value,
  url,
}: {
  onCopied?: () => void;
  label?: string;
  value?: string;
  url?: string;
}) {
  const [status, set] = useState("");
  return (
    <button
      type="button"
      className="copy-action"
      aria-live="polite"
      data-done={status === "Copied"}
      onClick={async () => {
        try {
          let text = value;
          if (url) {
            const res = await fetch(url);
            if (!res.ok) throw Error();
            text = await res.text();
          }
          if (!text) throw Error();
          await navigator.clipboard.writeText(text);
          set("Copied");
          onCopied?.();
        } catch {
          set("Copy failed");
        }
        setTimeout(() => set(""), 2000);
      }}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        aria-hidden
      >
        <path
          d={
            status === "Copied"
              ? "M3 12l6 6L21 5"
              : "M8 8h12v13H8zM4 16H3V3h12v2"
          }
        />
      </svg>
      {status || label}
    </button>
  );
}
export function ContextBar({ slug }: { slug: string }) {
  const url = "/api/context/" + slug;
  return (
    <div className="hub agentbar">
      <div className="controls">
        <a href="/mcp">Agent Context (AGENTS.md)</a>
        <Copy url={url} />
        <a download={slug + "-AGENTS.md"} href={url}>
          Download .md
        </a>
      </div>
    </div>
  );
}
