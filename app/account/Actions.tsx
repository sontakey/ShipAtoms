"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect, useTransition, type ReactNode } from "react";
import { update } from "@/components/MemberSave";
export function Actions({
  children,
  sections,
}: {
  children: ReactNode;
  sections: string[];
}) {
  const router = useRouter();
  const [message, set] = useState(""),
    [busy, wait] = useState(false),
    [pending, start] = useTransition(),
    [active, select] = useState(sections[0]);
  async function run(kind: string, value: string) {
    wait(true);
    set("");
    try {
      if (kind === "copy") {
        await navigator.clipboard.writeText(location.origin + value);
        set("Link copied.");
      } else if (await update(kind, value)) start(() => router.refresh());
    } catch (e) {
      set(e instanceof Error ? e.message : "Please try again.");
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("sa_pending");
      if (!raw) return;
      sessionStorage.removeItem("sa_pending");
      const { kind, value, time } = JSON.parse(raw);
      if (["design", "project"].includes(kind) && Date.now() - time < 1800000)
        void run(kind, value);
    } catch {}
  }, []);
  return (
    <div className="memberGrid">
      <nav aria-label="Account sections">
        {sections.map((s) => (
          <a
            key={s}
            aria-current={s === active ? "location" : undefined}
            onClick={() => select(s)}
            href={"#" + s.toLowerCase()}
          >
            {s}
          </a>
        ))}
      </nav>
      <div>
        <p role="status">{message}</p>
        <fieldset
          disabled={busy || pending}
          onClick={(e) => {
            const b = (e.target as HTMLElement).closest("button[data-kind]");
            if (b instanceof HTMLButtonElement)
              void run(b.dataset.kind!, b.value);
          }}
        >
          {children}
        </fieldset>
      </div>
    </div>
  );
}
