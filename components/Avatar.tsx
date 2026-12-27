"use client";
import { useState } from "react";
export function Avatar({ name, url }: { name: string; url: string }) {
  const [failed, fail] = useState("");
  return (
    <span className="portrait" aria-hidden="true">
      {name
        .split(/\s+/)
        .slice(0, 2)
        .map((x) => Array.from(x)[0])
        .join("")
        .toUpperCase()}
      {url && url !== failed && (
        <img
          src={url + "&s=160"}
          width="80"
          height="80"
          referrerPolicy="no-referrer"
          alt=""
          ref={(img) => {
            // A remote image can fail before hydration attaches onError.
            if (img?.complete && !img.naturalWidth) fail(url);
          }}
          onError={() => fail(url)}
        />
      )}
    </span>
  );
}
