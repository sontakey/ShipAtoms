import type { Metadata } from "next";
import { Breadcrumb, DetailIntro } from "@/components/PageKit";
import {
  RECOVERY_CODE,
  companions,
  designFor,
  productFor,
  editionLabel,
  editionNote,
  leadTime,
  money,
} from "@/lib/checkout/catalog";
import { checkoutStore } from "@/lib/checkout/store";
import { marketPath } from "@/lib/pcb-art-studio/originals";
import CrossSell from "./CrossSell";
import Purchase from "./Purchase";
import "../checkout.css";
import "./success.css";

export const dynamic = "force-dynamic";
// Bundles show their first board.
function thumbFor(sku: string) {
  const product = productFor(sku);
  const slug =
    product?.type === "design" ? product.design.slug : product?.type === "bundle" ? product.bundle.components[0] : undefined;
  return slug ? designFor(slug)?.image : undefined;
}
export const metadata: Metadata = {
  title: "Your PCB art order · ShipAtoms",
  robots: { index: false, follow: false },
};
type Props = { searchParams: Promise<{ session_id?: string }> };

export default async function Success({ searchParams }: Props) {
  const sessionId = (await searchParams).session_id ?? "";
  const valid = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sessionId);
  const store = await checkoutStore();
  const order = valid ? await store.getOrderBySession(sessionId) : undefined;
  const pending = valid && !order && !!(await store.getCheckout(sessionId));
  return (
    <div className="wrap orderPage">
      {pending && <meta httpEquiv="refresh" content="4" />}
      <Breadcrumb parent={[marketPath, "PCB Art Marketplace"]}>Order</Breadcrumb>
      <DetailIntro
        title={order ? "Thanks, your order is in" : pending ? "Confirming payment" : "Order not found"}
        summary={
          order
            ? "Order " + order.id + ". We sent a receipt to " + order.email + "."
            : pending
              ? "Stripe is confirming your payment. This page refreshes on its own."
              : "We could not find this order. Check the link in your receipt email."
        }
        media={
          <img
            className="orderArt"
            src="/images/newsletter/email-mailbox.jpg"
            width="967"
            height="818"
            alt="A little voxel robot checking the mail"
            fetchPriority="high"
          />
        }
      />
      {order && (
        <>
          <Purchase
            order={{
              id: order.id,
              livemode: order.livemode,
              total: order.amountTotal,
              shipping: order.amountShipping,
              coupon: order.coupon,
              items: order.items.map((i) => ({
                sku: i.sku,
                name: i.name,
                quantity: i.quantity,
                unitCents: i.unitCents,
              })),
            }}
          />
          <div className="orderGrid">
            <section aria-labelledby="order-items">
              <h2 id="order-items">Your boards</h2>
              <ul className="orderItems">
                {order.items.map((item) => (
                  <li key={item.sku + item.personalization}>
                    {thumbFor(item.sku) && (
                      <img className="orderThumb" src={thumbFor(item.sku)} width="64" height="64" alt="" loading="lazy" />
                    )}
                    <div>
                      <strong>{item.name}</strong> × {item.quantity}
                      {item.editions.length > 0 && (
                        <ul className="orderEditions">
                          {item.editions.map((e) => (
                            <li key={e.slug + e.number}>
                              {designFor(e.slug)?.item.name ?? e.slug}{" "}
                              <span>
                                {e.number ? "certificate " + editionLabel(e.number) : "edition cap reached, we will refund this board"}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <span className="orderPrice">{money(item.totalCents)}</span>
                  </li>
                ))}
              </ul>
              <dl className="orderTotals">
                {(
                  [
                    ["Subtotal", money(order.amountSubtotal)],
                    ...(order.amountDiscount
                      ? [["Discount" + (order.coupon ? " · " + order.coupon : ""), "-" + money(order.amountDiscount)]]
                      : []),
                    ["Shipping · " + order.shippingChoice, money(order.amountShipping)],
                    ["Total", money(order.amountTotal)],
                  ] as [string, string][]
                ).map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section aria-labelledby="order-ship">
              <h2 id="order-ship">Shipping</h2>
              {order.shipping && (
                <address className="orderAddress">
                  {[
                    order.shipping.name,
                    order.shipping.line1,
                    order.shipping.line2,
                    [order.shipping.city, order.shipping.state, order.shipping.postal_code]
                      .filter(Boolean)
                      .join(" "),
                    order.shipping.country,
                  ]
                    .filter(Boolean)
                    .map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                </address>
              )}
              <p>
                Each board is made to order. Allow {leadTime.fabDays} to make
                it, then {leadTime.usTransit} for US delivery. We email tracking
                when it ships.
              </p>
              <p>{editionNote}. The number is on the card, not on the board.</p>
              {order.gift.enabled && (
                <p className="orderGift">
                  Gift order{order.gift.hidePrices ? ", no prices on the slip" : ""}.
                  {order.gift.note && <> Note: &ldquo;{order.gift.note}&rdquo;</>}
                </p>
              )}
              {order.status === "shipped" && order.shipment && (
                <p>
                  Shipped with {order.shipment.carrier}. Tracking{" "}
                  <code>{order.shipment.tracking}</code>
                </p>
              )}
            </section>
          </div>
          <CrossSell
            code={RECOVERY_CODE}
            picks={companions(order.items.flatMap((i) => i.boards)).map((d) => d.slug)}
          />
          <nav className="cartPolicies orderPolicies" aria-label="Store policies">
            <a href="/pcb-art/shipping">Shipping</a>
            <a href="/pcb-art/returns">Returns</a>
            <a href="/pcb-art/terms">Terms</a>
            <a href="/privacy#orders">Privacy</a>
          </nav>
        </>
      )}
    </div>
  );
}
