"use client";
import type { ReactNode } from "react";

// Keep alternate files out of the HTML link graph. Use the browser's native
// download handling (including Content-Disposition) on explicit activation.
export function Download({ url, filename, children, event }: {
  url: string;
  filename?: string;
  children: ReactNode;
  event?: string;
}) {
  return (
    <button type="button" className="file-download" data-blog-event={event}
      onClick={() => {
        const link = document.createElement("a");
        link.href = url;
        link.download = filename ?? "";
        link.click();
      }}>
      {children}
    </button>
  );
}
