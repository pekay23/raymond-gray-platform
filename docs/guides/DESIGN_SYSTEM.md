# Design System

This document defines the live visual rules for Raymond Gray marketing and portal surfaces.

## Typography

### Font Stack
- **Brand/UI**: Gotham, self-hosted in `src/app/fonts/`.
- **Display**: `var(--portal-display)` where portal primitives need display numerals/headings.
- **Body**: `var(--portal-body)` for application UI and most marketing text.
- **Fallback**: Montserrat if Gotham cannot be used publicly.

Gotham has no local 600 weight. Prefer 400, 500, or 700; avoid `font-semibold` for brand-critical text.

### Display Heading Scale
| Class | Usage |
|-------|-------|
| `rg-display-xl` | Page hero headings |
| `rg-display-lg` | Section headings |
| `rg-display-md` | Sub-section headings |
| `rg-display-sm` | Card headings |

Use `<DisplayHeading>` for display-sized marketing text instead of ad-hoc inline font sizes.

## Color System

`src/app/globals.css` is the source of truth.

| Role | Value | Usage |
|------|-------|-------|
| Teal | `#025575` | Primary brand, links, focus, key actions |
| Coral | `#C95B55` | Warm accent and selected CTA emphasis |
| Navy | `#1B314C` | Deep backgrounds and strong text |
| Slate | `#5F7081` | Secondary text and muted UI |
| Silver | `#D1D4D8` | Borders and quiet surfaces |

The app supports only light and dark themes. Do not restore the old multi-preset theme system.

## Marketing Section Structure

Hero sections should use a real image or video signal, with text layered over the media when appropriate:

```tsx
<section className="rg-page-hero" data-screen-label="Section Name">
  <div className="rg-hero-media" aria-hidden="true">
    <Image src="/images/..." alt="" fill priority sizes="100vw" className="object-cover" />
  </div>
  <Reveal variant="line" delay={300}>
    <DisplayHeading as="h1" size="xl">...</DisplayHeading>
  </Reveal>
</section>
```

Do not wrap hero background `<Image>` elements in `<Reveal>`. The wrapper can break `fill` images and hurt LCP.

Content sections should use `SectionShell` and preserve `data-screen-label`:

```tsx
<SectionShell className="py-(--rg-section-y)" data-screen-label="Section Name">
  <div className="rg-sec-head mb-16">
    <Reveal>
      <DisplayHeading as="h2" size="lg">...</DisplayHeading>
    </Reveal>
  </div>
</SectionShell>
```

## Portal Structure

Portal pages should prefer:
- `PageHeader` for page title and supporting copy.
- `KpiCard` for stats.
- `SectionCard` for framed page content.
- `PortalShell`, `PortalSidebar`, `PortalHeader`, and `portal-config` for shell changes.

Portal UI should be calm, dense, and operational. Avoid marketing-style hero layouts inside the portal.

## Buttons

| Class | Description |
|-------|-------------|
| `rg-btn` | Base public button |
| `rg-btn-filled` | Dark/brand filled button |
| `rg-btn-outline` | Border button |
| `rg-btn-light` | Button for dark backgrounds |

Filled button text must remain visible. Keep the existing `rg-btn-filled` color safeguards in `globals.css`.

## Important Rules

1. No visible section eyebrow labels on marketing pages; use `data-screen-label` for TopNav only.
2. No inline font sizes on display headings.
3. Use `.webp` assets with `next/image`, `fill`, and `sizes` where images are layout media.
4. TopNav sits outside `.rg-public`, so layout-critical variable-dependent styles are intentionally inline.
5. Keep the palette and theme model aligned with `globals.css`.
