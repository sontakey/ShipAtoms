import { createHash, randomUUID } from "node:crypto";
import { link, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { readDraft, saveDraft } from "./history";
import { parseDesign } from "./share";
import type { Draft } from "./artwork";

const directory = join(process.cwd(), ".cache", "pcb-art-shares");
const remote = () => process.env.PCB_ART_SHARES === "supabase";
export const storedCode = /^[ud]-[a-zA-Z0-9_-]{22}$/;
export function storageEnabled() {
  if (remote())
    return (
      !!process.env.SUPABASE_URL?.startsWith("https://") &&
      !!process.env.SUPABASE_SERVICE_ROLE_KEY
    );
  return !process.env.VERCEL;
}
// A per-instance burst guard for the public write endpoint. No client
// identifier is written to the snapshot, to disk or to a database.
export function snapshotBudget() {
  let end = 0;
  const counts = new Map<string, number>();
  return (source: string, now = Date.now()) => {
    if (now >= end) {
      counts.clear();
      end = now + 60_000;
    }
    const count = counts.get(source) ?? 0;
    if (count >= 12 || (!count && counts.size >= 1024)) return false;
    counts.set(source, count + 1);
    return true;
  };
}

async function database(query: string, body?: string) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const res = await fetch(
    process.env.SUPABASE_URL!.replace(/\/+$/, "") +
      "/rest/v1/pcb_art_designs" +
      query,
    {
      headers: {
        apikey: key,
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
        Prefer: "resolution=ignore-duplicates,return=minimal",
      },
      method: body ? "POST" : "GET",
      body,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(6000),
    },
  );
  if (!res.ok) throw Error("The artwork library is unavailable.");
  return res;
}

// These are immutable snapshots. The short key is a digest of the bounded
// grayscale raster and normalized settings, never a filename or original SVG.
export async function publish(draft: Draft) {
  if (!storageEnabled()) throw Error("Snapshot sharing is unavailable.");
  const snapshot = saveDraft(draft);
  const code =
    (draft.art ? "u-" : "d-") +
    createHash("sha256").update(snapshot).digest("base64url").slice(0, 22);
  if (remote()) await database("", JSON.stringify({ code, snapshot }));
  else {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    // Publish an entire file at once. A concurrent request for the same
    // artwork must never see a partial raster or overwrite an older copy.
    const temp = join(directory, randomUUID() + ".part");
    await writeFile(temp, snapshot, { flag: "wx", mode: 0o600 });
    try {
      await link(temp, join(directory, code + ".json"));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    } finally {
      await unlink(temp);
    }
  }
  return code;
}
export async function resolveDraft(code: string): Promise<Draft | null> {
  if (!storedCode.test(code)) {
    try {
      return { design: parseDesign(code) };
    } catch {
      return null;
    }
  }
  if (!storageEnabled()) return null;
  if (remote()) {
    const rows = await (
      await database("?code=eq." + code + "&select=snapshot&limit=1")
    ).json();
    return rows.length ? readDraft(rows[0].snapshot) : null;
  }
  try {
    return readDraft(await readFile(join(directory, code + ".json"), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
