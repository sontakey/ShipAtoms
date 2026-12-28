"use client";
import { CopyLabel } from "./Copy";
import { useEffect, useRef, useState } from "react";
import "./growth.css";
export default function ShareBar({
  title,
  spec,
  url,
}: {
  title: string;
  spec?: string;
  url?: string;
}) {
  const [link, set] = useState(""),
    [status, notify] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => set(url || location.origin + location.pathname), [url]);
  const href = url || link,
    u = encodeURIComponent(href),
    t = encodeURIComponent(title);
  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      notify(label);
    } catch {
      notify(label + " failed");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => notify(""), 2200);
  }
  function icon(path: string, done = false) {
    return (
      <svg
        key={String(done)}
        className={done ? "confirmed" : ""}
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden
      >
        <path d={done ? "M3 12l6 6L21 5" : path} />
      </svg>
    );
  }
  return (
    <div className="shareTools" aria-live="polite">
      {(
        [
          [
            "Link",
            href,
            "M10 14l4-4M8 9l-3 3a5 5 0 007 7l3-3M16 15l3-3a5 5 0 00-7-7l-3 3",
          ],
          [
            "Markdown",
            spec || "[" + title + "](" + href + ")",
            "M7 3h10l4 4v14H7zM10 12h8m-8 4h6",
          ],
        ] as const
      ).map(([key, value, path]) => (
        <button key={key} disabled={!href} onClick={() => copy(key, value)}>
          {icon(path, status === key)}
          <CopyLabel
            status={
              status === key
                ? "Copied"
                : status === key + " failed"
                  ? "Copy failed"
                  : ""
            }
            label={
              key === "Link"
                ? spec
                  ? "Copy blueprint link"
                  : "Copy link"
                : spec
                  ? "Copy Markdown spec"
                  : "Copy Markdown citation"
            }
          />
        </button>
      ))}
      {href &&
        [
          [
            "X",
            "https://twitter.com/intent/tweet?text=" + t + "&url=" + u,
            "M3 3h5l13 18h-5zM21 3l-7 8m-4 3l-7 7",
          ],
          [
            "LinkedIn",
            "https://www.linkedin.com/sharing/share-offsite/?url=" + u,
            "M4 9v12M4 3v3M10 21V9m0 6a5 5 0 0110 0v6",
          ],
          ...(spec
            ? [
                [
                  "Hacker News",
                  "https://news.ycombinator.com/submitlink?u=" + u + "&t=" + t,
                  "M4 3l8 10 8-10M12 13v8",
                ],
              ]
            : []),
        ].map(([name, dest, path]) => (
          <a
            key={name}
            aria-label={name === "X" ? "Share on X" : undefined}
            target="_blank"
            rel="noopener noreferrer"
            href={dest}
          >
            {icon(path)}
            {name !== "X" && name}
          </a>
        ))}
    </div>
  );
}
