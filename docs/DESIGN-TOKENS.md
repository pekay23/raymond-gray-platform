# Design Tokens: Raymond Gray Modernization

## Typography
- **Display**: `Fraunces` (Variable: `--font-display`)
  - Used for: Hero headings, section titles.
  - Characteristics: Low optical size, high contrast.
- **Sans**: `Inter` (Variable: `--font-sans`)
  - Used for: Body text, navigation, UI elements.
- **Mono**: `JetBrains Mono` (Variable: `--font-mono`)
  - Used for: Labels, eyebrows, data tables.

## Color System (OKLch)
The system uses the OKLch color space for perceptual uniformity.

### Core Palette (Slate)
- `--bg`: `oklch(0.985 0.003 250)` (Light background)
- `--ink`: `oklch(0.18 0.018 256)` (Dark text)
- `--accent`: `oklch(0.42 0.045 256)` (Primary blue-slate)

### Variants
- **Clay**: `oklch(0.55 0.130 45)` (Warm accent)
- **Emerald**: `oklch(0.46 0.090 160)` (Success/Green accent)

## Motion & Transitions
- **Reveal Duration**: `900ms`
- **Slow Duration**: `1400ms`
- **Easing**: `cubic-bezier(0.16, 1, 0.3, 1)` (Quart out)

## Spacing
- `--pad-x`: `clamp(20px, 4vw, 64px)`
- `--section-y`: `clamp(80px, 12vw, 180px)`
- `--gap`: `clamp(16px, 2vw, 32px)`
