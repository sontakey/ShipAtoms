# PCB art direct checkout

ShipAtoms sells bare ENIG gold boards of its own PCB art through Stripe Checkout. It is off until a flag turns it on.

## Flags and keys

| Variable | Effect |
|---|---|
| `NEXT_PUBLIC_CHECKOUT_ENABLED=true` | Shows the cart, prices and bundles. Read at build time. |
| `CHECKOUT_ENABLED=true` | Opens `POST /api/checkout/session` without the public flag. |
| `STRIPE_SECRET_KEY` | Test keys work anywhere. Live keys (`sk_live_`, `rk_live_`) are refused. |
| `ALLOW_LIVE_CHECKOUT=true` | The only way to accept a live key. |
| `STRIPE_WEBHOOK_SECRET` | Verifies `POST /api/checkout/webhook`. |
| `ADMIN_API_SECRET` | Bearer token for the ship endpoint and production email previews. |
| `RESEND_API_KEY` | Sends email. Without it, email goes to the store outbox only. |
| `NEXT_PUBLIC_CHECKOUT_ADDONS=true` | Shows and sells the stand, sleeve and clasp add-ons. Off: no supplier yet. |
| `CHECKOUT_SIGNING_SECRET` | Signs unsubscribe links. Falls back to `ADMIN_API_SECRET`, then the webhook secret. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Optional. Store orders in Supabase instead of Stripe. Apply `supabase/migrations/202701020001_pcb_art_orders.sql` first. |
| `CHECKOUT_STORE=file` or `CHECKOUT_STORE_PATH` | Local JSON store, for development and tests only. |

With the flag off, the marketplace keeps the DIY fab handoff and shows "Direct checkout opening soon."

Outside live production (any test key, or any non-production deploy), email only goes to shipatoms.com addresses. Everything else is redirected to hello@shipatoms.com.

## What is for sale

`lib/checkout/catalog.ts` holds every price, bundle and add-on. The server prices each cart from it and ignores client amounts.

A design can be sold only when `data/pcb-art-gerber-audit.json` marks it sellable. Rebuild that file after any Gerber change:

```
node scripts/pcb-art-gerber-audit.mjs --write
```

The audit rasterizes front copper at 0.0127 mm per pixel and fails any copper piece or gap under 0.127 mm that covers 0.01 mm2 or more. It also needs a KiCad DRC report with zero violations. The landmark boards fail both checks and stay DIY only.

Custom names are off for direct checkout. No pipeline yet builds Gerbers with a customer's text and checks them, so the session route refuses any name. DIY remixes in the studio still work.

New render-only releases are imported with `node scripts/pcb-art-import-originals.mjs`, which also records their hashes.

## Stripe setup

1. Point a webhook at `/api/checkout/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` and `checkout.session.expired`.
2. Create promotion codes in Stripe. Checkout accepts them.
3. Each session allows card and Link only (`allowed_payment_method_types`). Card brings Apple Pay and Google Pay. Link can still show its own bank and Klarna options; only the account setting removes those.

Webhooks are idempotent. Each event id is processed once, each session makes one order, and edition numbers are claimed once, when payment clears.

## Orders live in Stripe

No database is needed. Each Checkout Session's metadata is its order record:

| Keys | Written | Holds |
|---|---|---|
| `source`, `order_id` | At creation | Marks ShipAtoms sessions. The order id is also on the PaymentIntent. |
| `cart_0` to `cart_7` | At creation | `sku~quantity~unitCents` per line, split into 490-character chunks |
| `gift`, `gift_note`, `hide_prices` | At creation | Gift settings, note up to 200 characters |
| `recovery_opt_in`, `recovery_email` | At creation | Cart reminder consent |
| `status`, `editions_0` to `editions_7` | On payment | Status and one certificate number per board, in cart order |
| `mail` | After each email | `confirmation,admin,shipped`, so no email goes twice |
| `carrier`, `tracking`, `shipped_at` | Ship endpoint | Shipment |
| `recovery_sent`, `recovery_unsub` | Expiry, unsubscribe | Reminder state |

Order id, status, tracking and certificate numbers are mirrored to the PaymentIntent, so the Stripe dashboard shows them. The order page, ship endpoint and cart reminder read only from Stripe. Unsubscribe links are signed session ids, so they need no storage.

### Certificate numbers

The number goes on a certificate card in the box. It is not printed on the board. Each design is an edition of 250.

On payment, the webhook lists every paid ShipAtoms session in creation order. Sessions that already have numbers keep them. The rest are numbered in that order, after the highest number used for each design. Past 250, a board gets 0 and the admin email says to refund it.

Two webhooks that see the same paid sessions compute the same numbers. After writing, the server lists again. If an earlier session now holds one of its numbers, it clears them and recomputes, up to three times, then flags the order for a manual check.

Limits, stated plainly:

- Numbers follow session creation, not payment time. A customer who opened checkout first gets the lower number even if they paid second.
- A paid session whose webhook has not run yet still reserves its place. Later orders skip those numbers until it is processed.
- Two sessions that complete at the same instant can still collide if Stripe's list lags. The check narrows this but cannot rule it out. The admin email flags it.
- Each webhook lists all paid sessions. That is fine for hundreds of orders. Past a few thousand, move to Supabase.

### Idempotency

Events are not stored. Every handler checks the session's own state first: numbers already written, the `mail` markers, `recovery_sent`. Resend calls carry an `Idempotency-Key` of `pcb-art/<order id>/<template>`, so a retry inside Resend's 24-hour window never sends twice.

Mark an order shipped, which emails the customer once:

```
curl -X POST https://shipatoms.com/api/checkout/orders/SA-270102-ABC123/ship \
  -H "Authorization: Bearer $ADMIN_API_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"carrier":"USPS","tracking":"9400100000000000000000"}'
```

Checkout uses per-session `branding_settings` (name ShipAtoms, the header voxel mark as icon, site green #116447 buttons, no wordmark logo). Account branding is untouched. Line item and email images use the JPEGs in `public/pcb-art/checkout/`, made by `node --import tsx scripts/pcb-art-checkout-images.mjs`.

Checkout analytics events fire only on shipatoms.com, and `purchase` only for a live-mode order.

Run the sandbox end-to-end check against a local server with no store settings:

```
BASE=http://127.0.0.1:3000 SHOTS=<dir> node --env-file=.env.local scripts/checkout-e2e.mjs
```

It pays with the 4242 test card on Stripe's page. If Stripe shows a bot check, it stops and prints the session to pay by hand.

Preview emails at `/api/checkout/email-preview?template=confirmation` (also `shipped`, `admin` and `abandoned`). Production needs the admin bearer token.
