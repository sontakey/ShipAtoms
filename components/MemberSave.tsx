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
    <a
      aria-label={signed ? "Account" : "Sign in"}
      className="memberLink"
      href={signed ? "/account" : "/sign-in"}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="7.5" r="3.8" />
        <path d="M4.5 20v-1.2a7.7 5.3 0 0 1 15 0V20" />
      </svg>
      {signed ? "Account" : "Sign in"}
    </a>
  ) : null;
}
export async function update(kind: string, value: string) {
  const res = await fetch("/api/account", {
    method: "POST",
    credentials: "same-origin",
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
