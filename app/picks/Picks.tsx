import { picks } from "@/lib/picks";
import { ResourcePhoto } from "@/components/ShellKit";
import { monthLabel } from "@/lib/news";
import s from "./picks.module.css";
export function Picks({ preview = false, edition = picks }: { preview?: boolean; edition?: typeof picks }) {
  return (
    <>
      <p className={s.signature}>
        Picked by {edition.byline} · {monthLabel(edition.month)}
      </p>
      <ul className={s.grid}>
        {edition.items.slice(0, preview ? 3 : undefined).map((item, i) => (
          <li key={item.slug}>
            <a href={"/projects/" + item.slug}>
              <div className={s.image}>
                <ResourcePhoto src={item.image} eager={!preview && i === 0} />
              </div>
              <small>{item.category}</small>
              <h3>{item.name}</h3>
              <p>{item.lesson}</p>
            </a>
            <a className={s.credit} href={item.imageSource}>
              Project image
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
