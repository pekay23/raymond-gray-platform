# Design System

This document defines the visual design system for the Raymond Gray marketing platform. All changes to marketing pages **must** follow these rules.

## Typography

### Font Stack
- **Display**: `var(--rg-display)` — Instrument Serif, serif
- **Body**: `var(--rg-body)` — Inter, sans-serif  
- **Mono**: `var(--rg-mono)` — JetBrains Mono, monospace

### Display Heading Scale
| Class | Font Size | Weight | Usage |
|-------|-----------|--------|-------|
| `rg-display-xl` | `clamp(60px, 8.4vw, 128px)` | 300 | Page hero headings |
| `rg-display-lg` | `clamp(36px, 4.8vw, 72px)` | 300 | Section headings |
| `rg-display-md` | `clamp(28px, 3.2vw, 48px)` | 300 | Sub-section headings |
| `rg-display-sm` | `clamp(22px, 2vw, 32px)` | 300 | Card headings |

### Typography Rules
- Use `<DisplayHeading>` component for all display-sized text — never raw heading tags with inline sizes.
- `<em>` tags inside display headings automatically inherit `text-rg-accent` and proper `font-variation-settings`.
- Body text uses Inter at `16px` base.
- Mono text uses JetBrains Mono at `10-11px` with `tracking-widest uppercase`.

## Color System

### Core Palette (defined in `:root` via `globals.css`)
| Token | Value | Usage |
|-------|-------|-------|
| `--rg-bg` | `oklch(0.985 0.003 250)` | Page background |
| `--rg-ink` | `oklch(0.18 0.018 256)` | Primary text |
| `--rg-ink-soft` | `oklch(0.46 0.02 256)` | Secondary text |
| `--rg-ink-mute` | `oklch(0.62 0.01 256)` | Tertiary/label text |
| `--rg-accent` | `oklch(0.72 0.18 156)` | Emerald accent |
| `--rg-accent-ink` | `oklch(0.985 0.003 250)` | Text on accent background |
| `--rg-line` | `oklch(0.9 0.006 250)` | Borders |
| `--rg-bg-2` | `oklch(0.965 0.005 250)` | Alternate background |

### Inverted Palette (dark sections)
| Token | Value | Usage |
|-------|-------|-------|
| `--rg-invert-bg` | `oklch(0.15 0.015 256)` | Dark section background |
| `--rg-invert-ink` | `oklch(0.97 0.003 250)` | Light text on dark |

## Section Structure

### Hero Sections
```tsx
<section className="rg-page-hero" data-screen-label="Section Name">
  <div className="rg-hero-media" aria-hidden="true">
    <Image src="/images/..." alt="..." fill priority sizes="100vw" className="object-cover" />
  </div>
  <Reveal variant="line" delay={300}>
    <DisplayHeading as="h1" size="xl">...</DisplayHeading>
  </Reveal>
</section>
```

> **Note**: Do NOT wrap hero background `<Image>` in a `<Reveal>` component. The Reveal div creates an intermediate element with zero height, breaking `fill` images. Use `<Reveal>` only for text content.

### Content Sections
```tsx
<SectionShell className="py-(--rg-section-y)" data-screen-label="Section Name">
  <div className="rg-sec-head mb-16">
    <Reveal>
      <DisplayHeading as="h2" size="lg">...</DisplayHeading>
    </Reveal>
  </div>
  {/* Section content */}
</SectionShell>
```

### Dark/Inverted Sections
```tsx
<section className="bg-rg-invert-bg text-rg-invert-ink py-(--rg-section-y) px-(--rg-pad-x)" data-screen-label="Label">
  ...
</section>
```

## Buttons

### Classes
| Class | Description |
|-------|-------------|
| `rg-btn` | Base button (pill shape, monospace) |
| `rg-btn-filled` | Dark background, light text |
| `rg-btn-outline` | Border only, fills on hover |
| `rg-btn-light` | For use on dark backgrounds |

### Button Markup
```tsx
<Link href="/..." className="rg-btn rg-btn-filled">
  <span>Button Text</span><span>→</span>
</Link>
```

## Spacing

| Token | Value |
|-------|-------|
| `--rg-pad-x` | `clamp(20px, 4vw, 64px)` — horizontal page padding |
| `--rg-section-y` | `clamp(80px, 12vw, 160px)` — vertical section padding |

## ⚠️ Important Rules

1. **No visible section eyebrows** — Section numbering labels (A, B, 01, 02, etc.) are NOT rendered on pages. Use `data-screen-label` for TopNav tracking only.
2. **No inline font sizes on headings** — Always use `<DisplayHeading>` with `size` prop.
3. **All images must be `.webp`** format and use `next/image` with `fill` + `sizes` prop.
4. **CSS variables are scoped to `.rg-public`** — Components outside this scope (like TopNav) must use inline styles for variable-dependent properties.
5. **Button text must always be visible** — `rg-btn-filled` uses `!important` on color to prevent inheritance conflicts.
