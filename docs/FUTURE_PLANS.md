# Future Plans

> Last updated: 2026-05-07

---

## Near-Term (Phase 4–5) — Image & Typography Polish

### Image Generation Sprint
Generate 6 editorial images to fill the handoff's image placeholder slots. These are the **only major gap** between the handoff designs and the current production site.

| Priority | Page | Image Subject | Aspect Ratio |
|----------|------|---------------|-------------|
| P1 | Technical | Chiller plant, technician hands | 16:9 |
| P1 | Technical | BMS dashboard, control room screens | 16:9 |
| P1 | Workplace | Office breakout, plants, daylight | 16:9 |
| P1 | Hospitality | Housekeeper, folded linen | 16:9 |
| P1 | Hospitality | Turn-down service, brass key | 16:9 |
| P1 | EV | Charging bay, cable detail | 16:9 |

**Style guide**: Editorial photography (relats.com style). Cinematic, shallow depth-of-field, warm lighting, negative space for text overlays. No text burned into images.

### Typography Refinements
- Fix marquee track to use display font (Instrument Serif italic) instead of mono text
- Consider Fraunces as alternative display font (matches handoff) — requires client approval

---

## Medium-Term — Portal Development

### Client Portal (`/client/`)
- Dashboard with property overview, service request status, financial summary
- Service request submission and tracking
- Document library (contracts, SLAs, reports)
- Monthly report viewer
- Invoice history and payment tracking

### Technician Portal (`/technician/`)
- Job queue and assignment management
- Service request details with photos, notes, timeline
- Time tracking and completion workflow
- Parts/materials tracking
- GPS check-in/check-out

### Admin Portal (`/admin/`)
- Client management (CRUD)
- Technician management and scheduling
- Service catalogue management
- Report generation and export
- System configuration (SLAs, response times, pricing)

---

## Medium-Term — CMS Integration

### Activity Feed / Updates
The homepage "Updates" section currently uses hardcoded data. Future plan:
1. **Database model**: `Post` with fields for date, category, title, body, author
2. **Admin interface**: Create/edit posts from the admin portal
3. **API endpoint**: `GET /api/posts` with pagination
4. **Frontend**: Replace hardcoded `updates` array with `fetch` from API
5. **Caching**: Use `next/cache` with hourly revalidation

### Service Pages
Consider moving service page content (disciplines, scope lists) to a CMS or database to allow non-developer edits. Low priority — current hardcoded approach is fast and reliable.

---

## Long-Term — Platform Features

### Booking & Scheduling
- Online booking for standard services (cleaning, pest control, AC servicing)
- Calendar-based scheduling with technician availability
- Automated confirmation emails and reminders
- Recurring service scheduling (monthly cleaning, quarterly HVAC)

### Asset Management
- Property/building registry with floor plans
- Equipment inventory with service history
- Asset Health Index (AHI) dashboard
- Preventive maintenance scheduling
- Capital expenditure planning and tracking

### Fleet Management (EV & Auto)
- Vehicle registry with VIN, make, model, year
- Service history and upcoming PPM schedule
- Charging infrastructure monitoring
- Fleet analytics (utilisation, cost per km, downtime)

### Financial Reporting
- Monthly reporting per property
- Budget vs. actual tracking
- Invoice generation and payment tracking
- Export to PDF/Excel

### Mobile App (React Native)
- Technician app for field work (photos, checklists, GPS)
- Client app for service requests and status tracking
- Push notifications for job updates

---

## Technical Debt & Infrastructure

### Performance
- [ ] Image optimisation audit — some `.webp` files exceed 4MB (e.g., `helpdesk.webp` at 4.4MB, `security.webp` at 4.1MB)
- [ ] Implement `next/cache` for any API-driven content
- [ ] Consider CDN for image delivery (Cloudinary or Vercel Image Optimisation)
- [ ] Lazy load below-fold images with `loading="lazy"`

### Code Quality
- [ ] Add error boundaries (`error.tsx`) for all route segments
- [ ] Add `not-found.tsx` for all route segments
- [ ] Add E2E tests (Playwright) for critical user flows
- [ ] TypeScript strict mode audit — eliminate any `any` types

### SEO
- [ ] Add structured data (JSON-LD) for Organisation, Service, FAQ schemas
- [ ] Add `sitemap.xml` generation
- [ ] Add `robots.txt`
- [ ] Ensure all pages have unique meta descriptions
- [ ] Add Open Graph images for social sharing

### Accessibility
- [ ] Full WCAG 2.1 AA audit
- [ ] Keyboard navigation testing
- [ ] Screen reader testing
- [ ] Colour contrast verification on all sections
- [ ] Focus indicators on all interactive elements

### DevOps
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Preview deployments for PRs
- [ ] Automated type checking in CI
- [ ] Automated Lighthouse audits
- [ ] Database backup schedule

---

## Design System Evolution

### Component Library
- Extract reusable components into a documented component library
- Add Storybook or similar for component documentation
- Create design tokens as a shared package (if multi-project)

### Dark Mode
- The design system already has `--invert-*` tokens
- Full dark mode toggle could be implemented with `data-theme="dark"` on `<html>`
- Low priority — current light theme is the client's brand preference

### Responsive Audit
- Test all pages at 320px, 768px, 1024px, 1440px, 1920px breakpoints
- Ensure touch targets are ≥44px on mobile
- Verify no horizontal scroll on any page
- Test on real devices (iPhone, Android, iPad)

---

## Post-Optimization Image Polish

### Restoring Reveal Animations
During the initial development and high-fidelity image replacement sprint (May 2026), several `<Reveal variant="img">` wrappers were removed from hero and primary background images to solve Largest Contentful Paint (LCP) performance warnings. 

**Plan**: Once the high-quality assets are finalized and the site is ready for production (Vercel/Netlify), these animations should be re-evaluated and potentially re-added to maintain the premium editorial feel.

**Affected Components/Pages:**
- **Homepage**: `FoundationsSection`, `ApproachSection`, `QuoteSlabSection`, `CommitmentsSection`, `MissionVisionSection`.
*Note: Homepage Hero uses motion.div and should remain prioritized.*
- **Service Heroes**: `IFM`, `Technical`, `Workplace`, `Hospitality`, `EV & Automotive`, `Specialist`.

**Implementation Note**: When re-adding `Reveal`, ensure the `priority` prop remains on the `Image` component. If LCP issues persist in production, consider using `framer-motion`'s `usePresence` or a custom CSS-only reveal that doesn't hide the element from the browser's preload scanner.

