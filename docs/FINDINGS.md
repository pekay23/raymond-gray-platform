# Findings: Raymond Gray Platform Remodel

## Project Overview
Modernization of the Raymond Gray platform by integrating design handoff assets into the Next.js/Tailwind v4 system while preserving the PortalShell functional integrity.

## Current State
- **Infrastructure**: Successfully migrated from `npm` to `bun`.
- **Database**: Prisma 7 configured with `prisma.config.ts` and `PrismaNeon` adapter to resolve P1012 validation errors.
- **Frontend**: Tailwind v4 + shadcn/ui.
- **Assets**: 160+ images in `/public/` and handoff bundle.
- **Portals**: Three variants identified (Admin, Client, Technician) sharing a `PortalShell` component.

## Architecture
- **Marketing/Public**: To be replaced with new handoff design (Glassmorphism, OKLch colors, Fraunces/Inter typography).
- **Portal Shell**: Strictly preserved for functional stability.
- **Design Tokens**: `raymond-gray-handoff/project/assets/tokens.css` is the source of truth for the new aesthetic.

## Identified Technical Debt/Risks
- **Motion**: Custom CSS-based animations (`r-fade`, `r-line`) from handoff need to be converted to Tailwind utilities or React components.
- **Assets**: Large library of images needs curation and optimization for Next.js Image component.
- **Typography**: Integration of "Fraunces" (Display) and "Inter" (Sans) as primary variables.
