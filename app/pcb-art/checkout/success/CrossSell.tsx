"use client";
import { ActionButton } from "@/components/ShellKit";
import { designFor, money } from "@/lib/checkout/catalog";
import { cart } from "../cart";
import CartDrawer from "../CartDrawer";

export default function CrossSell({ code, picks }: { code: string; picks: string[] }) {
  const designs = picks.map((slug) => designFor(slug)!).filter(Boolean);
  if (!designs.length) return null;
  return (
    <section className="orderCross" aria-labelledby="cross-sell">
      <h2 id="cross-sell">Pairs well with your order</h2>
      <p>
        Use <code className="orderCode">{code}</code> for 15% off your next order.
      </p>
      <ul>
        {designs.map((d) => (
          <li key={d.slug}>
            <a href={d.href}>
              <img src={d.image} alt="" width="200" height="200" loading="lazy" />
              <strong>{d.name}</strong>
              <span>{money(d.cents)}</span>
            </a>
            <ActionButton onClick={() => cart.add(d.sku)}>Add to cart</ActionButton>
          </li>
        ))}
      </ul>
      <CartDrawer />
    </section>
  );
}
