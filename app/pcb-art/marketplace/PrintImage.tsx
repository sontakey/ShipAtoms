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
  const original = !!(work.item.archive || work.item.render);
  return (
    <img
      className="artPrint"
      data-landmark={original}
      src={hero ? work.front : work.small}
      srcSet={work.srcSet}
      sizes={
        hero
          ? "(max-width: 800px) 90vw, 54vw"
          : "(max-width: 600px) 85vw, (max-width: 960px) 42vw, 30vw"
      }
      width={original ? work.w : 1344}
      height={original ? work.h : 1050}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={hero && eager ? "high" : "auto"}
      decoding="async"
      alt={work.alt}
    />
  );
}
