import { merchant } from "@/lib/merchant";
import type { MouseEventHandler, ReactNode } from "react";

export function MerchantLink({
  href,
  name,
  children,
  price,
  button,
  newTab,
  onClick,
  placement: _placement = "inline",
}: {
  href?: string;
  name: string;
  children: ReactNode;
  price?: number;
  button?: boolean;
  newTab?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  placement?: "inline" | "card" | "comparison_table";
}) {
  const link = href && merchant(href);
  const className = button ? "btn" : undefined;
  const target = newTab ? "_blank" : undefined;
  if (!link)
    return (
      <a
        className={className}
        href={href}
        onClick={onClick}
        target={target}
        rel={newTab ? "noopener noreferrer" : undefined}
      >
        {children}
      </a>
    );
  return (
    <>
      <a
        className={className}
        data-price={price}
        href={link.href}
        target={target}
        onClick={onClick}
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
