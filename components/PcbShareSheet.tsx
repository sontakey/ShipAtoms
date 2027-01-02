"use client";
import { MemberSave } from "./MemberSave";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { ActionButton, ActionLink } from "./ShellKit";
import { PcbIcon as Icon } from "./PcbIcon";
import { samples, slugs } from "@/lib/pcb-art-studio/design";
import type { Draft } from "@/lib/pcb-art-studio/artwork";
import { saveDraft } from "@/lib/pcb-art-studio/history";
import {
  designShareUrl,
  designSummary,
  encodeDesign,
  linkedinShareIntentUrl,
  xShareIntentUrl,
} from "@/lib/pcb-art-studio/share";

export function downloadFile(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
type Props = {
  onClose: () => void;
  draft: Draft;
  existingCode?: string;
  onCapturePng: (preview: boolean) => Promise<Blob | null>;
  hasWebGL: boolean;
};
export default function PcbShareSheet({
  onClose,
  draft,
  existingCode,
  onCapturePng,
  hasWebGL,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState(
    existingCode || (!draft.art ? encodeDesign(draft.design) : ""),
  );
  const [status, say] = useState(""),
    [busy, setBusy] = useState(false),
    [preview, setPreview] = useState("");
  const { design: d } = draft;
  const { template, label } = designSummary(d);
  const origin = location.origin;
  const url = (source: string) =>
    designShareUrl(d, { source, medium: "share" }, origin, code);
  const capture = useRef(onCapturePng);
  capture.current = onCapturePng;
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    const prior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    let cancelled = false,
      src = "";
    capture
      .current(true)
      .then((blob) => {
        if (blob && !cancelled) {
          src = URL.createObjectURL(blob);
          setPreview(src);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (src) URL.revokeObjectURL(src);
      document.body.style.overflow = prior;
      el.close();
    };
  }, [hasWebGL]);
  function event(method: string) {
    track("studio_share", { template, method });
  }
  async function publish() {
    setBusy(true);
    say("");
    try {
      const res = await fetch("/api/pcb-art-design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: saveDraft(draft),
        signal: AbortSignal.timeout(12000),
      });
      if (res.status === 429) {
        say("Too many links at once. Try again in a minute.");
        return;
      }
      if (res.status === 503) {
        say(
          "Short links are unavailable right now. " +
            (draft.art
              ? "Download a PNG or try again later."
              : "The full remix link still works."),
        );
        return;
      }
      if (!res.ok) throw Error();
      const { code: short } = await res.json();
      if (!/^[ud]-[a-zA-Z0-9_-]{22}$/.test(short)) throw Error();
      setCode(short);
      event(draft.art ? "create_link" : "shorten_link");
      say("Short link ready.");
    } catch {
      say(
        "Could not create a link. Your draft is safe here. Download a PNG or reconnect and try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url("copy"));
      say("Remix link copied.");
      event("copy_link");
    } catch {
      input.current?.focus();
      input.current?.select();
      say("Select and copy the link in the field above.");
    }
  }
  async function native() {
    // A capture before navigator.share can exhaust the transient user gesture.
    try {
      await navigator.share({
        title: label + " · ShipAtoms PCB Art",
        text: "Spin my " + template.toLowerCase() + " in 3D or make it yours.",
        url: url("web_share"),
      });
      event("native_share");
      say("Shared.");
    } catch (error) {
      if ((error as Error).name !== "AbortError")
        say("Sharing is unavailable. Copy the link instead.");
    }
  }
  async function download() {
    setBusy(true);
    try {
      const blob = await onCapturePng(false);
      if (!blob) throw Error();
      downloadFile(
        blob,
        "shipatoms-" +
          (d.templateId || slugs[d.template]) +
          (hasWebGL ? "-3d" : "-layers") +
          ".png",
      );
      event("download_png");
      say("PNG downloaded.");
    } catch {
      say("Could not render this image. Reset the view and try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      className="pcbSheet"
      aria-labelledby="pcbShareTitle"
      ref={dialog}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div className="pcbSheetInner">
        <div className="pcbRow">
          <h2 id="pcbShareTitle">Share your board</h2>
          <button
            type="button"
            className="pcbTool"
            onClick={onClose}
            aria-label="Close share dialog"
          >
            <Icon name="close" />
          </button>
        </div>
        <div className="pcbSnapshot">
          {preview && <img src={preview} alt={template + " preview"} />}
          <div>
            <strong>
              {d.templateId
                ? label
                : d.title || (draft.art ? template : samples[d.sample])}
            </strong>
            <small>
              {d.mask} · {d.finish}
            </small>
          </div>
        </div>
        {code ? (
          <>
            <p>
              Anyone with this link can spin the board, remix a copy and
              download the fabrication files.
            </p>
            <div className="pcbUrl">
              <input
                aria-label="Remix link"
                ref={input}
                readOnly
                value={url("copy")}
                onFocus={(e) => e.target.select()}
              />
              <ActionButton primary onClick={copy}>
                <Icon name="copy" size={17} />
                Copy link
              </ActionButton>
            </div>
            {draft.art && <MemberSave design={code} />}
            {code.length > 42 && (
              <div className="pcbShort">
                <small>
                  Save these settings on ShipAtoms for a shorter link.
                </small>
                <ActionButton onClick={publish} disabled={busy}>
                  Shorten link
                </ActionButton>
              </div>
            )}
            {typeof navigator.share === "function" && (
              <ActionButton className="pcbWide" onClick={native}>
                <Icon name="share" />
                Share via device
              </ActionButton>
            )}
            <div className="pcbSocial">
              <ActionLink
                href={xShareIntentUrl(d, origin, code)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => event("x")}
              >
                Share on X<Icon name="external" size={16} />
              </ActionLink>
              <ActionLink
                href={linkedinShareIntentUrl(d, origin, code)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => event("linkedin")}
              >
                LinkedIn
                <Icon name="external" size={16} />
              </ActionLink>
            </div>
          </>
        ) : (
          <>
            <p>
              Creating a public link saves a grayscale copy of your artwork and
              its settings on the server. Anyone with the link can remix it.
              Download a PNG to keep it on this device.
            </p>
            <ActionButton
              primary
              className="pcbWide"
              onClick={publish}
              disabled={busy}
            >
              Create remix link
            </ActionButton>
          </>
        )}
        <ActionButton className="pcbWide" onClick={download} disabled={busy}>
          <Icon name="download" />
          {hasWebGL ? "Download high-res PNG" : "Download 2D PNG"}
        </ActionButton>
        {status && (
          <p className="pcbFeedback" role="status">
            {status}
          </p>
        )}
      </div>
    </dialog>
  );
}
