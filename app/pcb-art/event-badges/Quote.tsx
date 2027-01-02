"use client";

import { useState, type FormEvent } from "react";
import { ActionButton } from "@/components/ShellKit";
import { PcbIcon } from "@/components/PcbIcon";
import { track } from "@/lib/analytics";
import styles from "./badges.module.css";

export default function Quote() {
  const [busy, setBusy] = useState(false);
  const [message, say] = useState("");
  const [failed, fail] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setBusy(true);
    say("Sending your request...");
    fail(false);
    try {
      const response = await fetch("/api/pcb-art-event-badges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      say(result.message);
      fail(!response.ok);
      if (response.ok)
        track("generate_lead", {
          lead_source: "pcb_art_event_badges",
          currency: "USD",
        });
      if (response.ok && !result.mock) form.reset();
    } catch {
      fail(true);
      say("We couldn't confirm delivery. Check your connection or email us.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      onSubmit={submit}
      className={styles.quote}
      aria-label="Badge quote request"
      method="post"
      action="/api/pcb-art-event-badges"
    >
      <fieldset disabled={busy}>
        <label>
          Name
          <input
            type="text"
            name="name"
            required
            maxLength={120}
            autoComplete="name"
          />
        </label>
        <label>
          Email
          <input
            type="email"
            name="email"
            required
            maxLength={254}
            autoComplete="email"
          />
        </label>
        <label className={styles.span}>
          Event or company
          <input
            type="text"
            name="event"
            required
            maxLength={120}
            autoComplete="organization"
          />
        </label>
        <label>
          Event date
          <input type="date" name="date" required />
        </label>
        <label>
          Estimated quantity
          <input
            type="number"
            inputMode="numeric"
            name="quantity"
            min={1}
            max={999999}
            step={1}
            required
            placeholder="100"
          />
        </label>
        <label className={styles.span}>
          Notes (optional)
          <textarea
            rows={4}
            name="notes"
            maxLength={1500}
            placeholder="Artwork, colors, lanyards or delivery city"
          />
        </label>
        <input hidden name="website_confirm" autoComplete="off" tabIndex={-1} />
      </fieldset>
      <ActionButton type="submit" primary disabled={busy}>
        {busy ? "Sending..." : "Request a quote"}
        <PcbIcon name="arrow" size={16} />
      </ActionButton>
      <div role="status" data-error={failed}>
        {message}
      </div>
    </form>
  );
}
