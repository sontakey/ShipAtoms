"use client";
import { useEffect, useState } from "react";
import { FilterSelect } from "@/components/Filters";
import { MerchantLink } from "@/components/MerchantLink";
import { PcbIcon as Icon } from "@/components/PcbIcon";
import { downloadFile } from "@/components/PcbShareSheet";
import { ActionButton } from "@/components/ShellKit";
import { track } from "@/lib/analytics";
import { templates, type Board } from "@/lib/pcb-art-studio/design";
import { Checks, summarize, type Check } from "@/lib/pcb-art-studio/checks";
import {
  fabs,
  orderDestination,
  priceGuide,
  processFor,
  type Fab,
} from "@/lib/pcb-art-studio/fabricators";
import { settings } from "@/lib/pcb-art-studio/gerber";
import {
  receiptFor,
  recentExports,
  savedZip,
  saveExport,
  type Receipt,
  type Review,
} from "@/lib/pcb-art-studio/receipts";
import type { Change } from "./Inspector";

type Props = {
  b?: Board;
  fab: Fab;
  select: (fab: Fab) => void;
  share: () => void;
  stale: boolean;
  change: Change;
  notify: (message: string) => void;
};

function useReview(b: Board | undefined, fab: Fab) {
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState<{
    board: Board;
    fab: Fab;
    attempt: number;
    review: Review;
    error: boolean;
  }>();
  useEffect(() => {
    if (!b) return;
    let worker: Worker | undefined,
      disposed = false;
    function finish(data: Review | null) {
      if (!b || disposed) return;
      disposed = true;
      worker?.terminate();
      clearTimeout(timeout);
      setResult({
        board: b,
        fab,
        attempt,
        review: data ?? {
          checks: new Checks().list("The verification worker was unavailable."),
        },
        error: !data,
      });
    }
    const timeout = setTimeout(() => finish(null), 60000);
    try {
      worker = new Worker(
        new URL(
          "../../../lib/pcb-art-studio/export.worker.ts",
          import.meta.url,
        ),
        { type: "module" },
      );
      worker.onmessage = ({ data }: MessageEvent<Review | null>) =>
        finish(data);
      worker.onerror = (event) => {
        event.preventDefault();
        finish(null);
      };
      worker.onmessageerror = () => finish(null);
      const { edge: _, ...board } = b;
      worker.postMessage({ board, fab });
    } catch {
      finish(null);
    }
    return () => {
      disposed = true;
      clearTimeout(timeout);
      worker?.terminate();
    };
  }, [b, fab, attempt]);
  // Never enable a previous design's download during a change or retry.
  const current =
    result &&
    result.board === b &&
    result.fab === fab &&
    result.attempt === attempt
      ? result
      : undefined;
  return { current, retry: () => retry((n) => n + 1) };
}

function Report({ checks }: { checks: Check[] }) {
  const count = summarize(checks);
  return (
    <details className="pcbResults">
      <summary>
        All {checks.length} checks <span>{count.skipped} skipped</span>
      </summary>
      <ol>
        {checks.map(({ id, label, status, detail }) => (
          <li key={id} data-check={id} data-status={status}>
            <div>
              <strong>{label}</strong>
              <span>{status}</span>
            </div>
            <p>{detail}</p>
          </li>
        ))}
      </ol>
    </details>
  );
}

function DownloadReceipt({ receipt }: { receipt: Receipt }) {
  return (
    <ActionButton
      onClick={() =>
        downloadFile(
          new Blob([JSON.stringify(receipt, null, 2) + "\n"], {
            type: "application/json",
          }),
          receipt.filename.replace(".zip", ".receipt.json"),
        )
      }
    >
      <Icon name="download" size={16} />
      Save receipt
    </ActionButton>
  );
}

