"use client";
import { useRef, useState } from "react";
import type { Demo } from "@/lib/demos";
import s from "./Demos.module.css";

type Widgets = {
  createTweet: (
    id: string,
    node: HTMLElement,
    options: Record<string, string>,
  ) => Promise<HTMLElement | undefined>;
};
let pending: Promise<Widgets> | undefined;
function loadWidgets() {
  return (pending ??= new Promise<Widgets>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://platform.twitter.com/widgets.js";
    script.async = true;
    script.onload = () => {
      const api = (window as Window & { twttr?: { widgets?: Widgets } }).twttr;
      if (api?.widgets) resolve(api.widgets);
      else reject();
    };
    script.onerror = () => reject();
    document.head.append(script);
  }).catch((error) => {
    pending = undefined;
    throw error;
  }));
}

function Watch({ demo: d }: { demo: Demo }) {
  return (
    <a
      className={s.watch}
      href={d.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      Watch on X{" "}
      <svg
        aria-hidden="true"
        width="14"
        height="14"
        viewBox="0 0 16 16"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.6"
      >
        <path d="M3 13 13 3M4 3h9v9" />
      </svg>
    </a>
  );
}
export function DemoCard({ demo: d }: { demo: Demo }) {
  const dialog = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("");
  async function play() {
    const target = document.createElement("div");
    host.current!.replaceChildren(target);
    dialog.current!.showModal();
    setStatus("Loading the original post…");
    const fail = () => {
      if (target.isConnected)
        setStatus("Post unavailable here. Watch on X to open the video.");
    };
    const timer = setTimeout(fail, 12000);
    try {
      const widgets = await loadWidgets();
      if (!target.isConnected) return;
      const tweet = await widgets.createTweet(d.postId, target, {
        theme: document.documentElement.dataset.theme || "light",
        conversation: "none",
        dnt: "true",
      });
      if (!tweet) fail();
      else if (target.isConnected) setStatus("");
    } catch {
      fail();
    } finally {
      clearTimeout(timer);
    }
  }
  const portrait = d.height > d.width;
  return (
    <article className={s.card}>
      <button
        type="button"
        className={s.media}
        data-play-position={d.playPosition}
        ref={trigger}
        onClick={play}
        aria-label={"Play " + d.title}
        aria-haspopup="dialog"
      >
        {portrait && (
          <img
            className={s.blur}
            loading="lazy"
            src={d.poster}
            alt=""
            width={d.width}
            height={d.height}
          />
        )}
        <img
          loading="lazy"
          src={d.poster}
          alt=""
          width={d.width}
          height={d.height}
          style={{ objectFit: portrait ? "contain" : "cover" }}
        />
        <span className={s.tag}>X Demo</span>
        <svg className={s.play} aria-hidden="true" viewBox="0 0 48 48">
          <path fill="currentColor" d="M19 14 35 24 19 34Z" />
        </svg>
        <span className={s.duration}>
          {Math.floor(d.durationSec / 60)}:
          {String(d.durationSec % 60).padStart(2, "0")}
        </span>
      </button>
      <div className={s.copy}>
        <h3>{d.title}</h3>
        <p>{d.summary}</p>
        {d.resources.length > 0 && (
          <div className={s.resources}>
            {d.resources.map((r) => (
              <a href={r.href} key={r.href}>
                {r.name}
              </a>
            ))}
          </div>
        )}
      </div>
      <div className={s.credit}>
        <a href={d.creatorUrl} target="_blank" rel="noopener noreferrer">
          {d.creatorName} · @{d.creatorHandle}
        </a>
        <Watch demo={d} />
      </div>
      <dialog
        className={s.dialog}
        ref={dialog}
        aria-label={d.title}
        onClose={() => {
          host.current?.replaceChildren();
          trigger.current?.focus();
        }}
      >
        <div className={s.bar}>
          <Watch demo={d} />
          <button type="button" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
        <strong>{d.title}</strong>
        <p>{d.detail || d.summary}</p>
        <div role="status">{status}</div>
        <div ref={host} />
      </dialog>
    </article>
  );
}
