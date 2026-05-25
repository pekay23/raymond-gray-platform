# Post-Optimization Tasks

This document tracks UI and performance refinements that were deferred during the initial high-fidelity image integration sprint.

## 1. Visual Polish — Reveal Animations

To achieve optimal LCP (Largest Contentful Paint) scores during the image replacement phase, we temporarily removed the `<Reveal variant="img">` wrappers from several key background images. These should be restored once the site is deployed to a high-performance environment (Vercel/Netlify).

### Tasks
- [ ] **Homepage Foundations**: Restore `Reveal` to the background image in `src/components/marketing/FoundationsSection.tsx`.
- [ ] **Homepage Approach**: Restore `Reveal` to `approach-hero.webp` and `sla-agreement-v2.webp` in `src/components/marketing/ApproachSection.tsx`.
- [ ] **Homepage Quote**: Restore `Reveal` to the background in `src/components/marketing/QuoteSlabSection.tsx`.
- [ ] **Homepage Commitments**: Restore `Reveal` to the background in `src/components/marketing/CommitmentsSection.tsx`.
- [ ] **Homepage Mission/Vision**: Restore `Reveal` to the image in `src/components/marketing/MissionVisionSection.tsx`.
- [ ] **Service Heroes**: Restore `Reveal` to the hero images in:
    - `/services/ifm`
    - `/services/engineering`
    - `/services/workplace`
    - `/services/hospitality`
    - `/services/vehicle-repairs`
    - `/services/construction`

## 2. Performance Re-Verification

- [ ] **Lighthouse Audit**: Run a full production build audit on Vercel.
- [ ] **Image Compression**: Verify that the new high-res WebP images (2k/4k) are being effectively compressed by Vercel's edge optimization without losing their editorial quality.
- [ ] **Scroll Parallax**: Confirm that the parallax effects in `FoundationsSection` and `HeroSection` remain smooth with the new high-resolution assets.

## 3. SEO & Metadata

- [ ] **Alt Text Audit**: Ensure every new high-fidelity image has descriptive, keyword-rich alt text that reflects the "Raymond Gray" premium brand identity.
