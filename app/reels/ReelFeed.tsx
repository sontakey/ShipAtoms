"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { Bookmark } from "@/components/Bookmark";
import {
  key as workbenchKey,
  read as readWorkbench,
  toggleSaved as toggleWorkbenchSaved,
} from "@/lib/workbench";
import type { ReelItem, ReelSort, ReelsPageResult } from "@/lib/reels";
import { DemoPhotos } from "@/components/DemoPhotos";
import s from "./reels.module.css";

const REEL_SAVES_KEY = "shipatoms-saved-reels-v1";
const PREFETCH_THRESHOLD = 6;
const VIRTUAL_WINDOW = 3;

const SORT_OPTIONS: { id: ReelSort; label: string }[] = [
  { id: "hot", label: "For you" },
  { id: "newest", label: "Newest" },
  { id: "popular", label: "Most popular" },
];

type SortBucket = {
  items: ReelItem[];
  nextCursor: number | null;
  total: number;
};

function readReelSaves(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(REEL_SAVES_KEY) || "[]");
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function XLogo() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function SoundIcon({ muted }: { muted: boolean }) {
  return muted ? (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H2v6h4l5 4V5Z" />
      <path d="m22 9-6 6" />
      <path d="m16 9 6 6" />
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H2v6h4l5 4V5Z" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
      <path d="m16 6-4-4-4 4" />
      <path d="M12 2v13" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.14v14l11-7-11-7Z" />
    </svg>
  );
}

