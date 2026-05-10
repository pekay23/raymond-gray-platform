# Construction & Specialist Services: The Gold Standard

This document defines the reference state for the **Construction & Specialist** service page (`/services/construction`). It unifies high-end "Construction Finishing" with the flagship BMHFM building product and bespoke residential facility management.

## 1. Page Architecture

The page utilizes a high-density, editorial manual layout with long vertical flow and spacious grid separations (`1fr:1.2fr`) to present comprehensive engineering content alongside cinematic photography.

### Section Sequence
1.  **Editorial Hero**: High-contrast dark media overlay with macro architectural texture.
2.  **Narrative Philosophy**: Statement-scale italic typography bridging IFM and Private Client mandates.
3.  **Track I: Construction Finishing, Furnishing & Interior Décor**: Grid-based narrative detailing Design, Works, and Furnishing scopes.
4.  **The Raymond Gray Finishing Standard**: A dedicated high-contrast dark slab defining craftsmanship and engineering disciplines.
5.  **Flagship: BUILD MY HOME FOR ME®**: Comprehensive dark-mode environment comprising Core Promise, 5-Phase Scroll, Operating Policies, Project Team breakdown, and 180-Day Support details.
6.  **Track II: Residential Facility Management**: Structured care mandates featuring "What We Cover" section rules and split-grid systems listing.
7.  **The Pathway**: Pre-CTA narrative reinforcing private introductory standards.

---

## 2. Design & Typography Standards

- **High-Contrast Overrides**: All dark-mode slabs (BMHFM, Finishing Standard) use direct, bulletproof background colors (`#0a0f14`, `#1a1a1a`) with explicit text-override syntax (`text-white!`) to guarantee visibility and ignore global theme scoping collisions.
- **Editorial Typography**:
    - Headers utilize explicit serif-italic tags (`DisplayHeading` with `<em>`) for keyword emphasis.
    - Body copy uses high-legibility track lists with standard mono-numbering.
- **Flagship Presentation**: BMHFM features the hero-scale font tracking (`text-[clamp(64px,12vw,180px)]`) and large superscript registered trademarks (`®`).

---

## 3. Asset Guidelines

All images are optimized as high-resolution WebP files hosted within page-specific subfolders:

- **Hero Media**: `/images/heros/hero-specialist.webp` (16:9 cinematic detail, high contrast).
- **Track I - Master**: `/images/sections/construction/bespoke.webp` (`aspect-4/5`).
- **Track I - Detail A**: `/images/sections/construction/finishing-details-2.webp` (`aspect-4/5`).
- **Track I - Detail B**: `/images/sections/construction/finishing-details-3.webp` (`aspect-4/5`).
- **Flagship Overlay**: `/images/sections/construction/bmhfm.webp` (dusk architecture under a layered dark linear gradient).
- **Residential Slab**: `/images/sections/construction/residential-fm.webp` (`aspect-square` structural balance).

---

## 4. Technical Controls Checklist

- [x] **Trademark Compliance**: Every occurrence of "BUILD MY HOME FOR ME®" correctly utilizes the registered symbol (`®`) without shorthand aliases.
- [x] **Safe-Contrast Tokens**: Multi-layer background-linear stacks decouple image opacity from overlay darkness ensuring legibility.
- [x] **Syntax Compliance**: All CSS utilizes modern tailwind syntax (`bg-linear-to-b`) and postfix override flags (`class!`) avoiding IDE parser warnings.
- [x] **Dynamic Layouts**: Uses staggered `Reveal` triggers, maintaining strict logic that content is never hidden due to animation stalls.
- [x] **Path Accuracy**: All internal reference mapping accurately resolves to local optimized assets with 100% uptime integrity.
