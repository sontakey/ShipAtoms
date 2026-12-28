"use client";
import { useState } from "react";
import { ActionButton } from "./ShellKit";
export function SubmitBuild() {
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <form
      className="workbench grid gap-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        setBusy(true);
        setMessage("");
        try {
          const response = await fetch("/api/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
          });
          const result = await response.json();
          setMessage(result.message);
          if (response.ok && !result.mock) form.reset();
        } catch {
          setMessage("Delivery could not be confirmed. Please try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label hidden>
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      {(
        [
          [
            "repo",
            "GitHub or GitLab repository",
            "url",
            "https://github.com/owner/project",
          ],
          ["demo", "Demo URL (optional)", "url", "https://"],
          [
            "hardware",
            "Board or hardware (optional)",
            "text",
            "Board model and revision",
          ],
          ["email", "Maker email", "email", "you@example.com"],
        ] as const
      ).map(([name, label, type, placeholder]) => (
        <label className="grid gap-2" key={name}>
          {label}
          <input
            name={name}
            type={type}
            pattern={type === "url" ? "https://.+" : undefined}
            placeholder={placeholder}
            maxLength={name === "hardware" ? 160 : name === "email" ? 254 : 512}
            required={name === "email" || name === "repo"}
          />
        </label>
      ))}
      <small>
        We use your email to discuss the build and tell you when its page and
        badge go live. It stays private and won’t be added to the newsletter.
      </small>
      <label className="grid gap-2">
        Build notes (10 to 1,500 characters)
        <textarea
          className="p-3 rounded-lg border border-[var(--line)] bg-[var(--panel)] w-full"
          name="notes"
          required
          minLength={10}
          maxLength={1500}
          rows={5}
          placeholder="What did you make? What can another builder learn or reproduce?"
        />
      </label>
      <ActionButton primary type="submit" disabled={busy}>
        {busy ? "Sending..." : "Submit for review"}
      </ActionButton>
      <p role="status">{message}</p>
    </form>
  );
}
