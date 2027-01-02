"use client";
import { useState, useEffect } from "react";
const enabled = process.env.NEXT_PUBLIC_SA_MEMBERS === "true";
export function MemberLink() {
  const [signed, set] = useState(false);
  useEffect(() => {
    if (enabled)
      set(
        document.cookie.split("; ").includes("sa_member=1") ||
          process.env.NEXT_PUBLIC_SA_MEMBERS_DEMO === "true",
      );
  }, []);
  return enabled ? (
    <a className="memberLink" href={signed ? "/account" : "/sign-in"}>
      {signed ? "Account" : "Sign in"}
    </a>
  ) : null;
}
export async function update(kind: string, value: string) {
  const res = await fetch("/api/account", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, value }),
  });
  if (res.status === 401) {
    if (kind === "design" || kind === "project")
      sessionStorage.setItem(
        "sa_pending",
        JSON.stringify({ kind, value, time: Date.now() }),
      );
    location.assign("/sign-in?redirect_url=%2Faccount");
    return false;
  }
  if (!res.ok) throw Error((await res.json()).message);
  return true;
}
export function MemberSave({
  project,
  design,
  disabled,
}: {
  project?: string;
  design?: string;
  disabled?: boolean;
}) {
  const [saved, set] = useState(""),
    [busy, wait] = useState(false);
  const value = project || design || "";
  if (!enabled) return null;
  return saved === value ? (
    <a className="memberSave" href="/account">
      Saved
    </a>
  ) : (
    <button
      type="button"
      className="memberSave"
      disabled={disabled || busy}
      onClick={async () => {
        wait(true);
        try {
          if (await update(project ? "project" : "design", value)) set(value);
        } catch (e) {
          alert(e instanceof Error ? e.message : "Could not save.");
        } finally {
          wait(false);
        }
      }}
    >
      {busy ? "Saving" : project ? "Save to account" : "Save design"}
    </button>
  );
}
