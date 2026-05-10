# EV & Automotive Services: The Gold Standard

This document defines the reference state for the **EV & Automotive** service page (`/services/vehicle-repairs`). It transitions the service narrative from marketing to a high-fidelity **Technical Ledger** manual.

## 1. Page Architecture

The page follows a rigorous **5-Track Ledger** sequence. Each track is a standalone `SectionShell` with a unique `data-screen-label` to enable precise navigation tracking.

### The 5-Track Sequence
1.  **Philosophy Section**: A wide-span strategic declaration (`max-w-5xl`) rejecting the "Garage" concept in favor of engineering discipline.
2.  **Track I: EV Procurement**: Independent advice and TCO analysis for vehicle sourcing.
3.  **Track II: EV Maintenance**: Specialized PPM and battery diagnostics for electric fleets.
4.  **Track III: ICE (Internal Combustion Engine)**: Heavy and light-duty mechanical servicing for traditional petrol/diesel fleets.
5.  **Track IV: Fleet Management**: Operational oversight, telemetry, and dispatch optimization.
6.  **Track V: Infrastructure Strategy**: Site readiness, charging hardware, and smart-load design.

---

## 2. Technical Ledger Design System

Every track must follow the "Manual Specification" aesthetic established in the refactor:

### Visual Specs
- **Strategic Intros**: Every track starts with a mono-spaced eyebrow label (e.g., `— EV Procurement`), a large `DisplayHeading`, and a high-density narrative paragraph.
- **Protocol Numbering**: Process steps use `18px` mono-spaced numbers (`01`, `02`) and high-contrast titles.
- **Vertical Rhythm**: Each section is separated by a `pt-32` gap and a `border-t border-rg-line` rule.

### Asset Standards
- **Sourcing Image**: Use `aspect-4/5` with a `mt-16` offset to align with the process checklist.
- **Fleet Dashboard**: Use native **16:9 (aspect-video)** to preserve UI legibility in the wider `lg:grid-cols-2` space.
- **ICE Engineering**: Use `aspect-video` or `aspect-square` with a `mt-16` offset.

---

## 3. Integration Standards

- **IFM Integration Slab**: The "One Partner" advantage must be presented as a high-contrast dark slab (`bg-slate-950`) to signal the shift from operational data to strategic partnership.
- **Acronym Expansion**: Acronyms like **TCO** (Total Cost of Ownership) and **ICE** (Internal Combustion Engine) must be expanded in headers for non-technical clarity.

---

## 4. Technical Checklist

- [ ] Every technical track has a unique `data-screen-label`.
- [ ] Transition borders and `pt-32` padding are consistent across all section breaks.
- [ ] All technical process points are wrapped in a `Reveal` with staggered delays.
- [ ] Hero image uses the `priority` prop and `rg-hero-media` framework class.
- [ ] Mobile view maintains the vertical ledger flow without horizontal overflows.
