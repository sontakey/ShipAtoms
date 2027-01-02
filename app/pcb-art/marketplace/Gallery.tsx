"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { FilterChips } from "@/components/Filters";
import { useBrowseState } from "@/components/useBrowseState";
import { PcbIcon } from "@/components/PcbIcon";
import {
  categories,
  zodiacSet,
  setEstimate,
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
          !item.render &&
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
            (item.sweep ? (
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
          {item.archive?.mask === "Blue" && work.mask !== "Blue" && (
            <>
              {" "}
              · <span>Blue shown</span>
            </>
          )}
        </p>
      </a>
      {!error && !item.render && (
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
  const showCards = category === "All" || category === "Trading cards";
  const rest = filtered.filter(
    (w) => !zodiacSet.some((slot) => slot.item?.slug === w.item.slug),
  );
  function print(work: Print) {
    return (
      <ArtCard
        key={work.item.slug}
        work={work}
        eager={false}
        active={active === work.item.slug}
        play={(start) =>
          setActive((current) =>
            start ? work.item.slug : current === work.item.slug ? "" : current,
          )
        }
      />
    );
  }
  return (
    <div className="artGallery" id="designs">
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
      {showCards && (
        <section className="artAlbum" aria-labelledby="zodiac">
          <div className="artAlbumHead">
            <h2 id="zodiac">Zodiac Card Set</h2>
            <span>12 cards · 63 × 88 mm</span>
          </div>
          <div className="artGrid">
            {zodiacSet
              .map((slot, i) => ({ ...slot, i }))
              .sort((a, b) => Number(!!b.item) - Number(!!a.item))
              .map(({ animal, item, i }) => {
                const work = filtered.find((w) => w.item.slug === item?.slug);
                return (
                  <div key={animal} className="artSlot">
                    <div className="artNumber">
                      Card {String(i + 1).padStart(2, "0")}
                    </div>
                    {work ? (
                      print(work)
                    ) : (
                      <div className="artUpcoming">
                        {animal}
                        <span>Coming soon</span>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
          {setEstimate(5) && setEstimate(50) && (
            <details className="artSetCost">
              <summary>What would the full set cost?</summary>
              <p>
                Upload each design separately. JLCPCB estimates come to{" "}
                {setEstimate(5)} for five of each card or {setEstimate(50)} for
                50 of each.
              </p>
              <p>
                These are tscircuit estimates for bare boards. Allow for color
                fees, shipping and taxes.
              </p>
            </details>
          )}
        </section>
      )}
      {rest.length > 0 && (
        <>
          {showCards && <h2 className="artMore">More from ShipAtoms</h2>}
          <div className="artGrid">{rest.map(print)}</div>
        </>
      )}
    </div>
  );
}
