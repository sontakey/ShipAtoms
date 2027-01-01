"use client";
import { useState } from "react";
import { track } from "@/lib/analytics";
import type { Design } from "@/lib/pcb-art-studio/design";
import {
  designShareUrl,
  designSummary,
  linkedinShareIntentUrl,
  xShareIntentUrl,
} from "@/lib/pcb-art-studio/share";

export type PcbShareSheetProps = {
  open: boolean;
  onClose: () => void;
  design: Design;
  onCapturePng: () => Promise<Blob | null>;
};

export default function PcbShareSheet({
  open,
  onClose,
  design,
  onCapturePng,
}: PcbShareSheetProps) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const origin = typeof window !== "undefined" ? window.location.origin : "https://shipatoms.com";
  const { template, label } = designSummary(design);
  const copyUrl = designShareUrl(
    design,
    { source: "copy", medium: "share", campaign: "pcb_art_share" },
    origin,
  );
  const nativeUrl = designShareUrl(
    design,
    { source: "web_share", medium: "share", campaign: "pcb_art_share" },
    origin,
  );
  const xUrl = xShareIntentUrl(design, origin);
  const liUrl = linkedinShareIntentUrl(design, origin);
  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(copyUrl);
      setStatus("Shareable 3D link copied to clipboard.");
      track("studio_share", { template, method: "copy_link" });
    } catch {
      setStatus("Copy failed. Select and copy the URL below.");
    }
  }

  async function nativeShare() {
    if (!canNativeShare) return;
    setBusy(true);
    try {
      const blob = await onCapturePng();
      const shareData: ShareData = {
        title: label + " — ShipAtoms PCB Art",
        text:
          "Spin my " +
          design.mask.toLowerCase() +
          " & " +
          design.finish +
          " PCB " +
          template.toLowerCase() +
          " in 3D on @ShipAtoms:",
        url: nativeUrl,
      };
      if (blob && typeof File !== "undefined") {
        const file = new File([blob], "shipatoms-pcb-art.png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          shareData.files = [file];
        }
      }
      await navigator.share(shareData);
      setStatus("Shared.");
      track("studio_share", { template, method: "native_share" });
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        setStatus("Share cancelled or unavailable.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function downloadPng() {
    setBusy(true);
    try {
      const blob = await onCapturePng();
      if (!blob) {
        setStatus("3D render not ready yet. Wait a second and try again.");
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "shipatoms-" + template.toLowerCase().replaceAll(" ", "-") + "-3d.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 15000);
      setStatus("High-resolution 3D PNG downloaded.");
      track("studio_share", { template, method: "download_png" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="pcbShareBackdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Share 3D PCB design"
      onClick={onClose}
    >
      <div className="pcbShareCard" onClick={(e) => e.stopPropagation()}>
        <div className="pcbRow">
          <div>
            <h2>Share this 3D board</h2>
            <p className="pcbShareSub">
              Link reopens this exact board in 3D with a custom preview image.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close share dialog">
            Close
          </button>
        </div>

        <div className="pcbShareUrlRow">
          <input
            type="text"
            readOnly
            value={copyUrl}
            aria-label="Shareable 3D design URL"
            onFocus={(e) => e.currentTarget.select()}
          />
          <button type="button" className="pcbPrimary" onClick={copyLink}>
            Copy link
          </button>
        </div>

        <div className="pcbShareActions">
          {canNativeShare && (
            <button type="button" disabled={busy} onClick={nativeShare}>
              Share via device
            </button>
          )}
          <a
            href={xUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pcbShareLinkBtn"
            onClick={() => track("studio_share", { template, method: "x" })}
          >
            Share on X
          </a>
          <a
            href={liUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pcbShareLinkBtn"
            onClick={() => track("studio_share", { template, method: "linkedin" })}
          >
            Share on LinkedIn
          </a>
          <button type="button" disabled={busy} onClick={downloadPng}>
            {busy ? "Rendering PNG..." : "Download high-res PNG"}
          </button>
        </div>

        {status && (
          <p className="pcbShareStatus" role="status">
            {status}
          </p>
        )}
      </div>
    </div>
  );
}
