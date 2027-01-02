"use client";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { originalZip, type Original } from "@/lib/pcb-art-studio/originals";
import { reviewOriginal } from "@/lib/pcb-art-studio/originalReview";
import { MerchantLink } from "@/components/MerchantLink";
import { PcbIcon as Icon } from "@/components/PcbIcon";
import { downloadFile } from "@/components/PcbShareSheet";
import { ActionButton, ChoiceStrip } from "@/components/ShellKit";
import { track } from "@/lib/analytics";
import { templates, type Board } from "@/lib/pcb-art-studio/design";
import { templateFor } from "@/lib/pcb-art-studio/templates";
import { Checks, summarize, type Check } from "@/lib/pcb-art-studio/checks";
import {
  fabs,
  orderDestination,
  priceGuide,
  processFor,
  serviceFor,
  type Fab,
  type Batch,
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
  original?: Original;
  stale: boolean;
  change?: Change;
  onAddArt?: () => void;
  batch: Batch;
  setBatch: (batch: Batch) => void;
  notify: (message: string) => void;
};

function useReview(
  b: Board | undefined,
  fab: Fab,
  batch: Batch,
  original?: Original,
) {
  const [attempt, retry] = useState(0);
  // Quantities and shop selections never change a verified KiCad archive.
  const cached = useRef<Review["zip"]>(undefined);
  const [result, setResult] = useState<{
    board: Board;
    fab: Fab;
    attempt: number;
    batch: Batch;
    original?: Original;
    review: Review;
    error: boolean;
  }>();
  useEffect(() => {
    if (!b) return;
    const abort = new AbortController();
    let worker: Worker | undefined,
      disposed = false;
    function finish(data: Review | null) {
      if (!b || disposed) return;
      disposed = true;
      worker?.terminate();
      clearTimeout(timeout);
      abort.abort();
      setResult({
        batch,
        original,
        board: b,
        fab,
        attempt,
        review: data ?? {
          checks: new Checks().list("File checks could not finish."),
        },
        error: !data,
      });
    }
    const timeout = setTimeout(() => finish(null), 60000);
    if (original?.archive) {
      const saved = cached.current;
      const bytes =
        saved?.sha256 === original.archive.sha256
          ? Promise.resolve(saved.bytes)
          : fetch(originalZip(original), {
              signal: abort.signal,
              cache: attempt ? "reload" : "default",
            }).then(async (response) => {
              if (!response.ok) throw Error("Missing original");
              return new Uint8Array(await response.arrayBuffer());
            });
      bytes
        .then((data) => reviewOriginal(original, b, fab, data))
        .then(
          (review) => {
            if (review.zip && !disposed) cached.current = review.zip;
            finish(review);
          },
          () => finish(null),
        );
    } else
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
        worker.postMessage({ board, fab, batch });
      } catch {
        finish(null);
      }
    return () => {
      disposed = true;
      clearTimeout(timeout);
      abort.abort();
      worker?.terminate();
    };
  }, [b, fab, batch, original, attempt]);
  // Never enable a previous design's download during a change or retry.
  const current =
    result &&
    result.board === b &&
    result.fab === fab &&
    result.batch === batch &&
    result.original === original &&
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

function Estimates({
  b,
  fab,
  select,
  batch,
  setBatch,
}: Pick<Props, "fab" | "select" | "batch" | "setBatch"> & { b: Board }) {
  const plate = templateFor(b.d);
  return (
    <>
      <ChoiceStrip
        label="Order quantity"
        items={["5 boards", "10 boards"]}
        value={batch === 5 ? 0 : 1}
        onChange={(i) => setBatch(i ? 10 : 5)}
      />
      <div className="pcbRates" role="group" aria-label="Fabrication profile">
        {fabs.map((name) => {
          const price = priceGuide(b, name, batch);
          return (
            <button
              key={name}
              type="button"
              aria-pressed={name === fab}
              onClick={() => select(name)}
            >
              <span>{name}</span>
              <strong>{price.display}</strong>
              <small>
                {price.time}
                {price.service !== "unavailable" && price.copies !== batch
                  ? " · " + price.copies + " boards"
                  : ""}
              </small>
            </button>
          );
        })}
      </div>
      {plate?.rules ? (
        <p className="pcbNote">
          {plate.rules.min_copper_width_mm} mm lines. USD estimates exclude
          shipping and tax.
        </p>
      ) : (
        <p className="pcbNote">
          USD estimates from published prototype pricing. Finish and shipping
          can cost extra.
        </p>
      )}
      {Math.max(b.w, b.h) > 100 && (
        <p className="pcbNote">
          Over 100 mm. We scale the base by area above 100 cm². Ask for a
          size-specific quote.
        </p>
      )}
    </>
  );
}

