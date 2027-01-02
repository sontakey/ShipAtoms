"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { FilterChips } from "@/components/Filters";
import { useBrowseState } from "@/components/useBrowseState";
import { PcbIcon } from "@/components/PcbIcon";
import {
  categories,
  originalMovie,
  originalPath,
  originalTitle,
} from "@/lib/pcb-art-studio/originals";
import type { Print } from "@/lib/pcb-art-studio/prints";
import PrintImage from "./PrintImage";

const LiveBoard = dynamic(() => import("./LiveBoard"), { ssr: false });
type Selection = (typeof categories)[number];

function ArtCard({
  work,
  eager,
  active,
  play,
}: {
  work: Print;
  eager: boolean;
  active: boolean;
  play: (value: boolean) => void;
}) {
  const { item } = work;
  const card = useRef<HTMLElement>(null);
  const [loaded, show] = useState(false);
  const [error, fail] = useState(false);
  useEffect(() => {
    if (!active) {
      show(false);
      return;
    }
    const target = card.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) play(false);
    });
    observer.observe(target);
    const stop = () => {
      if (document.hidden) play(false);
    };
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const quiet = () => {
      if (preference.matches) play(false);
    };
    document.addEventListener("visibilitychange", stop);
    preference.addEventListener("change", quiet);
    return () => {
      document.removeEventListener("visibilitychange", stop);
      preference.removeEventListener("change", quiet);
      observer.disconnect();
    };
  }, [active, play]);

  return (
    <article
      ref={card}
      className="artCard"
      data-slug={item.slug}
      onPointerEnter={(e) => {
        if (
          e.pointerType === "mouse" &&
          !error &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches &&
          !(navigator as Navigator & { connection?: { saveData?: boolean } })
            .connection?.saveData
        )
          play(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") play(false);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) play(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") play(false);
      }}
    >
      <a href={originalPath(item)}>
        <div className="artMat" data-tone={item.tone} data-motion={active}>
          <PrintImage work={work} eager={eager} />
          {active &&
            (item.archive ? (
              <video
                aria-hidden="true"
                data-playing={loaded}
                src={originalMovie(item)}
                preload="none"
                autoPlay
                muted
                playsInline
                disablePictureInPicture
                onPlaying={() => show(true)}
                onEnded={() => play(false)}
                onError={() => {
                  fail(true);
                  play(false);
                }}
              />
            ) : (
              <LiveBoard card work={work} onStop={() => play(false)} />
            ))}
        </div>
        <div className="artCaption">
          <h2>
            {item.name}
            {item.edition && <span> · {item.edition}</span>}
          </h2>
          <PcbIcon name="external" />
        </div>
        <p className="artSpec">
          {work.label}
          {item.archive?.mask === "Blue" && (
            <>
              {" "}
              · <span>Blue shown</span>
            </>
          )}
        </p>
      </a>
      {!error && (
        <button
          type="button"
          className="artPlay"
          aria-pressed={active}
          aria-label={
            (active ? "Stop" : "Play") +
            " light sweep for " +
            originalTitle(item)
          }
          onClick={() => play(!active)}
        >
          <PcbIcon name={active ? "pause" : "tilt"} size={21} />
        </button>
      )}
    </article>
  );
}

export default function Gallery({ works }: { works: Print[] }) {
  const [filters, change] = useBrowseState({ category: "All" });
  const [active, setActive] = useState("");
  const category: Selection =
    categories.find((c) => c === filters.category) ?? "All";
  const filtered = works.filter(
    ({ item }) => category === "All" || item.categories.includes(category),
  );
  return (
    <div className="artGallery">
      <FilterChips
        label="Board categories"
        value={category}
        options={[...categories]}
        onSelect={(category) => {
          setActive("");
          change({ category });
        }}
      >
        <span aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "design" : "designs"}
        </span>
      </FilterChips>
      <div className="artGrid">
        {filtered.map((work, index) => (
          <ArtCard
            key={work.item.slug}
            work={work}
            eager={index < 3}
            active={active === work.item.slug}
            play={(start) =>
              setActive((current) =>
                start
                  ? work.item.slug
                  : current === work.item.slug
                    ? ""
                    : current,
              )
            }
          />
        ))}
      </div>
    </div>
  );
}
