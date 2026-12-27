"use client";
import { Copy } from "./Copy";
import { useState } from "react";
import { recordEvent, privacyOptOut } from "./Events";
export function Featured({ url }: { url: string }) {
  const [theme, setTheme] = useState("dark");
  url += "?ref=badge";
  const src = "https://shipatoms.com/badges/" + theme + ".svg";
  function track(action: string, variant: string, format: string) {
    if (!privacyOptOut()) recordEvent(action, { variant, format });
  }
  return (
    <details open className="study my-8 border-y border-[var(--line)] py-5">
      <summary className="cursor-pointer">
        Featured on ShipAtoms · Get the badge
      </summary>
      <p>
        Link to this page from your README or website. The image is static and
        shared across projects.
      </p>
      <div className="flex flex-wrap gap-4">
        {["dark", "light"].map((t) => (
          <button
            type="button"
            className="badge-option"
            key={t}
            aria-pressed={theme === t}
            onClick={() => {
              setTheme(t);
              track("badge_select", t, "svg");
            }}
          >
            <img
              src={"/badges/" + t + ".svg"}
              width="210"
              height="36"
              alt={"Featured on ShipAtoms, " + t + " variant"}
            />
          </button>
        ))}
      </div>
      {Object.entries({
        Markdown: "[![Featured on ShipAtoms](" + src + ")](" + url + ")",
        HTML:
          '<a href="' +
          url +
          '"><img src="' +
          src +
          '" alt="Featured on ShipAtoms" width="210" height="36"></a>',
      }).map(([format, value]) => (
        <div key={theme + format} className="snippet">
          <textarea
            aria-label={format + " snippet"}
            readOnly
            rows={3}
            onFocus={(e) => e.target.select()}
            className="w-full font-mono text-sm p-2 border border-[var(--line)]"
            value={value}
          />
          <Copy
            label={"Copy " + format}
            value={value}
            onCopied={() => track("badge_copy", theme, format)}
          />
        </div>
      ))}
    </details>
  );
}