function Handoff({
  b,
  fab,
  batch,
  onOrder,
  original,
  children,
}: {
  b: Board;
  children: ReactNode;
  fab: Fab;
  batch: Batch;
  onOrder: (event: MouseEvent<HTMLAnchorElement>) => void;
  original?: Original;
}) {
  const [copied, setCopied] = useState("");
  const price = priceGuide(b, fab, batch);
  const profile = processFor(fab, b.d.mask, b.d);
  const href = orderDestination(fab);
  const job = settings(b, fab, batch);
  useEffect(() => setCopied(""), [job]);
  return (
    <div className="pcbHandoff">
      {!href && (
        <h3>
          {fab} · {price.copies} boards
        </h3>
      )}
      {original?.archive?.mask === "Blue" && b.d.mask !== "Blue" && (
        <p className="pcbColorNote">
          The render and KiCad file use blue. Ask the fab to change the mask to
          matte black.
        </p>
      )}
      {fab === "OSH Park" && <p className="pcbNote">{profile.stock}</p>}
      {fab === "JLCPCB" && b.d.mask === "Matte Black" && (
        <p className="pcbNote">
          JLCPCB lists black. Confirm a matte surface before ordering.
        </p>
      )}
      {href && (
        <div className="pcbFab">
          <MerchantLink name={fab} href={href} newTab button onClick={onOrder}>
            Order at {fab} <Icon name="external" size={17} />
          </MerchantLink>
        </div>
      )}
      {children}
      <p className="pcbNote">
        {href &&
          "Ordering downloads the ZIP and opens " + fab + " for a quote. "}
        {price.upload} Confirm these settings before paying.
      </p>
      <p className="pcbJob">{job}</p>
      {b.holes.some((h) => h.slot > 0) && (
        <p className="pcbNote">
          Check the 14 × 3.2 mm slot in{" "}
          {profile.slotFile === "outline" ? "Edge_Cuts.gm1" : "drill.drl (G85)"}
          .
        </p>
      )}
      {b.holes.some((h) => h.pad) && (
        <p className="pcbNote">
          Confirm six plated header holes. The pads have no routing.
        </p>
      )}
      {b.d.bites && (
        <p className="pcbNote">
          Confirm the perforations and notches with the panel supplier.
        </p>
      )}
      {b.counts[4] > 0 && (
        <p className="pcbNote">
          Request translucent FR-4. Test a sample with your light source.
        </p>
      )}
      <ActionButton
        className="pcbWide"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(job);
            setCopied("Settings copied.");
          } catch {
            setCopied("Select the settings above to copy manually.");
          }
        }}
      >
        <Icon name="copy" /> Copy fab settings
      </ActionButton>
      {copied && (
        <p className="pcbNote" role="status">
          {copied}
        </p>
      )}
    </div>
  );
}

