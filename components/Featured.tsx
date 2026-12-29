"use client";
import { Copy } from "./Copy";
import { useState } from "react";
import { recordEvent, privacyOptOut } from "./Events";
export function Featured({
  slug,
  name,
  url = "https://shipatoms.com" + (slug ? "/projects/" + slug : ""),
}: {
  slug?: string;
  name?: string;
  url?: string;
}) {
  const [theme, setTheme] = useState("light");
  url += "?ref=badge";
  const path = (t: string) =>
    slug ? "/badge/" + slug + ".svg?theme=" + t : "/badges/" + t + ".svg";
  const src = "https://shipatoms.com" + path(theme);
  function track(action: string, variant: string, format: string) {
    if (!privacyOptOut()) recordEvent(action, { variant, format });
  }
  return (
    <details
      open={!slug}
      className={
        slug
          ? "study supplement"
          : "study my-8 border-y border-[var(--line)] py-5"
      }
    >
      <summary className="cursor-pointer">
        Featured on ShipAtoms · Get the badge
      </summary>
      <p>
        Choose a background, then paste the snippet into your README or website
        to link to {name || "this page"}.
      </p>
      <div className="flex flex-wrap gap-4">
        {["light", "dark"].map((t) => (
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
              loading="lazy"
              src={path(t)}
              width={slug ? 320 : 210}
              height={slug ? 64 : 36}
              className="max-w-full h-auto"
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
          '" alt="Featured on ShipAtoms"></a>',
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
