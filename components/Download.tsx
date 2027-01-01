"use client";
import { track } from "@/lib/analytics";
import type { ReactNode } from "react";

// Keep alternate files out of the HTML link graph. Use the browser's native
// download handling (including Content-Disposition) on explicit activation.
export function Download({
  url,
  filename,
  children,
  event,
}: {
  url: string;
  filename?: string;
  children: ReactNode;
  event?: string;
}) {
  return (
    <button
      type="button"
      className="file-download"
      data-blog-event={event}
      onClick={() => {
        const link = document.createElement("a");
        link.href = url;
        link.download = filename ?? "";
        const file = new URL(url, location.href).pathname.split("/").pop();
        track("file_download", { file_name: file });
        if (event === "catalog_download" || event === "checklist_download")
          track(event, { file });
        link.click();
      }}
    >
      {children}
    </button>
  );
}
