import { FreshnessBadge } from "@/components/FreshnessBadge";
import { ProjectThumb } from "@/components/ProjectThumb";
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
      <div className="trend-mark">
        <ProjectThumb href={href} />
        <small>{rank}</small>
      </div>
      <div>
        <h3>
          <a href={href}>{title}</a>
        </h3>
        <FreshnessBadge href={href} />
        {children}
      </div>
      <div className="stats">{stats}</div>
    </article>
  );
}
