# IFM Page Gold Standard — Raymond Gray Marketing Platform

This document defines the technical and visual "Gold Standard" for service-level landing pages on the Raymond Gray platform, established during the finalization of the Integrated Facilities Management (IFM) page.

## 1. Visual Architecture
*   **Z-Pattern Contrast**: Alternate between light sections (white background) and dark immersive banners (full-bleed imagery or `bg-[#0a0a0a]`).
*   **Header Pattern**:
    - **Eyebrow**: Uppercase, monospaced (`font-mono`), `text-[10px]`, `tracking-widest`. No prefix characters (e.g., no "-").
    - **Heading**: `size="xl"`, `text-center`, single-line if possible.
    - **Spacing**: `mb-12` for the header group, with tightened `pt-0` for the section shell.
*   **Aspect Ratios**: 
    - Main section images: `aspect-21:9` (Cinematic Panoramic).
    - Feature backgrounds: `absolute inset-0` with `object-cover`.

## 2. Technical Branding
*   **Abstract Textures**:
    - Use `trace-bg.webp` at high opacity (`0.8`) behind technical timelines to add architectural depth.
    - Use `grid-bg.webp` at lower opacity (`0.15`) for subtle drafting-paper textures.
*   **Timeline Geometry**:
    - Use rotated diamonds (`rotate-45`) instead of circles for timeline nodes.
    - Add `group-hover:scale-125` for micro-interaction on nodes.
*   **Audit Checklist**:
    - Present checklists on dark backgrounds using a "Technical Document" style.
    - Include a header with `v1.0` versioning and a `Required` tag in monospaced font.
    - Use `backdrop-blur-sm` on the container for a premium glassmorphic effect.

## 3. Interaction Design
*   **Service Lists**: 
    - Implement "Slide-and-Highlight" logic: `hover:pl-7 transition-all duration-300`.
    - Ensure all headings in a grid row have a `min-h` (e.g., `min-h-[3rem]`) to maintain horizontal alignment of descriptions.

## 4. Performance Standards (LCP)
*   **Priority Loading**: Every background image in the top 50% of the page MUST have the `priority` prop.
*   **Asset Specs**: All images must be **2k/4k WebP** format and stored in page-specific subfolders (e.g., `/images/sections/ifm/`).

## 5. Layout Integrity
*   **Vertical Rhythm**: 
    - Use `pb-0` on sections where the last internal element already has padding (e.g., Pillar grid items).
    - Use `!pt-0` or negative margins (`mt-[-2rem]`) if necessary to override container defaults and keep sections tightly connected.

---
*Established: May 2026*
