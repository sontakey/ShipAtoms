"use client";
import {track} from "@/lib/analytics";
import { Download } from "@/components/Download";
import { useEffect, useRef, useState } from "react";
import "./hub.css";
import "./growth.css";
export function Copy({
  onCopied,
  onCopyFailed,
  label = "Copy",
  value,
  url,
}: {
  onCopyFailed?: () => void;
  onCopied?: () => void;
  label?: string;
  value?: string;
  url?: string;
}) {
  const [status, set] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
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
          if(url || !/^https?:\/\//.test(text)) track("copy_code");
          set("Copied");
          onCopied?.();
        } catch {
          set(onCopyFailed ? "Copy manually" : "Copy failed");
          onCopyFailed?.();
        }
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => set(""), 2000);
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
      <CopyLabel label={label} status={status} />
    </button>
  );
}
// Reserve the larger label so adjacent actions stay put during feedback.
export function CopyLabel({ label, status }: { label: string; status: string }) {
  return (
    <span className="copy-label" data-label={label}>
      <span>{status || label}</span>
    </span>
  );
}
export function ContextBar({ slug }: { slug: string }) {
  const url = "/api/context/" + slug;
  return (
    <div className="hub agentbar">
      <div className="controls">
        <a href="/mcp">Agent Context (AGENTS.md)</a>
        <Copy url={url} />
        <Download filename={slug + "-AGENTS.md"} url={url}>
          Download .md
        </Download>
      </div>
    </div>
  );
}
