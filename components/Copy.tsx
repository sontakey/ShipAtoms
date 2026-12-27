"use client";
import { useState } from "react";
import "./hub.css";
export function Copy({
  label = "Copy",
  value,
  url,
}: {
  label?: string;
  value?: string;
  url?: string;
}) {
  const [status, set] = useState("");
  return (
    <button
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
        } catch {
          set("Copy failed");
        }
        setTimeout(() => set(""), 2000);
      }}
    >
      {status || label}
    </button>
  );
}
export function ContextBar({ slug }: { slug: string }) {
  const url = "/api/context/" + slug;
  return (
    <div className="wrap hub agentbar">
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
