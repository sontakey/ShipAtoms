"use client";
import { useEffect, useState } from "react";
import {
  boardKey,
  readBoards,
  selectBoard,
  type Selection,
} from "@/lib/workbench";
import { HardwareThumb, ActionButton } from "./ShellKit";
import { useIndex } from "./useIndex";
import "./workbench.css";

type Model = {
  slug: string;
  name: string;
  image: string;
  apps: { href: string; label: string }[];
};
let temporary: Selection[] | undefined;
function load() {
  try {
    return temporary ?? readBoards(localStorage.getItem(boardKey));
  } catch {
    return [];
  }
}
function update(change: (rows: Selection[]) => Selection[]) {
  const next = change(load());
  try {
    localStorage.setItem(boardKey, JSON.stringify(next));
    temporary = undefined;
  } catch {
    temporary = next;
  }
  window.dispatchEvent(new Event(boardKey));
}

export function rememberBoard(board: string, href?: string) {
  update((rows) => selectBoard(rows, board, href));
}
export function useRememberBoard(board?: string, href?: string) {
  const [limited, setLimited] = useState(false);
  useEffect(() => {
    if (!board) return;
    rememberBoard(board, href);
    setLimited(!!temporary);
  }, [board, href]);
  return limited;
}
export const storageNote = "Board history is temporary in this tab.";

export function BoardMemory() {
  const [rows, setRows] = useState<Selection[]>([]);
  useEffect(() => {
    const sync = () => setRows(load());
    sync();
    window.addEventListener(boardKey, sync);
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener(boardKey, sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, []);
  const { data, status } = useIndex<Model[]>(rows.length ? "board-memory" : "");
  if (!rows.length) return null;
  if (!data) return status(true);
  // Only render URLs and product photos supplied by the current public index.
  const cards = rows.flatMap((row) => {
    const model = data.find((b) => b.slug === row.board);
    if (!model) return [];
    const app = model.apps.find((a) => a.href === row.href);
    return [
      <div key={model.slug}>
        <a href={app?.href ?? "/flash/" + model.slug}>
          <span className="bench-image">
            <HardwareThumb src={model.image} wide />
          </span>
          <span>
            {model.name}
            <small>{app?.label ?? "Browse firmware"}</small>
          </span>
        </a>
        <button
          type="button"
          aria-label={"Remove " + model.name}
          onClick={() =>
            update((list) => list.filter((r) => r.board !== model.slug))
          }
        >
          ×
        </button>
      </div>,
    ];
  });
  if (!cards.length) return null;
  return (
    <aside className="project-bench board-memory" aria-label="Your boards">
      <div className="bench-head">
        <div>
          <h2>Your boards</h2>
          <span role="status">
            {temporary ? storageNote : "Recent selections on this device"}
          </span>
        </div>
        {cards.length > 1 && (
          <ActionButton onClick={() => update(() => [])}>
            Clear boards
          </ActionButton>
        )}
      </div>
      <div className="bench-list">{cards}</div>
    </aside>
  );
}
