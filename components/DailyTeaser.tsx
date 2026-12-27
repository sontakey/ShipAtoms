import editions from "@/data/daily/editions.json";
import { ShelfHeading } from "./PageKit";
import { CardGrid } from "./LibraryKit";
export function DailyTeaser() {
  const { date, items } = editions[0];
  return (
    <section className="shelf">
      <ShelfHeading
        href={"/trends/daily/" + date}
        action="Read all five"
        art="trends"
      >
        Daily five <small>{date}</small>
      </ShelfHeading>
      <CardGrid
        items={items
          .slice(0, 3)
          .map((i, k) => ({
            href: "/trends/daily/" + date + "#pick-" + (k + 1),
            title: i.name,
            description: i.what,
            image: "/products/" + i.device + ".webp",
            meta: "0" + (k + 1) + " / AI hardware",
          }))}
      />
    </section>
  );
}
