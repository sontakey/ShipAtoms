"use client";
import { useState } from "react";
import { recordEvent } from "./Events";
export function Featured({ url }: { url: string }) {
  const [theme, setTheme] = useState("dark"),
    [message, setMessage] = useState("");
  const src = "https://shipatoms.com/badges/" + theme + ".svg";
  function track(action: string, variant: string, format: string) {
    if (
      navigator.doNotTrack !== "1" &&
      !(navigator as Navigator & { globalPrivacyControl?: boolean })
        .globalPrivacyControl
    )
      recordEvent(action, { variant, format });
  }
  return (
    <details className="study my-8 border-y border-[var(--line)] py-5">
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
            className="p-2 aria-pressed:outline"
            key={t}
            aria-pressed={theme === t}
            onClick={() => {
              setTheme(t);
              setMessage("");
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
        <div key={format} className="mt-4">
          <textarea
            aria-label={format + " snippet"}
            readOnly
            rows={3}
            onFocus={(e) => e.target.select()}
            className="w-full font-mono text-sm p-2 border border-[var(--line)]"
            value={value}
          />
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(value);
                setMessage(format + " copied");
                track("badge_copy", theme, format);
              } catch {
                setMessage("Select the snippet above and copy it manually.");
              }
            }}
          >
            Copy {format}
          </button>
        </div>
      ))}
      <div role="status">{message}</div>
    </details>
  );
}
