"use client";

import { useEffect, useState } from "react";

const drop = Date.parse("2027-02-06T00:00:00-06:00");
export function dropLabel(now: number) {
  const remaining = Math.ceil((drop - now) / 60000);
  if (remaining <= 0) return "";
  const days = Math.floor(remaining / 1440);
  const hours = Math.floor((remaining % 1440) / 60);
  return (days ? days + "d " : "") + hours + "h " + (remaining % 60) + "m";
}

export function PcbDropCountdown() {
  // Static pages keep a useful date before hydration. Tick on the minute
  // boundary and refresh on foreground, including after the release.
  const [label, setLabel] = useState("");
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function refresh() {
      clearTimeout(timer);
      if (document.hidden) return;
      const now = Date.now();
      setLabel(dropLabel(now));
      if (now < drop) timer = setTimeout(refresh, 60000 - (now % 60000));
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return (
    <time dateTime="2027-02-06T00:00:00-06:00">
      <span>Lunar New Year · Feb 6, 2027</span>
      {label && <strong>{label} left</strong>}
    </time>
  );
}