function ExportHistory({ last }: { last?: Receipt }) {
  const [rows, show] = useState<Receipt[]>([]);
  const [limit, more] = useState(5);
  const [error, say] = useState("");
  useEffect(() => {
    let live = true;
    recentExports(limit + 1)
      .then((list) => {
        if (live) {
          show(list);
          say("");
        }
      })
      .catch(() => {
        if (live) say("Export history is unavailable in this browser.");
      });
    return () => {
      live = false;
    };
  }, [last, limit]);
  async function getZip(r: Receipt) {
    try {
      downloadFile(await savedZip(r), r.filename);
      say("");
    } catch {
      say(
        "The saved ZIP is missing or its hash changed. Use the original download or export again.",
      );
    }
  }
  return (
    <details className="pcbExports">
      <summary>
        Export history <span>On this device</span>
      </summary>
      <p>
        Each download saves the ZIP and its checks in this browser. Keep a
        receipt with your order. Clearing site data removes local copies.
      </p>
      {error && (
        <p role="alert" className="pcbError">
          {error}
        </p>
      )}
      {!rows.length && !error && <p>No exports on this device yet.</p>}
      {rows.slice(0, limit).map((row) => (
        <div className="pcbRevision" key={row.id}>
          <strong>
            {row.template} · {row.fab}
          </strong>
          <p>
            <time dateTime={row.exportedAt}>
              {new Date(row.exportedAt).toLocaleString()}
            </time>
          </p>
          <p className="pcbDigest">SHA-256 · {row.sha256}</p>
          <div className="pcbRow">
            <ActionButton onClick={() => void getZip(row)}>
              <Icon name="download" size={16} />
              Saved ZIP
            </ActionButton>
            <DownloadReceipt receipt={row} />
          </div>
        </div>
      ))}
      {rows.length > limit && (
        <ActionButton className="pcbWide" onClick={() => more(limit + 5)}>
          Earlier exports
        </ActionButton>
      )}
    </details>
  );
}

function Handoff({ b, fab, ready }: { b: Board; fab: Fab; ready: boolean }) {
  const [copied, setCopied] = useState("");
  const price = priceGuide(b, fab),
    profile = processFor(fab, b.d.mask);
  const href = orderDestination(fab);
  const job = settings(b, fab);
  useEffect(() => setCopied(""), [job]);
  return (
    <details id="order">
      <summary>Cost, timing &amp; ordering</summary>
      <h3>
        {fab} · {profile.quantity} bare boards
      </h3>
      <p>{profile.stock}</p>
      {price.guidance && <p>{price.guidance}</p>}
      <p>
        <strong>
          {fab === "OSH Park" ? "Estimated batch cost" : "Size reference"}
        </strong>{" "}
        · {price.reference}
      </p>
      <p>
        These are published examples. Get a current quote for your design.
        Budget separately for shipping, taxes and any customs fees.
      </p>
      <p>
        {price.lead} Transit comes after production. File review, holidays and
        factory delays can add days.
      </p>
      <h3>Before you pay</h3>
      <p>
        {fab === "PCBWay"
          ? "Follow the PCBWay referral to its home page. Open Instant Quote, then upload your Gerber ZIP on the quote page."
          : "Upload the checked Gerber ZIP on the " + fab + " quote page."}{" "}
        Match these settings and inspect the shop’s preview.
      </p>
      <p className="pcbJob">{job}</p>
      {b.holes.some((h) => h.slot > 0) && (
        <p>
          Look for one 14 × 3.2 mm non-plated slot in{" "}
          {profile.slotFile === "outline" ? "Edge_Cuts.gm1" : "drill.drl (G85)"}
          .
        </p>
      )}
      {b.holes.some((h) => h.pad) && (
        <p>
          Confirm six plated header holes. The pads have no power or signal
          routing.
        </p>
      )}
      {b.d.bites && (
        <p>Confirm the perforations and notches with the panel supplier.</p>
      )}
      {b.counts[4] > 0 && (
        <p>
          Request translucent FR-4. Check a sample with your own light source.
        </p>
      )}
      <ActionButton
        className="pcbWide"
        disabled={!ready}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(job);
            setCopied("Settings copied.");
          } catch {
            setCopied("Select the settings above to copy manually.");
          }
        }}
      >
        <Icon name="copy" />
        Copy fab settings
      </ActionButton>
      {copied && <p role="status">{copied}</p>}
      {!ready && <p>Complete the file checks before handing off this board.</p>}
      {href && ready && (
        <div
          className="pcbFab"
          onClick={(e) => {
            if ((e.target as Element).closest("a"))
              track("studio_order_click", {
                fab,
                template: templates[b.d.template],
              });
          }}
        >
          <MerchantLink name={fab} href={href}>
            {fab}
            <Icon name="external" size={16} />
          </MerchantLink>
        </div>
      )}
    </details>
  );
}