export default function OrderPanel({
  b,
  fab,
  select,
  stale,
  change,
  onAddArt,
  original,
  batch,
  setBatch,
  notify,
}: Props) {
  const hasArtwork =
    b &&
    (b.counts.slice(1).some(Boolean) ||
      b.backCells.some(Boolean) ||
      b.backInk?.some(Boolean));
  const estimate = b && templateFor(b.d)?.price_estimates_usd;
  const { current, retry } = useReview(
    stale || !hasArtwork ? undefined : b,
    fab,
    batch,
    original,
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<Receipt>();
  const [unsaved, setUnsaved] = useState<Receipt>();
  const { checks = [], zip } = current?.review ?? {};
  const counts = summarize(checks);
  async function download(event?: MouseEvent<HTMLAnchorElement>) {
    if (!b || !zip || stale || saving) {
      event?.preventDefault();
      return;
    }
    setSaving(true);
    try {
      const blob = new Blob([zip.bytes], { type: "application/zip" });
      const receipt = receiptFor(
        b,
        fab,
        zip,
        checks,
        batch,
        original?.archive ? original.slug : undefined,
      );
      // Both the download and the anchor's native new tab use this click.
      // Do not await storage or perform a fetch before starting either.
      downloadFile(blob, receipt.filename);
      if (event)
        track("studio_order_click", { fab, template: templates[b.d.template] });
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
      event?.preventDefault();
      notify(
        "The download did not start. Check your browser settings and try again.",
      );
    } finally {
      setSaving(false);
    }
  }
  if (!b || stale || !hasArtwork)
    return (
      <>
        <h2>Order from a fab</h2>
        <p role="status" className="pcbNote">
          {(!b && onAddArt) || (!stale && !hasArtwork)
            ? "Add artwork or pick a starter first."
            : "Preparing your board..."}
        </p>
        {onAddArt && !stale && (
          <ActionButton className="pcbWide" onClick={onAddArt}>
            <Icon name="art" /> Choose artwork
          </ActionButton>
        )}
      </>
    );
  const downloadButton = (
    <ActionButton
      className="pcbWide"
      disabled={!zip || saving}
      onClick={() => void download()}
    >
      <Icon name="download" />
      {saving ? "Saving export..." : "Download Gerber ZIP"}
    </ActionButton>
  );
  const failures = checks.filter((c) => c.status === "failed");
  const warnings = checks.filter((c) => c.status === "warning");
  return (
    <>
      <h2>Order from a fab</h2>
      <Estimates
        b={b}
        fab={fab}
        batch={batch}
        setBatch={setBatch}
        select={(value) => {
          select(value);
          notify("");
        }}
      />
      {zip && (
        <Handoff
          b={b}
          fab={fab}
          batch={batch}
          original={original}
          onOrder={download}
        >
          {downloadButton}
        </Handoff>
      )}
      <div
        className="pcbProof"
        data-ready={zip ? "yes" : current ? "no" : "pending"}
      >
        <div role="status">
          <strong>
            {!current
              ? "Checking the ZIP..."
              : zip
                ? original?.archive
                  ? "Verified KiCad original"
                  : "Files match the preview"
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
            <p>
              {original?.archive
                ? "Checking the original file fingerprint."
                : "Reading both faces, the outline and the drill file."}
            </p>
          )}
        </div>
        {failures
          .filter((c) => c.id !== "hash")
          .map((c) => (
            <p key={c.id} className="pcbError">
              {c.detail}
            </p>
          ))}
        {current &&
          !zip &&
          (!failures.length ||
            failures.some((check) => check.id === "hash")) && (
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
        {change &&
          failures.some((c) =>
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
        {change &&
          fab === "OSH Park" &&
          serviceFor(fab, b.d) !== "unavailable" &&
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
      {!zip && downloadButton}
      <details className="pcbAssumptions">
        <summary>How we estimate</summary>
        {estimate ? (
          <>
            <p>
              One design on 1.6 mm FR-4 with ENIG at JLCPCB costs an estimated $
              {estimate[5].toFixed(2)} for five or ${estimate[50].toFixed(2)}{" "}
              for 50. The tscircuit estimate uses Dec 22, 2026 rates. Mask
              surcharges may apply.
            </p>
            <p>
              PCBWay starts at $5 for ten before finish upgrades. Ask Elecrow
              for an Advanced PCB quote.
            </p>
          </>
        ) : (
          <>
            <p>
              Jan 2027 rates for standard two-layer boards. PCBWay starts at $5
              for ten, even when you need five. Elecrow starts at $1 for five,
              JLCPCB at $2. We double five-board rates for ten.
            </p>
            <p>
              OSH Park charges $5 per square inch for three purple ENIG boards.
              We round up to full sets of three and use the outer dimensions.
            </p>
          </>
        )}
        <p>
          Matte mask, ENIG and large gold areas can cost more. Lead times
          exclude shipping. Confirm the final price and date with the shop.
        </p>
      </details>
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
    </>
  );
}
