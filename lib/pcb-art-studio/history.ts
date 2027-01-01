import type { Draft } from "./artwork";
import { presets } from "./design";
import { encodeDesign, parseArt, parseDesign, serializeArt } from "./share";

type History = {
  past: Draft[];
  present: Draft;
  future: Draft[];
  shared: boolean;
  group?: string;
};
export type Edit =
  | { type: "restore"; draft: Draft; shared: boolean }
  | { type: "replace"; draft: Draft; group?: string }
  | { type: "undo" | "redo" | "fork" | "commit" };

export function historyFor(
  present: Draft = { design: presets[0] },
  shared = false,
): History {
  return { past: [], present, future: [], shared };
}
export function edit(history: History, action: Edit): History {
  const { past, present, future } = history;
  switch (action.type) {
    case "restore":
      return historyFor(action.draft, action.shared);
    case "fork":
      return { ...history, shared: false };
    case "commit":
      return { ...history, group: undefined };
    case "replace": {
      if (
        action.draft.art === present.art &&
        encodeDesign(action.draft.design) === encodeDesign(present.design)
      )
        return history;
      const merge =
        action.group !== undefined && action.group === history.group;
      return {
        past: merge ? past : [...past.slice(-39), present],
        present: action.draft,
        group: action.group,
        future: [],
        shared: false,
      };
    }
    case "undo":
      return past.length
        ? {
            past: past.slice(0, -1),
            present: past.at(-1)!,
            future: [present, ...future],
            shared: false,
          }
        : history;
    case "redo":
      return future.length
        ? {
            past: [...past, present],
            present: future[0],
            future: future.slice(1),
            shared: false,
          }
        : history;
  }
}
export function saveDraft(d: Draft) {
  return JSON.stringify({
    code: encodeDesign(d.design),
    art: d.art ? serializeArt(d.art) : undefined,
  });
}
export function readDraft(raw: string): Draft {
  const saved = JSON.parse(raw);
  return {
    design: parseDesign(saved.code),
    art: saved.art === undefined ? undefined : parseArt(saved.art),
  };
}
