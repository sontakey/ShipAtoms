"use client";
import { useEffect, useRef } from "react";
import { ActionButton } from "@/components/ShellKit";
import { PcbIcon } from "@/components/PcbIcon";
import {
  GIFT_NOTE_MAX,
  addons,
  designFor,
  freeShippingProgress,
  money,
  productFor,
} from "@/lib/checkout/catalog";
import { badgePath } from "@/lib/pcb-art-studio/originals";
import { cart, cartCount, subtotal, useCart } from "./cart";

function imageFor(sku: string) {
  const product = productFor(sku);
  if (product?.type === "design") return product.design.image;
  if (product?.type === "bundle")
    return designFor(product.bundle.components[0])?.image ?? "";
  return "";
}

export function CartButton() {
  const s = useCart();
  const count = cartCount(s);
  return (
    <ActionButton
      className="cartButton"
      onClick={() => cart.open()}
      aria-haspopup="dialog"
      aria-label={"Open cart, " + count + (count === 1 ? " item" : " items")}
    >
      Cart <span className="cartCount">{count}</span>
    </ActionButton>
  );
}

export default function CartDrawer() {
  const s = useCart();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (s.open && !d.open) d.showModal();
    if (!s.open && d.open) d.close();
  }, [s.open]);
  const total = subtotal(s);
  const progress = freeShippingProgress(total);
  const count = cartCount(s);
  const hasBoards = s.lines.some((l) => productFor(l.sku)?.type !== "addon");
  return (
    <dialog
      ref={dialog}
      className="cartDrawer"
      aria-labelledby="cart-title"
      onClose={() => cart.close()}
      onClick={(e) => {
        if (e.target === e.currentTarget) cart.close();
      }}
    >
      <div className="cartPanel">
        <div className="cartHead">
          <h2 id="cart-title">
            Your cart <span>{count}</span>
          </h2>
          <button
            type="button"
            className="cartClose"
            onClick={() => cart.close()}
            aria-label="Close cart"
          >
            <PcbIcon name="close" size={18} />
          </button>
        </div>
        {s.cancelled && (
          <p className="cartNotice" role="status">
            Checkout cancelled. Your cart is saved here.
          </p>
        )}
        <div
          className="cartShip"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.percent}
          aria-label="Free US shipping progress"
        >
          <p>
            {progress.free
              ? "Free US shipping unlocked."
              : "Add " + money(progress.remaining) + " for free US shipping."}
          </p>
          <div className="cartBar">
            <span style={{ width: progress.percent + "%" }} />
          </div>
        </div>
        {s.lines.length === 0 ? (
          <p className="cartEmpty">
            Your cart is empty. Every board is a gold-finished collector board
            with a numbered edition certificate.
          </p>
        ) : (
          <ul className="cartLines">
            {s.lines.map((line, i) => {
              const product = productFor(line.sku)!;
              const image = imageFor(line.sku);
              return (
                <li key={line.sku + (line.name ?? "")}>
                  {image ? (
                    <img src={image} alt="" width="56" height="56" loading="lazy" />
                  ) : (
                    <span className="cartAddonMark" aria-hidden="true" />
                  )}
                  <div>
                    <strong>{product.name}</strong>
                    {line.name && <small>Name: {line.name}</small>}
                    <div className="cartQty">
                      <button
                        type="button"
                        aria-label={"Remove one " + product.name}
                        onClick={() => cart.setQuantity(i, line.quantity - 1)}
                      >
                        -
                      </button>
                      <span aria-live="polite">{line.quantity}</span>
                      <button
                        type="button"
                        aria-label={"Add one " + product.name}
                        onClick={() => cart.setQuantity(i, line.quantity + 1)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="cartRemove"
                        onClick={() => cart.setQuantity(i, 0)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <span className="cartPrice">
                    {money(product.cents * line.quantity)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        {hasBoards && addons.length > 0 && (
          <section className="cartUpsell" aria-labelledby="cart-addons">
            <h3 id="cart-addons">Finish the gift</h3>
            <ul>
              {addons.map((a) => (
                <li key={a.sku}>
                  <span>{a.name}</span>
                  <button type="button" onClick={() => cart.add(a.sku)}>
                    Add +{money(a.cents)}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {s.lines.length > 0 && (
          <div className="cartOptions">
            <label className="cartCheck">
              <input
                type="checkbox"
                checked={s.gift.enabled}
                onChange={(e) => cart.gift({ enabled: e.target.checked })}
              />
              Send as a gift
            </label>
            {s.gift.enabled && (
              <div className="cartGift">
                <label>
                  Gift note (optional)
                  <textarea
                    maxLength={GIFT_NOTE_MAX}
                    rows={3}
                    value={s.gift.note}
                    onChange={(e) => cart.gift({ note: e.target.value })}
                  />
                </label>
                <small>
                  {s.gift.note.length} / {GIFT_NOTE_MAX}
                </small>
                <label className="cartCheck">
                  <input
                    type="checkbox"
                    checked={s.gift.hidePrices}
                    onChange={(e) => cart.gift({ hidePrices: e.target.checked })}
                  />
                  Hide prices on the packing slip
                </label>
              </div>
            )}
            <label className="cartCheck">
              <input
                type="checkbox"
                checked={s.recovery.optIn}
                onChange={(e) => cart.recovery({ optIn: e.target.checked })}
              />
              Email me a link if I leave my cart
            </label>
            {s.recovery.optIn && (
              <label className="cartEmail">
                Email
                <input
                  type="email"
                  autoComplete="email"
                  value={s.recovery.email}
                  onChange={(e) => cart.recovery({ email: e.target.value })}
                />
                <small>One reminder, only for this cart. Unsubscribe anytime.</small>
              </label>
            )}
          </div>
        )}
        <div className="cartFoot">
          <div className="cartTotal">
            <span>Subtotal</span>
            <strong>{money(total)}</strong>
          </div>
          {s.error && (
            <p className="cartError" role="alert">
              {s.error}
            </p>
          )}
          <ActionButton
            primary
            className="cartCheckout"
            disabled={!hasBoards || s.busy}
            onClick={() => cart.checkout()}
          >
            {s.busy ? "Opening checkout..." : "Check out"}
          </ActionButton>
        </div>
        <div className="cartMeta">
          <p>Shipping and discount codes are added at checkout.</p>
          <p className="cartLead">
            <a href={badgePath}>Need 25+ boards for an event or team?</a>
          </p>
          <nav className="cartPolicies" aria-label="Store policies">
            <a href="/pcb-art/shipping">Shipping</a>
            <a href="/pcb-art/returns">Returns</a>
            <a href="/pcb-art/terms">Terms</a>
            <a href="/privacy#orders">Privacy</a>
          </nav>
        </div>
      </div>
    </dialog>
  );
}
