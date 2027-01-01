import { merchant } from "@/lib/merchant";
import type { ReactNode } from "react";

export function MerchantLink({
  href,
  name,
  children,
  price,
  button,
  placement: _placement = "inline",
}: {
  href?: string;
  name: string;
  children: ReactNode;
  price?: number;
  button?: boolean;
  placement?: "inline" | "card" | "comparison_table";
}) {
  const link = href && merchant(href);
  const className = button ? "btn" : undefined;
  if (!link)
    return (
      <a className={className} href={href}>
        {children}
      </a>
    );
  return (
    <>
      <a
        className={className}
        data-price={price}
        href={link.href}
        rel={link.rel}
        data-purchase="manufacturer"
        data-merchant={new URL(href).hostname}
        data-board={name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
      >
        {children} <small>We may earn a commission.</small>
      </a>
    </>
  );
}