export default function OrderPanel({
  b,
  fab,
  select,
  share,
  stale,
  change,
  notify,
}: Props) {
  const { current, retry } = useReview(stale ? undefined : b, fab);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<Receipt>();
  const [unsaved, setUnsaved] = useState<Receipt>();
  const { checks = [], zip } = current?.review ?? {};
  const counts = summarize(checks);
  async function download() {
    if (!b || !zip || stale || saving) return;
    setSaving(true);
    try {
      const blob = new Blob([zip.bytes], { type: "application/zip" });
      const receipt = receiptFor(b, fab, zip, checks);
      downloadFile(blob, receipt.filename);
      track("studio_export", {
        template: templates[b.d.template],
        mask_color: b.d.mask,
        finish: b.d.finish,
        fab,
      });
      try {
        await saveExport(receipt, blob);
        setSaved(receipt);
        setUnsaved(undefined);
        notify("Checked ZIP downloaded. Its receipt is in Export history.");
      } catch {
        setUnsaved(receipt);
        notify(
          "ZIP downloaded. Local history is unavailable, so save the receipt below.",
        );
      }
    } catch {
      notify(
        "The download did not start. Check your browser settings and try again.",
      );
    } finally {
      setSaving(false);
    }
  }
  if (!b || stale) return <p role="status">Preparing your board...</p>;
  const failures = checks.filter((c) => c.status === "failed");
  const warnings = checks.filter((c) => c.status === "warning");
  return (
    <>
      <h2>Share &amp; order</h2>
      <ActionButton className="pcbWide" onClick={share}>
        <Icon name="share" />
        Share a remix link or PNG
      </ActionButton>
      <label className="pcbField">
        Fabrication profile
        <FilterSelect
          label="Fabrication profile"
          options={[...fabs]}
          value={fab}
          onSelect={(v) => {
            select(v as Fab);
            notify("");
          }}
        />
      </label>
      <div
        className="pcbProof"
        data-ready={zip ? "yes" : current ? "no" : "pending"}
      >
        <div role="status">
          <strong>
            {!current
              ? "Checking the ZIP..."
              : zip
                ? "Files match the preview"
                : counts.failed
                  ? "Fix before export"
                  : "Verification incomplete"}
          </strong>
          {current ? (
            <p className="pcbTally">
              {counts.passed} passed · {counts.failed} failed · {counts.warning}{" "}
              {counts.warning === 1 ? "warning" : "warnings"} · {counts.skipped}{" "}
              skipped
            </p>
          ) : (
            <p>Reading both faces, the outline and the drill file.</p>
          )}
        </div>
        {failures.map((c) => (
          <p key={c.id} className="pcbError">
            {c.detail}
          </p>
        ))}
        {current && !zip && !failures.length && (
          <>
            <p>
              {current.error
                ? "Checks could not start. Reconnect and try again."
                : checks.find((c) => c.id === "hash")?.detail}
            </p>
            <ActionButton className="pcbWide" onClick={retry}>
              Retry checks
            </ActionButton>
          </>
        )}
        {failures.some((c) =>
          ["edge", "holes", "slotClearance"].includes(c.id),
        ) &&
          !b.d.wideMargin && (
            <ActionButton
              className="pcbWide"
              onClick={() => change({ wideMargin: true })}
            >
              Apply wide margins
            </ActionButton>
          )}
        {fab === "OSH Park" &&
          failures.some((c) => ["stock", "finish"].includes(c.id)) && (
            <ActionButton
              className="pcbWide"
              onClick={() =>
                change({ mask: "Purple", thin: 1.6, finish: "ENIG Gold" })
              }
            >
              Use purple, 1.6 mm and gold
            </ActionButton>
          )}
        {b.warnings.map((w) => (
          <p key={w}>{w}</p>
        ))}
        {!!warnings.length && (
          <details className="pcbWarnings">
            <summary>
              Review {warnings.length}{" "}
              {warnings.length === 1 ? "detail" : "details"} before ordering
            </summary>
            {warnings.map((c) => (
              <p key={c.id}>{c.detail}</p>
            ))}
          </details>
        )}
        {!!checks.length && <Report checks={checks} />}
      </div>
      <ActionButton
        primary
        className="pcbWide"
        disabled={!zip || saving}
        onClick={() => void download()}
      >
        <Icon name="download" />
        {saving ? "Saving export..." : "Download Gerber ZIP"}
      </ActionButton>
      {unsaved && (
        <div className="pcbUnsaved">
          <p role="alert">
            ZIP downloaded. Save this receipt now because local storage is
            unavailable.
          </p>
          <DownloadReceipt receipt={unsaved} />
        </div>
      )}
      <p className="pcbNote">
        Keep the ZIP and its SHA-256 receipt together. Check the physical
        colors, fine details and any QR code on a proof.
      </p>
      <ExportHistory last={saved} />
      <Handoff b={b} fab={fab} ready={!!zip} />
    </>
  );
}
