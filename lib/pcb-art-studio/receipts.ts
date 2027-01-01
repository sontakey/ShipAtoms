import type { Check } from "./checks";
import {
  etchAllowance,
  processFor,
  rulesVersion,
  type Fab,
} from "./fabricators";
import { slugs, templates } from "./design";
import { settings, type JobBoard } from "./gerber";

export type CheckedZip = { bytes: Uint8Array<ArrayBuffer>; sha256: string };
export type Review = { checks: Check[]; zip?: CheckedZip };

export async function fingerprint(bytes: Uint8Array<ArrayBuffer>) {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}

// Hash the exact bytes sent to the fabricator. The receipt lives beside
// the ZIP so its own contents cannot change the fingerprint.
export function receiptFor(
  b: JobBoard,
  fab: Fab,
  zip: CheckedZip,
  checks: Check[],
) {
  const exportedAt = new Date().toISOString();
  const { lead: _lead, stock: _stock, ...limits } = processFor(fab, b.d.mask);
  return {
    id: exportedAt + "-" + crypto.getRandomValues(new Uint32Array(3)).join("-"),
    exportedAt,
    rulesVersion,
    fab,
    template: templates[b.d.template],
    filename:
      "shipatoms-" +
      slugs[b.d.template] +
      "-" +
      zip.sha256.slice(0, 12) +
      ".zip",
    sha256: zip.sha256,
    byteLength: zip.bytes.byteLength,
    order: settings(b, fab),
    limits,
    etchAllowance,
    checks,
    notes: b.warnings,
  };
}
export type Receipt = ReturnType<typeof receiptFor>;

export async function verifiedBlob(receipt: Receipt, blob?: Blob) {
  if (
    !blob ||
    blob.size !== receipt.byteLength ||
    (await fingerprint(new Uint8Array(await blob.arrayBuffer()))) !==
      receipt.sha256
  )
    throw Error(
      "This saved ZIP is missing or its hash changed. Use the original download or export again.",
    );
  return blob;
}

const database = "shipatoms-pcb-exports";
function transaction<T>(
  write: boolean,
  run: (tx: IDBTransaction, result: (value: T) => void) => void,
) {
  return new Promise<T>((resolve, reject) => {
    const request = indexedDB.open(database, 1);
    let blocked = false;
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      blocked = true;
      reject(Error("Local history is open in another tab."));
    };
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore("receipts", { keyPath: "id" });
      db.createObjectStore("archives");
    };
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) return db.close();
      let tx: IDBTransaction | undefined;
      try {
        tx = db.transaction(
          ["receipts", "archives"],
          write ? "readwrite" : "readonly",
        );
        let result: T;
        tx.oncomplete = () => resolve(result);
        tx.onabort = () =>
          reject(tx?.error ?? Error("Local storage unavailable."));
        run(tx, (value) => {
          result = value;
        });
      } catch (error) {
        tx?.abort();
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}

// Both records commit together. Repeat exports of the same bytes keep
// distinct receipts but can safely reuse the same content-addressed ZIP.
export function saveExport(receipt: Receipt, blob: Blob) {
  return transaction<void>(true, (tx) => {
    tx.objectStore("receipts").add(receipt);
    tx.objectStore("archives").put(blob, receipt.sha256);
  });
}
export function recentExports(limit = 5) {
  return transaction<Receipt[]>(false, (tx, done) => {
    const rows: Receipt[] = [];
    const cursor = tx.objectStore("receipts").openCursor(null, "prev");
    cursor.onsuccess = () => {
      const current = cursor.result;
      if (!current || rows.length >= limit) return done(rows);
      rows.push(current.value);
      current.continue();
    };
  });
}
export async function savedZip(receipt: Receipt) {
  const blob = await transaction<Blob | undefined>(false, (tx, done) => {
    const request = tx.objectStore("archives").get(receipt.sha256);
    request.onsuccess = () => done(request.result);
  });
  return verifiedBlob(receipt, blob);
}
