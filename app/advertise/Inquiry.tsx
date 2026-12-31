"use client";

import { useEffect, useState, type FormEvent } from "react";
import { recordEvent } from "@/components/Events";
import { ActionButton } from "@/components/ShellKit";
import { placements } from "@/lib/advertising";
import styles from "./advertise.module.css";

export function Inquiry() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => recordEvent("advertise_view"), 0);
    return () => clearTimeout(timer);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setStatus("Sending inquiry…");
    try {
      const response = await fetch("/api/advertise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = await response.json();
      setStatus(result.message);
      if (response.ok) {
        recordEvent("advertise_inquiry");
        if (!result.mock) form.reset();
      }
    } catch {
      setStatus("We couldn’t send your inquiry. Try again or email us below.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className={styles.form}>
      <div className={styles.fields}>
        <label>
          Name
          <input name="name" autoComplete="name" required maxLength={120} />
        </label>
        <label>
          Work email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
          />
        </label>
        <label>
          Company
          <input
            name="company"
            autoComplete="organization"
            required
            maxLength={120}
          />
        </label>
        <label>
          Website (optional)
          <input
            name="website"
            type="url"
            pattern="https://.+"
            placeholder="https://"
            maxLength={512}
          />
        </label>
      </div>
      <input hidden name="website_confirm" autoComplete="off" tabIndex={-1} />
      <label>
        Placement of interest
        <select name="placement" defaultValue="Not sure">
          {placements.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </label>
      <label>
        Message (10–1,500 characters)
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={1500}
          rows={4}
        />
      </label>
      <ActionButton primary type="submit" disabled={busy}>
        Send inquiry
      </ActionButton>
      <div role="status">{status}</div>
    </form>
  );
}
