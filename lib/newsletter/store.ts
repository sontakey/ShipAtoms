import fs from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import { database, local } from "./transport.mjs";
export const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export type Subscriber = {
  email: string;
  status: "pending" | "confirmed" | "unsubscribed" | "bounced" | "complained";
  source: string;
  ip_hash: string;
  confirm_hash: string | null;
  expires: number;
  unsubscribe_hash: string;
  sends: number[];
  revision: string;
};
const dir = ".newsletter-store";
function rows(): Subscriber[] {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(dir + "/" + f, "utf8")));
}
export async function find(
  key: "email" | "confirm_hash" | "unsubscribe_hash",
  value: string,
): Promise<Subscriber | undefined> {
  if (local) return rows().find((r) => r[key] === value);
  return (
    await database("subscribers?" + key + "=eq." + encodeURIComponent(value))
  )[0];
}
// An old link or concurrent request must never overwrite a newer revision.
export async function save(row: Subscriber) {
  const { revision } = row;
  const next = { ...row, revision: randomUUID() };
  if (local) {
    const current = rows().find((r) => r.email === row.email);
    if ((current?.revision || "") !== revision) throw Error("Conflict");
    const path = dir + "/" + hash(row.email) + ".json";
    fs.writeFileSync(path + ".tmp", JSON.stringify(next), { mode: 0o600 });
    fs.renameSync(path + ".tmp", path);
  } else {
    const changed = revision
      ? await database("subscribers?revision=eq." + revision, "PATCH", next)
      : await database("subscribers", "POST", next);
    if (!changed.length) throw Error("Conflict");
  }
  return next;
}
export async function record(
  kind: string,
  source: string,
  id = randomUUID() as string,
) {
  const event = { id, kind, source };
  if (local) {
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(dir + "/events.jsonl", JSON.stringify(event) + "\n");
  } else
    await database(
      "events",
      "POST",
      event,
      "resolution=ignore-duplicates,return=representation",
    );
}
