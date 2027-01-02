import type { Print } from "@/lib/pcb-art-studio/prints";

export default function PrintImage({
  work,
  hero = false,
  eager = false,
}: {
  work: Print;
  hero?: boolean;
  eager?: boolean;
}) {
  return (
    <img
      className="artPrint"
      data-landmark={!!work.item.archive}
      src={hero ? work.front : work.small}
      srcSet={work.srcSet}
      sizes={
        hero
          ? "(max-width: 800px) 90vw, 54vw"
          : "(max-width: 600px) 85vw, (max-width: 960px) 42vw, 30vw"
      }
      width={work.item.archive ? work.w : 1344}
      height={work.item.archive ? work.h : 1050}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={hero && eager ? "high" : "auto"}
      decoding="async"
      alt={work.alt}
    />
  );
}
