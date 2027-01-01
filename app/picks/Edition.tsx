import { archives, picks } from "@/lib/picks";
import { monthLabel } from "@/lib/news";
import { base } from "@/lib";
import { Picks } from "./Picks";
import styles from "./picks.module.css";
import { CollectionPage } from "@/components/Content";
import { SectionNav } from "@/components/PageKit";
import { Schema } from "@/components/Schema";
export function Edition({ edition = picks }: { edition?: typeof picks }) {
  const current = edition.month === picks.month;
  const path = current ? "/picks" : "/picks/" + edition.month;
  return (
    <CollectionPage path={path}>
      <Schema
        path={path}
        objects={[
          {
            "@type": "ItemList",
            itemListElement: edition.items.map((i) => ({
              name: i.name,
              url: base + "/projects/" + i.slug,
            })),
          },
        ]}
      />
      <div className={styles.navigation}>
        <SectionNav label="Project selections" wrap>
          <a href="/picks" aria-current={current ? "page" : undefined}>
            {current ? "Monthly picks" : "Current monthly picks"}
          </a>
          {archives.map(({ month }) => (
            <a key={month} href={"/picks/" + month} aria-current={month === edition.month ? "page" : undefined}>
              {monthLabel(month)} archive
            </a>
          ))}
          <a href="/top">Weekly Top 10</a>
        </SectionNav>
      </div>
      <Picks edition={edition} />
    </CollectionPage>
  );
}
