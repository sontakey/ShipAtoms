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
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Store orders in Supabase. Without them, a JSON file is used. |

With the flag off, the marketplace keeps the DIY fab handoff and shows "Direct checkout opening soon."

Outside live production (any test key, or any non-production deploy), email only goes to shipatoms.com addresses. Everything else is redirected to hello@shipatoms.com.

## What is for sale

`lib/checkout/catalog.ts` holds every price, bundle and add-on. The server prices each cart from it and ignores client amounts.

A design can be sold only when `data/pcb-art-gerber-audit.json` marks it sellable. Rebuild that file after any Gerber change:

```
node scripts/pcb-art-gerber-audit.mjs --write
```

The audit rasterizes front copper at 0.0127 mm per pixel and fails any copper piece or gap under 0.127 mm that covers 0.01 mm2 or more. It also needs a KiCad DRC report with zero violations. The landmark boards fail both checks and stay DIY only.

New render-only releases are imported with `node scripts/pcb-art-import-originals.mjs`, which also records their hashes.

## Stripe setup

1. Point a webhook at `/api/checkout/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` and `checkout.session.expired`.
2. Create promotion codes in Stripe. Checkout accepts them.
3. Leave payment methods on dynamic. The code never sends `payment_method_types`.

Webhooks are idempotent. Each event id is processed once, each session makes one order, and edition numbers are claimed once, when payment clears.

## Orders

Apply `supabase/migrations/202701020001_pcb_art_orders.sql` before setting the Supabase variables. Only the service role can read or write the tables.

Production refuses checkout without Supabase. Serverless instances do not share `/tmp`, so the JSON store only works locally and in tests.

Mark an order shipped, which emails the customer once:

```
curl -X POST https://shipatoms.com/api/checkout/orders/SA-270102-ABC123/ship \
  -H "Authorization: Bearer $ADMIN_API_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"carrier":"USPS","tracking":"9400100000000000000000"}'
```

Preview emails at `/api/checkout/email-preview?template=confirmation` (also `shipped`, `admin` and `abandoned`). Production needs the admin bearer token.
