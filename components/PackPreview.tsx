"use client";
import { CodeBlock } from "./CodeBlock";
import { useState } from "react";
export function PackPreview({ url }: { url: string }) {
  const [body, set] = useState("");
  const [error, fail] = useState(false);
  return (
    <details
      onToggle={async (e) => {
        if (!e.currentTarget.open || body) return;
        fail(false);
        try {
          const r = await fetch(url);
          if (!r.ok) throw Error();
          set(await r.text());
        } catch {
          fail(true);
        }
      }}
    >
      <summary>Preview full prompt</summary>
      {error ? (
        <a href={url}>Open Markdown directly</a>
      ) : body ? (
        <CodeBlock label="Markdown" text={body} />
      ) : (
        <p>Loading prompt…</p>
      )}
    </details>
  );
}
