import type { ReactNode } from "react";

export function TrendRow({
  rank,
  title,
  href,
  children,
  stats,
}: {
  rank: string;
  title: string;
  href: string;
  children: ReactNode;
  stats: ReactNode;
}) {
  return (
    <article className="entry">
      <small>{rank}</small>
      <div>
        <h3>
          <a href={href}>{title}</a>
        </h3>
        {children}
      </div>
      <div className="stats">{stats}</div>
    </article>
  );
}
