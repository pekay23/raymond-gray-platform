# Hospitality & Housekeeping Gold Standard — Raymond Gray Marketing Platform

This document defines the "Gold Standard" for Hospitality & Housekeeping landing pages, finalized during the full service-pillar expansion.

## 1. Core Architecture
*   **Seven Pillars Expansion**: Achieved 100% content parity with handoff (Janitorial, Hygiene, Catering, Waste, Boardroom, Events, Landscaping).
*   **Cinematic Standards Intro**: Use a high-fidelity panoramic image (`21:9`) to visualize "Presentation Standards" immediately following the Hero section.
*   **Vertical Stacking**: The "Where We Operate" section uses a centered vertical stack for sector items to emphasize editorial rhythm and premium focus.

## 2. Integration Logic
*   **The Connected Teams Slab**: A dedicated dark-immersive section (`bg-[#0a0a0a]`) featuring a `trace-bg.webp` background.
    - Explicitly documents the engineering-cleaning sync logic.
    - Uses a glassmorphic container with monospaced feature points to convey "Managed Systems" rather than just "Services."

## 3. Visual Identity
*   **High-Contrast Presentation**: Heavy use of pure matte black backgrounds transitioning into clean white editorial sections to represent "Precision Cleanliness."
*   **Atmospheric Metrics**: Statistics sections must use the CSS-based Atmospheric Glow (Radial Gradient) to anchor data without geometric noise.

## 4. Engineering Standards
*   **Dynamic CTA**: The `FinalCtaSection` must use the `title` prop to provide service-specific calls-to-action (e.g., "Discuss Hospitality Services").
*   **LCP Performance**: The first service pillar image in any list must implement `priority={idx === 0}` to satisfy Largest Contentful Paint (LCP) targets.

---
*Established: May 2026*
