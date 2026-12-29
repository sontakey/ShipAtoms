"use client";
import { preload } from "react-dom";
import { useEffect, useState } from "react";

// Keep the server-rendered sample usable on slow or failed connections.
export function useIndex<T>(key: string) {
  if (key)
    preload("/api/browse/" + key, { as: "fetch", crossOrigin: "anonymous" });
  const [data, set] = useState<T>();
  const [failed, fail] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    fetch("/api/browse/" + key, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw Error(response.statusText);
        return response.json();
      })
      .then(set)
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, [key, attempt]);
  function status(active: boolean) {
    if (!key || data) return null;
    if (failed)
      return (
        <p role="status">
          Only the preview is available.{" "}
          <button
            onClick={() => {
              fail(false);
              retry(attempt + 1);
            }}
          >
            Retry loading
          </button>
        </p>
      );
    return active ? (
      <small role="status">Loading the complete index...</small>
    ) : null;
  }
  return { data, status };
}
