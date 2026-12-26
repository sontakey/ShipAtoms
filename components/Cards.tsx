import { Arrow } from "@/components/Arrow";
import type { Card } from "@/lib/catalog";
export function Cards({ items }: { items: Card[] }) {
  return (
    <div className="cards">
      {items.map((c) => (
        <a className="card" href={c.href} key={c.href}>
          <div className={"media " + (c.og ? "preview" : "")}>
            <img loading="lazy" src={c.img} alt={c.name + " preview"} />
            {c.atom && <small className="ready">◆ Atom-Ready</small>}
          </div>
          <div className="caption">
            <div className="row">
              <small>
                {c.logo && (
                  <img
                    className="logo"
                    src={"/logos/" + c.logo + ".svg"}
                    alt=""
                  />
                )}
                {c.tag}
              </small>
              {c.stars !== undefined && (
                <small>☆ {c.stars.toLocaleString("en-US")}</small>
              )}
            </div>
            <h3>
              {c.name}
              <span>
                <Arrow />
              </span>
            </h3>
            <p>{c.summary}</p>
            {c.license && <small className="lic">{c.license}</small>}
          </div>
        </a>
      ))}
    </div>
  );
}
