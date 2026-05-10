# Services Index: The Gold Standard

This document defines the reference state for the Services marketing page (`/services`). It follows the "Golden Standard" established on the homepage but adapted for service-line navigation.

## 1. Page Architecture

The Services page is designed as a high-fidelity directory that routes users into the specific service vertical depths.

### Section Sequence
1.  **HeroSection**: A mid-height cinematic hero (`min-h-[60svh]!`) that introduces the "Integrated Scope" concept.
2.  **Core Services Grid**: A responsive grid featuring the three primary pillars:
    - Technical Services
    - Workplace Support
    - Hospitality & Housekeeping
3.  **Specialist & EV Section**: A distinct section for high-value vertical services:
    - EV & Automotive
    - Construction Finishing
    - Specialist Bespoke Projects

---

## 2. Card Component Standard

Every service card on this page must adhere to the following:

### Visual Specs
- **Image Aspect Ratio**: Use `aspect-4/3` for core cards to ensure consistent vertical rhythm.
- **Backgrounds**: Cards use `.webp` assets optimized for cinematic lighting.
- **Interactions**: Cards feature subtle hover states and link-arrow indicators matching the brand's `.rg-link-arrow` utility.

### Typography
- **Numbers**: Use `eyebrow` labels (e.g., `i.`, `ii.`) in `font-mono` to maintain a disciplined, technical aesthetic.
- **Headings**: `DisplayHeading` with `size="md"` or `"sm"`.

---

## 3. Performance & Asset Integrity

- **Hero Asset**: The main hero image (`hero-services-index.webp`) MUST have the `priority` prop and no `Reveal` wrapper to ensure instant page paint.
- **Unique Assets**: All images on this page must be unique from the sub-page heroes. For example, `card-technical.webp` on the index page should be a different asset from `hero-technical.webp` on the deep-service page.

---

## 4. Technical Checklist

- [ ] Hero image paints instantly (LCP < 1.5s).
- [ ] No layout shifts when the service cards load.
- [ ] Mobile view collapses to a single column while maintaining image focus.
- [ ] All links point to the correct `/services/*` sub-routes.
