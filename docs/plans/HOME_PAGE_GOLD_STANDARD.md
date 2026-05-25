# Homepage: The Gold Standard

This document defines the technical and visual "Gold Standard" for the Raymond Gray marketing platform's homepage. All future service and landing pages should adhere to these established patterns.

## 1. Core Architecture

The homepage is composed of a sequence of modular components designed for maximum editorial impact and technical performance.

### Section Sequence
1.  **HeroSection**: High-impact entry with parallax background.
2.  **ServiceStripSection**: Fast-access navigation to core disciplines.
3.  **FoundationsSection**: Deep narrative background with smooth parallax.
4.  **ApproachSection**: Dual-image narrative with layered white gradients.
5.  **QuoteSlabSection**: Full-width dark immersive banner.
6.  **CommitmentsSection**: The "Four Commitments" grid with high-visibility background.
7.  **MissionVisionSection**: Brand authority with cinematic macro imagery.
8.  **UpdatesSection**: Recent activity feed.
9.  **FinalCtaSection (Connect)**: Immersive conversion point.

---

## 2. Visual Design System

### Image Treatment
- **Aspect Ratios**: Default to `aspect-video`, `aspect-21/7`, or `aspect-16/6` for wide banners.
- **Object Position**: Critical backgrounds should use `object-top` or specific percentages (e.g., `object-[80%_center]`) to avoid watermarks or to focus on specific architectural details.
- **Brightness**: Immersive dark sections use `brightness-[0.35]` to ensure text legibility.
- **Overlays**: 
    - **Light Sections**: Use `bg-linear-to-r from-white via-white/70 via-30% to-transparent` to balance image visibility and text readability.
    - **Dark Sections**: Use `bg-black/50` or `bg-slate-900/80` for depth.

### Typography
- **Headings**: Use `<DisplayHeading>` with `size="xl"` or `"lg"`. Emphasize keywords with `<em>` for the characteristic italic serif style.
- **Ledes**: Standardize on `className="rg-lede"` for introductory paragraphs.

---

## 3. Performance & Motion

### LCP Optimization (Critical)
- **Priority Loading**: All "above the fold" or primary background assets MUST have the `priority` prop.
- **Reveal Delay**: Avoid wrapping primary hero or large background images in `<Reveal variant="img">` as this delays the browser's initial paint and triggers LCP warnings. Instead, use static `div` containers or `motion.div` with initial `opacity: 1`.

### Framer Motion Standards
- **Relative Containers**: The `<main>` tag and all section containers MUST have `className="relative"` to ensure Framer Motion's `useScroll` calculates offsets correctly.
- **Parallax**: Keep parallax scales subtle (e.g., `[1.02, 1]`) to avoid the "zoomed-in" low-res look.

---

## 4. Technical Checklist for New Pages

Before pushing changes, verify:
- [ ] No LCP warnings in the browser console.
- [ ] No "non-static position" warnings from Framer Motion.
- [ ] All images are `.webp` and sized for 2k/4k retina displays.
- [ ] Gradients are balanced (neither too "foggy" nor too sharp).
- [ ] Mobile responsive padding (`px-(--rg-pad-x)`) is consistent.
