# Workplace Support Gold Standard — Raymond Gray Marketing Platform

This document defines the "Gold Standard" for Workplace Support landing pages, established during the full content restructure and visual elevation of the Workplace service page.

## 1. Core Architecture
*   **Seven Pillars Pattern**: Full content parity with handoff specifications (Concierge, Moves, Security, Fit-out, Travel, Logistics, Wellbeing).
*   **Cinematic Intro**: Use a full-bleed panoramic image (`21:9`) with a technical grid background overlay to transition from Hero to core content.
*   **Vertical Rhythm**: Use tight section transitions (`pt-0`, negative margins) to maintain a seamless narrative flow.

## 2. Interactive Systems
*   **Slide-and-Highlight Lists**: All service-line lists must implement the standard hover pl-7 transition for interactive depth.
*   **The Logistics Desk**: A dedicated dark-immersive section (`bg-[#0a0a0a]`) specifically for Travel & Ground Transport.
    - Includes a glassmorphic data-summary box (`backdrop-blur-md`).
    - Uses high-contrast monospaced point lists for operational clarity.

## 3. Visual Performance
*   **Atmospheric Glow**: The Performance Metrics slab uses a CSS-based centered radial light pool instead of geometric grids to reduce visual noise and highlight large numerical data.
*   **Human-Centric Slab**: The final section uses a soft background (`bg-rg-bg-2`) and biophilic imagery to emphasize the "Human Experience" pillar.

## 4. Engineering Standards
*   **LCP Priority**: Background images in the top 60% of the page (including the Travel Logistics background) must have the `priority` prop.
*   **Asset Logic**: All images must be 2k/4k WebP, stored in `/images/sections/workplace/`.

---
*Established: May 2026*
