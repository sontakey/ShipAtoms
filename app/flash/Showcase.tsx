"use client";
import {
  rememberBoard,
  useRememberBoard,
  storageNote,
} from "@/components/BoardMemory";
import { useState, useEffect, useRef } from "react";
import { DetailLayout, SectionHeading } from "@/components/LibraryKit";
import { FilterSelect } from "@/components/Filters";
import { ActionButton, ActionLink, HardwareThumb } from "@/components/ShellKit";
import { Purchase } from "@/components/Purchase";
import { useBrowseState } from "@/components/useBrowseState";
import { appPath, methods, projects, type AppMedia, type Entry } from "@/lib/flash";
import type { Board } from "@/lib/flash-boards";
import { Installer, PlayIcon } from "./Flash";

function Player({ item }: { item: AppMedia }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const { image, alt, video, youtube, motion } = item;
  if (failed) return <a href={item.source}>Open the demo at its source</a>;
  if (playing && youtube)
    return (
      <iframe
        title={alt}
        src={
          "https://www.youtube-nocookie.com/embed/" +
          youtube +
          "?autoplay=1&playsinline=1&rel=0"
        }
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  if (playing && video)
    return (
      <video
        src={video}
        poster={image}
        controls
        autoPlay
        playsInline
        aria-label={alt}
        onError={() => setFailed(true)}
      />
    );
  if (motion || video || youtube)
    return (
      <button
        type="button"
        onClick={() => setPlaying(!playing)}
        aria-label={playing ? "Stop animation" : "Play demo"}
      >
        <img fetchPriority="high" src={playing ? motion : image} alt={alt} />
        {playing ? (
          <span className="stop-motion">Stop</span>
        ) : (
          <span className="play-demo">
            <PlayIcon />
          </span>
        )}
      </button>
    );
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={"Enlarge image · " + alt}
        onClick={() => dialog.current?.showModal()}
      >
        <img fetchPriority="high" src={image} alt={alt} />
      </button>
      <dialog className="gallery-zoom" ref={dialog} aria-label={alt}>
        <img loading="lazy" src={image} alt={alt} />
        <form method="dialog">
          <a href={image} target="_blank" rel="noopener">
            Open full image
          </a>
          <ActionButton type="submit">Close</ActionButton>
        </form>
      </dialog>
    </>
  );
}

function Gallery({
  items,
  multiple,
  rendered,
}: {
  items: AppMedia[];
  multiple: boolean;
  rendered?: boolean;
}) {
  const [active, setActive] = useState(rendered ? 1 : 0);
  const item = items[active];
  return (
    <figure
      id="gallery"
      className={rendered ? "pixel-gallery" : undefined}
      aria-label="Firmware media"
    >
      <div className="demo-stage" data-screen={rendered && active === 1}>
        <Player key={item.image} item={item} />
      </div>
      {items.length > 1 && (
        <div
          className="demo-strip"
          role="group"
          aria-label="Choose an image or demo"
        >
          {items.map((m, i) => {
            const type = rendered
              ? ["Board", "Screen", "Games"][i]
              : m.youtube || m.video
                ? "Video"
                : m.motion
                  ? "Animation"
                  : "Photo";
            return (
              <button
                key={m.image}
                type="button"
                aria-label={type + " " + (i + 1) + " · " + m.alt}
                aria-pressed={active === i}
                onClick={() => setActive(i)}
                onKeyDown={(event) => {
                  const next: Record<string, number> = {
                    ArrowLeft: (i + items.length - 1) % items.length,
                    ArrowRight: (i + 1) % items.length,
                    Home: 0,
                    End: items.length - 1,
                  };
                  if (!Object.hasOwn(next, event.key)) return;
                  event.preventDefault();
                  const index = next[event.key];
                  setActive(index);
                  (
                    event.currentTarget.parentElement!.children[
                      index
                    ] as HTMLButtonElement
                  ).focus();
                }}
              >
                <img src={m.thumb ?? m.image} loading="lazy" alt="" />
                {type !== "Photo" && <span>{type}</span>}
              </button>
            );
          })}
        </div>
      )}
      <figcaption aria-live="polite">
        <span>
          {rendered && active === 1
            ? "Simulated inputs · Select to enlarge"
            : item.alt}
          {multiple && " · Example hardware may vary"}
        </span>
        <a href={item.page ?? item.source} target="_blank" rel="noopener">
          {item.credit} · Source
        </a>
      </figcaption>
    </figure>
  );
}

