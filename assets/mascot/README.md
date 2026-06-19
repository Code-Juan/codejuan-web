# Mascot assets (parked)

The pixel-art `<codeJuan>` mascot was pulled from the services site (services.codejuan.com)
on 2026-06-18 — the motion budget bans always-on ambient motion on the conversion site, so the
mascot is reserved for a future **game-development page** (likely on the portfolio rebuild).

Nothing here is referenced by the live build, and this folder lives **outside `public/`** so it is
**not deployed**. To bring the mascot back on a specific page, copy what you need back into
`public/images/` and re-wire the markup/CSS/JS that was removed (see git history around 2026-06-18).

## Files

- `mascot.png` — static hero/about illustration (Juan at a laptop), 613×560.
- `mascot-sprites.png` — animated scroll-companion sprite sheet (80×120 frames, one row).
- `mascot-sprites.json` — frame metadata + named animations for the companion.

## Regenerating the sprite sheet

`node scripts/sprites.mjs` (run from the `codejuan-web` root). It now writes the sheet + JSON into
this folder (`assets/mascot/`), not `public/images/`.
