"use client";
import { useEffect, useRef, useState } from "react";
import {
  loadSetups,
  persistSetups,
  recent,
  setupKey,
  type Setup,
} from "@/lib/setups";
import "./setups.css";

export function SavedSetups({
  tool,
  values,
  title,
  restore,
  valid = () => true,
}: {
  tool: string;
  values: string[];
  title: string;
  restore: (values: string[]) => void;
  valid?: (values: string[]) => boolean;
}) {
  const key = setupKey(tool);
  const [rows, setRows] = useState<Setup[]>([]);
  const [backup, undo] = useState<Setup[]>();
  const [editing, edit] = useState<Setup>();
  const [warning, warn] = useState(false);
  const [message, say] = useState("");
  const [active, select] = useState<Setup>();
  const name = useRef<HTMLInputElement>(null);
  const actions = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const saved = loadSetups(key, values.length, valid);
    warn(saved === null);
    setRows(saved ?? []);
  }, [key]);
  function update(next: Setup[], status: string, reversible = false) {
    undo(reversible ? rows : undefined);
    edit(undefined);
    setRows(next);
    say(status);
    warn(!persistSetups(key, next));
  }
  return (
    <div role="region" className="setups" aria-label="Saved setups">
      <div className="setupRow">
        <strong>Saved setups</strong>
        {!!rows.length && (
          <button
            onClick={() => {
              update([], "History cleared.", true);
              requestAnimationFrame(() => actions.current?.focus());
            }}
          >
            Clear history
          </button>
        )}
      </div>
      <div className="setupHint">
        Last 8 saves for this calculator on this device.
      </div>
      <form
        className="setupRow"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid(values) || values.some((v) => v.length > 256)) {
            say("Check the calculator inputs before saving.");
            return;
          }
          const row = {
            name: (name.current?.value.trim() || title).slice(0, 80),
            values,
          };
          select(row);
          update(recent(rows, row), "Setup saved.", rows.length === 8);
          e.currentTarget.reset();
        }}
      >
        <input
          ref={name}
          aria-label="Setup name (optional)"
          placeholder="Optional name"
          maxLength={80}
        />
        <button className="setupSave">Save setup</button>
      </form>
      {warning && (
        <div role="alert">
          Storage unavailable. Changes last only on this page.
        </div>
      )}
      <div role="status" className="setupHint">
        {message}
        {backup && " "}
        {backup && (
          <button
            ref={actions}
            onClick={() => {
              update(backup, "History restored.");
              name.current?.focus();
            }}
          >
            Undo
          </button>
        )}
      </div>
      {rows.map((r, i) =>
        editing === r ? (
          <form
            key={i}
            className="setupRow setupItem"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                edit(undefined);
                name.current?.focus();
              }
            }}
            onSubmit={(e) => {
              e.preventDefault();
              const label = String(
                new FormData(e.currentTarget).get("label"),
              ).trim();
              const renamed = { ...r, name: label || r.name };
              if (active === r) select(renamed);
              update(
                rows.map((x) => (x === r ? renamed : x)),
                "Setup renamed.",
              );
              name.current?.focus();
            }}
          >
            <input
              autoFocus
              name="label"
              aria-label="New setup name"
              maxLength={80}
              defaultValue={r.name}
            />
            <button>Apply</button>
            <button
              type="button"
              onClick={() => {
                edit(undefined);
                name.current?.focus();
              }}
            >
              Cancel
            </button>
          </form>
        ) : (
          <div key={i} className="setupRow setupItem">
            <button
              className="setupOpen"
              aria-current={
                (active === r && r.values.every((v, j) => v === values[j])) ||
                undefined
              }
              onClick={() => {
                restore(r.values);
                select(r);
                say("Opened " + r.name + ".");
              }}
            >
              {r.name}
            </button>
            <button aria-label={"Rename " + r.name} onClick={() => edit(r)}>
              Rename
            </button>
            <button
              aria-label={"Remove " + r.name}
              onClick={() => {
                update(
                  rows.filter((x) => x !== r),
                  "Setup removed.",
                  true,
                );
                requestAnimationFrame(() => actions.current?.focus());
              }}
            >
              Remove
            </button>
          </div>
        ),
      )}
    </div>
  );
}
