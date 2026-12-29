import { SectionNav, ShelfHeading } from "@/components/PageKit";
import { readableDay } from "@/lib/daily";
import editions from "@/data/daily/editions.json";
import { DailyCover } from "./DailyCover";
export function DailyTeaser() {
  const { date, items } = editions[0];
  return (
    <section className="shelf">
      <ShelfHeading href="/trends/daily" action="Edition archive">
        Daily five <small><a href="/news">AI hardware news</a></small>
      </ShelfHeading>
      <DailyCover date={date} items={items} />
    </section>
  );
}
export function DailyLinks({ path }: { path: string }) {
  const appearances = editions.flatMap(({ date, items }) =>
    items.flatMap((i, k) =>
      i.related === path || (i.project && path === "/projects/" + i.project)
        ? [
            <a
              href={"/trends/daily/" + date + "#pick-" + (k + 1)}
              key={date + k}
            >
              {i.name} · {readableDay(date, "short")}
            </a>,
          ]
        : [],
    ),
  );
  return appearances.length ? (
    <section>
      <h2>Featured in Daily five</h2>
      <SectionNav label="Daily five editions" wrap>
        {appearances.slice(0, 5)}
        <a href="/trends/daily">All editions</a>
      </SectionNav>
    </section>
  ) : null;
}
