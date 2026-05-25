# Design Tokens: Raymond Gray Platform

`src/app/globals.css` is the live source of truth for product and marketing tokens.

## Typography
- **Brand/UI**: self-hosted Gotham via `src/app/fonts/Gotham-*.woff2`.
- **Display variable**: `--portal-display`.
- **Body variable**: `--portal-body`.
- **Fallback**: Montserrat is the approved free fallback if Gotham licensing changes.

Gotham has no 600 weight in this project. Use 400, 500, or 700 for brand-critical text; avoid `font-semibold` where visual fidelity matters.

## Brand Palette
| Token Role | Value | Usage |
|------------|-------|-------|
| Teal | `#025575` | Primary brand, links, focus, key actions |
| Coral | `#C95B55` | Warm accent and selected CTA emphasis |
| Navy | `#1B314C` | Deep backgrounds and strong text |
| Slate | `#5F7081` | Secondary text and muted UI |
| Silver | `#D1D4D8` | Borders and quiet surfaces |

The older Avenir/Lato/OKLch handoff palette is historical reference only.

## Theme Model
- Two themes only: light and dark.
- Theme toggle lives in `src/components/portal/ThemeToggle.tsx`.
- Do not reintroduce multi-preset theme selection.

## Motion & Transitions
- Keep reveal animations off LCP-critical hero/background images.
- Use established `Reveal` patterns for below-fold marketing content.
- Portal motion should stay quiet: short transitions, no decorative animation.

## Spacing
- Marketing pages use `--rg-pad-x` and `--rg-section-y` from `globals.css`.
- Portal pages use shared primitives: `PageHeader`, `SectionCard`, and `KpiCard`.
