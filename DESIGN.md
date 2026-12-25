# ShipAtoms Design System

Reverse-engineered from modal.com's public CSS (fetched 2026-12-25,
`/_app/immutable/assets/*.css`) and re-expressed for ShipAtoms. No Modal
assets, fonts or code are copied — ABC Diatype is proprietary, so a system
sans stack stands in; DM Mono is used for data/code.

## Tokens

| Role | Value | Modal source |
|---|---|---|
| Ground | `#10120f` | `--color-v2-primary-neutral-1000` |
| Panel | `#131412` | `--color-v2-primary-neutral-950` |
| Panel 2 | `#1a1c19` | `--color-v2-primary-neutral-900` |
| Border | `#1e1f1e` | `--color-v2-primary-neutral-800` |
| Text | `#e3e5e1` | `--color-v2-primary-neutral-100` |
| Muted | `#a8aba6` | `--color-v2-primary-neutral-500` |
| Dim | `#6c6e6a` | `--color-v2-primary-neutral-600` |
| Primary accent | `#7fee64` | `--color-v2-primary-green-200` |
| Accent bright | `#9efb87` | `--color-v2-primary-green-100` |
| Light green | `#ddffdc` | `--color-light-green` |
| Secondary blue / purple / orange / yellow / pink | `#56d8ff` / `#ad75f7` / `#fb7455` / `#fdfd76` / `#fd76f8` | `--color-v2-secondary-*` |
| Nav background | `#10120ff2` | `--color-v2-op-nav-bg-dark` (95% neutral-1000) |
| Radius | `8px` | `--border-radius` |
| Easing | `cubic-bezier(.165,.84,.44,1)` | `--ease-v2-out-quart` |
| Mono | `"DM Mono", ui-monospace, monospace` | `--font-v2-mono` |

## Motion (from Modal keyframes)

- `v2-fade-in` (0.3s, out-quart) — cards reveal on scroll via IntersectionObserver.
- `v2-marquee` (90s linear infinite) — stats ticker under the hero.
- `v2-glow-pulse` (3.2s ease-in-out, opacity .3 ↔ .85) — ambient accent glow.
- `workload-blink` — terminal cursor; `highlight-pulse` — terminal sweep.
- Nav dim-siblings: hovering one link dims the rest to 0.5 (Modal `.v2-dim-links`).
- All motion disabled under `prefers-reduced-motion`.

## Layout rules

- Sticky nav, mega-menu on hover/focus, 62px nav height.
- 1180px container, 4px-base spacing, dense catalog grids (3-up cards).
- Primary buttons: foreground background, ground text; hover → primary green.
- Data is mono; headlines are tight (-0.045em) sans. Never gradient-purple.