function ChevronIcon({ dir }: { dir: "up" | "down" | "left" }) {
  const d =
    dir === "up"
      ? "m18 15-6-6-6 6"
      : dir === "down"
        ? "m6 9 6 6 6-6"
        : "m15 18-6-6 6-6";
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

type SlideProps = {
  reel: ReelItem;
  index: number;
  total: number;
  useH1: boolean;
  isActive: boolean;
  isNext: boolean;
  hydrated: boolean;
  muted: boolean;
  autoPlayAllowed: boolean;
  saved: boolean;
  copied: boolean;
  soundFlash: string | null;
  onToggleSound: () => void;
  onToggleSave: () => void;
  onShare: () => void;
};

function ReelSlide({
  reel,
  index,
  total,
  useH1,
  isActive,
  isNext,
  hydrated,
  muted,
  autoPlayAllowed,
  saved,
  copied,
  soundFlash,
  onToggleSound,
  onToggleSave,
  onShare,
}: SlideProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const completedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [manualPlay, setManualPlay] = useState(false);
  const [paused, setPaused] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const [failed, setFailed] = useState(false);

  const shouldMountVideo = hydrated && (isActive || isNext) && !failed && !reel.photos?.length;
  const shouldPlay = isActive && (autoPlayAllowed || manualPlay) && !paused;

  useEffect(() => {
    if (!isActive) {
      setManualPlay(false);
      setPaused(false);
      completedRef.current = false;
    }
  }, [isActive]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = muted;
    if (shouldPlay) {
      void v.play().catch(() => {
        if (isActive) setManualPlay(false);
      });
    } else {
      v.pause();
    }
  }, [shouldPlay, muted, isActive, useFallback]);

  const handleStageClick = () => {
    if (!autoPlayAllowed && !manualPlay) {
      setManualPlay(true);
      setPaused(false);
      return;
    }
    if (paused) {
      setPaused(false);
      return;
    }
    onToggleSound();
  };

  const Heading = useH1 ? "h1" : "h2";
  const src = useFallback ? reel.videoFallbackUrl : reel.videoUrl;

  return (
    <article
      className={s.slide}
      data-orientation={reel.orientation}
    >
      <div className={s.topBar}>
        <div className={s.topLeft}>
          <a className={s.backLink} href="/demos">
            <ChevronIcon dir="left" />
            <span>Demos</span>
          </a>
        </div>
        <div className={s.topMeta}>
          {reel.isNewToday && (
            <span className={s.newBadge}>
              <span className={s.newDot} aria-hidden="true" />
              New today
            </span>
          )}
          <span className={s.counter}>
            {index + 1} / {total}
          </span>
        </div>
      </div>

      <div className={s.mediaStage} onClick={handleStageClick}>
        <div
          className={reel.orientation === "portrait" ? s.framePortrait : s.frameBoxed}
          style={
            reel.orientation === "portrait"
              ? undefined
              : { aspectRatio: reel.width + " / " + reel.height }
          }
        >
          {reel.photos?.length ? (
            <DemoPhotos photos={reel.photos} title={reel.title} reel />
          ) : (
          <picture>
            <source srcSet={reel.posterWebp} type="image/webp" />
            <img
              className={s.poster}
              src={reel.poster}
              alt={reel.title}
              width={reel.width}
              height={reel.height}
              loading={index === 0 ? "eager" : "lazy"}
              decoding={index === 0 ? "sync" : "async"}
              fetchPriority={index === 0 ? "high" : "auto"}
            />
          </picture>
          )}
          {shouldMountVideo && (
            <video
              ref={videoRef}
              className={s.video}
              src={src}
              poster={reel.posterWebp}
              aria-label={reel.title}
              preload={isActive ? "auto" : "metadata"}
              muted={muted}
              playsInline
              data-ready={ready}
              onLoadedData={() => setReady(true)}
              onPlaying={() => setReady(true)}
              onEnded={() => {
                if (!completedRef.current) {
                  completedRef.current = true;
                  track("reel_complete", { index, id: reel.id });
                }
                const v = videoRef.current;
                if (v && isActive && !paused) {
                  v.currentTime = 0;
                  void v.play().catch(() => {});
                }
              }}
              onError={() => {
                if (!useFallback && reel.videoFallbackUrl && reel.videoFallbackUrl !== reel.videoUrl) {
                  setUseFallback(true);
                } else {
                  setFailed(true);
                  setReady(false);
                }
              }}
            />
          )}
        </div>

        {isActive && !reel.photos?.length && ((!autoPlayAllowed && !manualPlay) || paused) && !failed && (
          <button
            type="button"
            className={s.centerBtn}
            aria-label={"Play " + reel.title}
            onClick={(e) => {
              e.stopPropagation();
              setManualPlay(true);
              setPaused(false);
            }}
          >
            <PlayIcon />
          </button>
        )}

        {isActive && soundFlash && (
          <div className={s.soundToast} role="status" aria-live="polite">
            <SoundIcon muted={muted} />
            <span>{soundFlash}</span>
          </div>
        )}
      </div>

      <div className={s.scrim}>
        {reel.chips.length > 0 && (
          <div className={s.chips}>
            {reel.chips.map((c) => (
              <a key={c.href} className={s.chip} href={c.href}>
                {c.label}
              </a>
            ))}
          </div>
        )}
        <Heading className={s.title}>{reel.title}</Heading>
        <p className={s.summary}>{reel.summary}</p>
        <div className={s.creatorRow}>
          <a
            className={s.creatorName}
            href={reel.creatorUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {reel.creatorName} @{reel.creatorHandle}
          </a>
          <a
            className={s.watchX}
            href={reel.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <XLogo />
            <span>{reel.photos?.length ? "View on X" : "Watch on X"}</span>
          </a>
        </div>
        <div className={s.ctaRow}>
          <a
            className={s.buildBtn}
            href={reel.primaryBuild.href}
            onClick={() =>
              track("reel_build_click", {
                id: reel.id,
                link_url: reel.primaryBuild.href,
              })
            }
          >
            <span>{reel.primaryBuild.label}</span>
          </a>
          <a className={s.permalink} href={"/reels/" + reel.id}>
            Link
          </a>
        </div>
      </div>

      <div className={s.rail} aria-label={reel.photos?.length ? "Photo actions" : "Clip actions"}>
        {!reel.photos?.length && (
        <div className={s.railItem}>
          <button
            type="button"
            className={s.railBtn}
            data-active={!muted}
            aria-label={muted ? "Turn sound on" : "Mute sound"}
            aria-pressed={!muted}
            onClick={onToggleSound}
          >
            <SoundIcon muted={muted} />
          </button>
          <span className={s.railLabel}>{muted ? "Muted" : "Sound"}</span>
        </div>
        )}

        <div className={s.railItem}>
          <button
            type="button"
            className={s.railBtn}
            data-active={saved}
            aria-label={saved ? "Remove from saved" : "Save project"}
            aria-pressed={saved}
            onClick={onToggleSave}
          >
            <Bookmark saved={saved} />
          </button>
          <span className={s.railLabel}>{saved ? "Saved" : "Save"}</span>
        </div>

        <div className={s.railItem}>
          <button
            type="button"
            className={s.railBtn}
            data-active={copied}
            aria-label={"Share " + reel.title}
            onClick={onShare}
          >
            <ShareIcon />
          </button>
          <span className={s.railLabel}>{copied ? "Copied" : "Share"}</span>
        </div>
      </div>
    </article>
  );
}

export function ReelFeed({
  reels: initialReels,
  initialId,
  totalCount,
  initialNextCursor = null,
}: {
  reels: ReelItem[];
  initialId?: string;
  totalCount?: number;
  initialNextCursor?: number | null;
}) {
  const initialTotal = totalCount ?? initialReels.length;
  const [sort, setSort] = useState<ReelSort>("hot");
  const [items, setItems] = useState<ReelItem[]>(initialReels);
  const [nextCursor, setNextCursor] = useState<number | null>(initialNextCursor);
  const [total, setTotal] = useState<number>(initialTotal);
  const [loadingSort, setLoadingSort] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [muted, setMuted] = useState(true);
  const [autoPlayAllowed, setAutoPlayAllowed] = useState(true);
  const [savedProjects, setSavedProjects] = useState<string[]>([]);
  const [savedReels, setSavedReels] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [soundFlash, setSoundFlash] = useState<string | null>(null);

  const feedRef = useRef<HTMLDivElement>(null);
  const viewedRef = useRef<Set<string>>(new Set());
  const flashTimer = useRef<number | null>(null);
  const loadingMoreRef = useRef(false);
  const sortRef = useRef<ReelSort>("hot");
  const cacheRef = useRef<Map<ReelSort, SortBucket>>(
    new Map([
      [
        "hot",
        {
          items: initialReels,
          nextCursor: initialNextCursor,
          total: initialTotal,
        },
      ],
    ]),
  );

  const fetchMore = useCallback(
    async (targetSort: ReelSort, cursor: number) => {
      if (loadingMoreRef.current) return;
      loadingMoreRef.current = true;
      try {
        const params = new URLSearchParams({
          sort: targetSort,
          cursor: String(cursor),
          limit: "24",
        });
        if (initialId && targetSort === "hot") {
          params.set("exclude", initialId);
        }
        const res = await fetch("/api/reels?" + params.toString());
        if (!res.ok) return;
        const data = (await res.json()) as ReelsPageResult;
        if (sortRef.current !== targetSort) return;

        setItems((prev) => {
          const seen = new Set(prev.map((x) => x.id));
          const fresh = data.items.filter((x) => !seen.has(x.id));
          const merged = [...prev, ...fresh];
          const nextTotal =
            initialId && targetSort === "hot" ? data.total + 1 : data.total;
          cacheRef.current.set(targetSort, {
            items: merged,
            nextCursor: data.nextCursor,
            total: nextTotal,
          });
          setTotal(nextTotal);
          return merged;
        });
        setNextCursor(data.nextCursor);
      } catch {
        /* Network error - user can keep scrolling existing clips */
      } finally {
        loadingMoreRef.current = false;
      }
    },
    [initialId],
  );

  const handleSortChange = useCallback(
    async (nextSort: ReelSort, syncUrl = true) => {
      if (nextSort === sortRef.current) return;
      sortRef.current = nextSort;
      setSort(nextSort);
      setActiveIndex(0);

      if (syncUrl && !initialId) {
        try {
          const url = new URL(window.location.href);
          if (nextSort === "hot") url.searchParams.delete("sort");
          else url.searchParams.set("sort", nextSort);
          window.history.replaceState(null, "", url.pathname + url.search);
        } catch {
          /* History API blocked */
        }
      }

      track("reel_sort", { sort: nextSort });

      const cached = cacheRef.current.get(nextSort);
      if (cached) {
        setItems(cached.items);
        setNextCursor(cached.nextCursor);
        setTotal(cached.total);
        feedRef.current?.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        return;
      }

      setLoadingSort(true);
      try {
        const params = new URLSearchParams({
          sort: nextSort,
          cursor: "0",
          limit: "24",
        });
        const res = await fetch("/api/reels?" + params.toString());
        if (!res.ok) return;
        const data = (await res.json()) as ReelsPageResult;
        if (sortRef.current !== nextSort) return;
        cacheRef.current.set(nextSort, {
          items: data.items,
          nextCursor: data.nextCursor,
          total: data.total,
        });
        setItems(data.items);
        setNextCursor(data.nextCursor);
        setTotal(data.total);
        feedRef.current?.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      } catch {
        /* Keep previous feed on error */
      } finally {
        if (sortRef.current === nextSort) setLoadingSort(false);
      }
    },
    [initialId],
  );

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const saveData = Boolean(conn?.saveData);
    setAutoPlayAllowed(!reduced && !saveData);

    try {
      setSavedProjects(readWorkbench(localStorage.getItem(workbenchKey)).saved);
      setSavedReels(readReelSaves());
      if (!initialId) {
        const qsSort = new URLSearchParams(window.location.search).get("sort");
        if (qsSort === "newest" || qsSort === "popular") {
          void handleSortChange(qsSort, false);
        }
      }
    } catch {
      /* Storage unavailable */
    }

    const timer = window.setTimeout(() => setHydrated(true), 350);
    return () => window.clearTimeout(timer);
  }, [initialId, handleSortChange]);

  useEffect(() => {
    const root = feedRef.current;
    if (!root) return;
    const slots = root.querySelectorAll<HTMLElement>("[data-reel-index]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idx = Number(entry.target.getAttribute("data-reel-index"));
            if (Number.isInteger(idx)) setActiveIndex(idx);
          }
        }
      },
      { root, threshold: [0.6, 0.85] },
    );
    slots.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  // Prefetch next chunk smoothly when approaching end of loaded items
  useEffect(() => {
    if (nextCursor === null) return;
    if (items.length - activeIndex <= PREFETCH_THRESHOLD) {
      void fetchMore(sort, nextCursor);
    }
  }, [activeIndex, items.length, nextCursor, sort, fetchMore]);

  useEffect(() => {
    const current = items[activeIndex];
    if (!current) return;
    if (!viewedRef.current.has(current.id)) {
      viewedRef.current.add(current.id);
      track("reel_view", {
        index: activeIndex,
        id: current.id,
      });
    }
  }, [activeIndex, items, sort]);

  const scrollToIndex = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(items.length - 1, target));
      const el = feedRef.current?.querySelector<HTMLElement>(
        `[data-reel-index="${clamped}"]`,
      );
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [items.length],
  );

  const toggleSound = useCallback(() => {
    setMuted((prev) => {
      const nextMuted = !prev;
      const current = items[activeIndex];
      if (!nextMuted && current) {
        track("reel_sound_on", { index: activeIndex, id: current.id });
      }
      setSoundFlash(nextMuted ? "Muted" : "Sound on");
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
      flashTimer.current = window.setTimeout(() => setSoundFlash(null), 950);
      return nextMuted;
    });
  }, [activeIndex, items]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        scrollToIndex(activeIndex + 1);
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        scrollToIndex(activeIndex - 1);
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        toggleSound();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, scrollToIndex, toggleSound]);

  const toggleSave = useCallback((reel: ReelItem) => {
    try {
      if (reel.savePath) {
        const cur = readWorkbench(localStorage.getItem(workbenchKey));
        const wasSaved = cur.saved.includes(reel.savePath);
        const next = toggleWorkbenchSaved(cur, reel.savePath);
        localStorage.setItem(workbenchKey, JSON.stringify(next));
        setSavedProjects(next.saved);
        track(wasSaved ? "unsave_project" : "save_project", {
          project_slug: reel.savePath.slice(10),
          placement: "reels",
        });
      } else {
        const cur = readReelSaves();
        const next = cur.includes(reel.id)
          ? cur.filter((x) => x !== reel.id)
          : [...cur, reel.id];
        localStorage.setItem(REEL_SAVES_KEY, JSON.stringify(next));
        setSavedReels(next);
      }
    } catch {
      /* Storage blocked */
    }
  }, []);

  const shareReel = useCallback(async (reel: ReelItem) => {
    const shareUrl = "https://shipatoms.com/reels/" + reel.id;
    const shareData = {
      title: reel.title + " | ShipAtoms Reels",
      text: reel.summary + " - by @" + reel.creatorHandle,
      url: shareUrl,
    };
    try {
      if (typeof navigator.share === "function") {
        await navigator.share(shareData);
        track("reel_share", { id: reel.id, method: "web_share" });
        return;
      }
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(reel.id);
      track("reel_share", { id: reel.id, method: "clipboard" });
      window.setTimeout(() => setCopiedId((cur) => (cur === reel.id ? null : cur)), 1600);
    } catch {
      /* Clipboard blocked */
    }
  }, []);

  return (
    <div className={s.shell}>
      {/* X rejects cross-site referrers on MP4 requests. */}
      <meta name="referrer" content="same-origin" />
      {!initialId && <h1 className="sr-only">Hardware demo reels</h1>}
      <div className={s.stageWrap}>
        <div className={s.feedFrame}>
          <div
            className={s.sortDock}
            role="tablist"
            aria-label="Sort reels"
            data-loading={loadingSort ? "true" : "false"}
          >
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={sort === opt.id}
                className={s.sortPill}
                data-active={sort === opt.id}
                onClick={() => void handleSortChange(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div
            ref={feedRef}
            className={s.feed}
            role="feed"
            aria-label="Hardware demo reels"
            aria-busy={loadingSort}
          >
            {items.map((reel, i) => {
              const inWindow = Math.abs(i - activeIndex) <= VIRTUAL_WINDOW;
              const isSaved = reel.savePath
                ? savedProjects.includes(reel.savePath)
                : savedReels.includes(reel.id);
              return (
                <div
                  key={reel.id}
                  className={s.slideSlot}
                  data-reel-index={i}
                  data-reel-id={reel.id}
                >
                  {inWindow ? (
                    <ReelSlide
                      reel={reel}
                      index={i}
                      total={total}
                      useH1={Boolean(initialId) && i === 0}
                      isActive={i === activeIndex}
                      isNext={i === activeIndex + 1}
                      hydrated={hydrated}
                      muted={muted}
                      autoPlayAllowed={autoPlayAllowed}
                      saved={isSaved}
                      copied={copiedId === reel.id}
                      soundFlash={i === activeIndex ? soundFlash : null}
                      onToggleSound={toggleSound}
                      onToggleSave={() => toggleSave(reel)}
                      onShare={() => void shareReel(reel)}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <nav className={s.deskNav} aria-label="Reel navigation">
          <button
            type="button"
            className={s.deskBtn}
            disabled={activeIndex <= 0}
            aria-label="Previous clip"
            onClick={() => scrollToIndex(activeIndex - 1)}
          >
            <ChevronIcon dir="up" />
          </button>
          <button
            type="button"
            className={s.deskBtn}
            disabled={activeIndex >= items.length - 1 && nextCursor === null}
            aria-label="Next clip"
            onClick={() => scrollToIndex(activeIndex + 1)}
          >
            <ChevronIcon dir="down" />
          </button>
          <span className={s.deskHint}>Swipe or keys</span>
        </nav>
      </div>
    </div>
  );
}
