"use client";
import { Scene } from "@/components/Scene";
import { Arrow } from "@/components/Arrow";
import { useState } from "react";
import { eventHit } from "./Instruments";
export default function Subscribe({
  topic = "hardware",
  active = false,
}: {
  topic?: string;
  active?: boolean;
}) {
  const [msg, set] = useState(""),
    [busy, wait] = useState(false);
  return (
    <aside className="subscribe">
      <Scene variant="capture" art="newsletter" />
      <div>
        <small>SHIPATOMS / UPDATES</small>
        <h3>Follow {topic} updates</h3>
        <p role="status">
          {active
            ? msg || "Get new references and corrections by email."
            : "Email signups aren’t open yet."}
        </p>
      </div>
      {active ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            wait(true);
            try {
              const res = await fetch("/api/subscribe", {
                method: "POST",
                body: JSON.stringify({
                  email: new FormData(e.currentTarget).get("email"),
                }),
              });
              const data = await res.json();
              set(data.message);
              if (res.ok) eventHit("newsletter_signup");
            } catch {
              set("Could not send your request. Try again later.");
            } finally {
              wait(false);
            }
          }}
        >
          <input
            aria-label="Email"
            type="email"
            name="email"
            placeholder="Email address"
            required
          />
          <button disabled={busy} className="btn primary">
            Subscribe
          </button>
        </form>
      ) : (
        <a className="btn" href="/guides">
          Read the guides <Arrow />
        </a>
      )}
    </aside>
  );
}