export function Showcase({
  boards,
  entries,
}: {
  boards: Board[];
  entries: Entry[];
}) {
  const p = projects[entries[0].project];
  const [state, change] = useBrowseState({ board: "", variant: "" });
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [target, setTarget] = useState<{ entry: Entry; board: Board }>();
  const board =
    boards.find((b) => b.slug === (state.board || entries[0].board)) ??
    boards[0];
  const builds = entries.filter((e) => e.board === board.slug);
  const entry = builds.find((e) => e.variant === state.variant) ?? builds[0];
  const chooseVariant = builds.length > 1 && !state.variant;
  const invalid =
    (state.board && state.board !== board.slug) ||
    (state.variant && state.variant !== entry.variant);
  const limited = useRememberBoard(
    ready &&
      !invalid &&
      (state.board || state.variant || boards.length === 1 || target)
      ? board.slug
      : undefined,
    chooseVariant ? undefined : appPath(p, entry),
  );
  const media = p.media ?? [
    {
      image: board.image,
      alt: "Official board photo · " + board.name,
      credit: board.brand,
      source: board.source,
    },
  ];
  return (
    <>
      <DetailLayout
        aside={
          <div id="install">
            <SectionHeading>Installation</SectionHeading>
            {boards.length > 1 && (
              <label>
                Supported board
                <FilterSelect
                  label="Supported board"
                  value={board.slug}
                  options={Object.fromEntries(
                    boards.map((b) => [b.slug, b.name]),
                  )}
                  onSelect={(board) => change({ board, variant: "" })}
                />
              </label>
            )}
            {builds.length > 1 && (
              <label>
                Display controller
                <FilterSelect
                  label="Display controller"
                  placeholder="Choose your controller"
                  value={state.variant}
                  options={builds.map((e) => e.variant!)}
                  onSelect={(variant) => change({ variant })}
                />
              </label>
            )}
            {limited && <small role="status">{storageNote}</small>}
            <a className="selected-board" href={"/flash/" + board.slug}>
              <HardwareThumb src={board.image} wide />
              <span>
                <small>
                  {board.brand} · {board.chip}
                </small>
                {board.name}
              </span>
            </a>
            {p.collection && entry.mode === "direct" ? (
              <p>
                Built by ShipAtoms from the pinned {p.creator} source at{" "}
                <a href={entry.url}>{p.commit?.slice(0, 12)}</a>. Verify the
                1.8-inch panel and 16 MB flash before connecting.
              </p>
            ) : (
              <p>{board.note}</p>
            )}
            {!chooseVariant && entry.warning && (
              <p>
                <strong>{entry.warning}</strong>
              </p>
            )}
            {!invalid && !chooseVariant && entry.asset && (
              <p>
                Release file
                <br />
                <code>{entry.asset}</code>
              </p>
            )}
            {invalid ? (
              <>
                <p role="alert">
                  This board or variant is unavailable for this app.
                </p>
                <ActionButton
                  onClick={() => change({ board: board.slug, variant: "" })}
                >
                  Use the board shown
                </ActionButton>
              </>
            ) : chooseVariant ? (
              <p>
                Check the controller on your panel before selecting a build. USB
                detection only identifies the chip.
              </p>
            ) : entry.mode === "direct" ? (
              <ActionButton
                primary
                disabled={!ready}
                onClick={() => setTarget({ board, entry })}
              >
                Flash in browser
              </ActionButton>
            ) : (
              <ActionLink
                primary
                href={entry.url}
                onClick={() => rememberBoard(board.slug, appPath(p, entry))}
              >
                {methods[entry.mode]}
              </ActionLink>
            )}
            {!invalid && !chooseVariant && entry.evidence && (
              <div className="build-sources">
                {entry.mode === "direct" && (
                  <a href={entry.url}>
                    {p.collection ? "Pinned source" : "Release"}
                  </a>
                )}
                <a href={entry.evidence}>
                  {entry.mode === "direct"
                    ? p.collection
                      ? "Flash manifest"
                      : "Check flash layout"
                    : "Compatibility notes"}
                </a>
              </div>
            )}
            <Purchase
              flashHub
              boards={[{ ...board, slug: board.product ?? board.slug }]}
            />
          </div>
        }
      >
        <Gallery
          rendered={p.collection === "app-pixels"}
          items={media}
          multiple={!!p.media && boards.length > 1}
        />
      </DetailLayout>
      {target && <Installer {...target} close={() => setTarget(undefined)} />}
    </>
  );
}
