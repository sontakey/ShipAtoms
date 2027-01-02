import type { ReactNode } from "react";
import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import { Schema } from "@/components/Schema";
import { marketPath } from "@/lib/pcb-art-studio/originals";

export const policyLinks = [
  ["/pcb-art/shipping", "Shipping"],
  ["/pcb-art/returns", "Returns"],
  ["/pcb-art/terms", "Terms of sale"],
  ["/privacy#orders", "Privacy"],
] as const;

// Shared shell for the short store policy pages.
export function Policy({
  path,
  title,
  summary,
  updated,
  children,
}: {
  path: string;
  title: string;
  summary: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <article className="wrap policyPage">
      <Schema path={path} />
      <Breadcrumb parent={[marketPath, "PCB Art Marketplace"]}>{title}</Breadcrumb>
      <PageHero art="manufacturing" summary={summary}>
        {title}
      </PageHero>
      <p className="policyUpdated">Last updated {updated}</p>
      <div className="policyBody">{children}</div>
      <SectionNav label="Store policies" wrap>
        {policyLinks.map(([href, label]) => (
          <a key={href} href={href} aria-current={href === path ? "page" : undefined}>
            {label}
          </a>
        ))}
      </SectionNav>
    </article>
  );
}
