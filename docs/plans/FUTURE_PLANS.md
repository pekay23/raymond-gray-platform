# Future Plans

> Last updated: 2026-05-24

## Near-Term - Image, Brand, And Portal Polish

### Image Generation Sprint
Generate or source the remaining editorial images that still map to handoff placeholders.

| Priority | Page | Image Subject | Aspect Ratio |
|----------|------|---------------|--------------|
| P1 | Technical | Chiller plant, technician hands | 16:9 |
| P1 | Technical | BMS dashboard, control room screens | 16:9 |
| P1 | Workplace | Office breakout, plants, daylight | 16:9 |
| P1 | Hospitality | Housekeeper, folded linen | 16:9 |
| P1 | Hospitality | Turn-down service, brass key | 16:9 |
| P1 | EV | Charging bay, cable detail | 16:9 |

Style guide: editorial photography, warm professional light, realistic West African context where useful, no text burned into images, and enough negative space for page composition.

### Brand Refinements
- Confirm Gotham web licensing for production use.
- Replace favicon/app icons with final RG monogram assets.
- Add final header and sign-in logo lockups from `public/images/logos/`.

## Medium-Term - Portal Polish

### Admin Portal
- Company PATCH UI.
- Facility and equipment PATCH UI.
- Task checklist surfacing and comments model.
- Dispatch filtering by skill, availability, and proximity.
- Distance-to-site / ETA in live technician tools.
- Reports and exports.

### Client Portal
- Storage-backed document library.
- Monthly report viewer.
- Invoice history and payment tracking.

### Technician Portal
- Richer task detail with checklist, photos, and notes.
- Parts/materials tracking.
- Storage-backed job photo upload.

## Medium-Term - Phase 6 Hardening

- Granular Supabase RLS policies per role/company/assignment.
- `SiteSetting` model and admin UI for public contact details.
- Storage bucket policies for avatars, logos, equipment docs, and job photos.
- Branded transactional email templates.
- Forgot-password/reset/email-confirm end-to-end verification.
- Dead-code cleanup for legacy theme and NextAuth/Neon leftovers.

## CMS And Content

### Activity Feed / Updates
The homepage updates section currently uses hardcoded data. Future plan:
1. Add a `Post` model with date, category, title, body, and author fields.
2. Add an admin create/edit interface.
3. Add a paginated `GET /api/posts` endpoint.
4. Replace hardcoded frontend data with cached API data.

### Service Pages
Consider moving service page content to a CMS or database only if non-developer editing becomes a real need. Current hardcoded content is fast, simple, and reliable.

## Long-Term Platform Features

### Booking & Scheduling
- Online booking for standard services.
- Calendar-based scheduling with technician availability.
- Automated confirmation emails and reminders.
- Recurring service scheduling.

### Asset Management
- Property/building registry with floor plans.
- Equipment inventory with service history.
- Asset Health Index dashboard.
- Preventive maintenance scheduling.
- Capital expenditure planning and tracking.

### Fleet Management
- Vehicle registry with VIN, make, model, and year.
- Service history and upcoming PPM schedule.
- Charging infrastructure monitoring.
- Fleet analytics.

### Financial Reporting
- Monthly reporting per property.
- Budget vs actual tracking.
- Invoice generation and payment tracking.
- Export to PDF/Excel.

### Mobile App
- Technician app for field work.
- Client app for service requests and status.
- Push notifications for job updates.

## Technical Debt & Infrastructure

### Performance
- Image optimization audit for large WebP assets.
- `next/cache` for API-driven public content.
- Consider CDN-backed image delivery if needed.
- Lazy load below-fold images.

### Code Quality
- Add or refresh error boundaries for route segments.
- Add `not-found.tsx` where route segments need custom empty states.
- Add Playwright coverage for critical user flows.
- Continue strict TypeScript cleanup.

### SEO
- Add structured data for Organisation, Service, and FAQ schemas.
- Verify sitemap and robots coverage.
- Ensure all pages have unique metadata and Open Graph images.

### Accessibility
- Full WCAG 2.1 AA audit.
- Keyboard navigation testing.
- Screen reader testing.
- Color contrast verification.
- Focus indicator review.

### DevOps
- CI/CD pipeline.
- Preview deployments for PRs.
- Automated type checking in CI.
- Automated Lighthouse audits.
- Database backup schedule.

## Phase 4: Intelligence & Financial Automation

### Automated & Manual Task Generation
- **IoT Webhooks**: Endpoints to receive sensor data and automatically generate tasks or work orders (`TaskSource.IOT_SYSTEM`).
- **Manual Override**: Admins and staff can create tasks manually (e.g., reported by facility daily workers) and edit auto-created tasks. This ensures flexibility because sensor values may not always be accurate, and issues might not always be reported by an IoT device.

### Flexible Invoicing System
- **Custom Payment Methods**: Since third-party processors like Stripe are not used, the invoicing system supports configurable manual payment methods (e.g., Bank Transfer, Check).
- **PDF Invoices**: Tasks can be invoiced upon completion. Generated invoices can be downloaded as PDFs and include the preferred payment methods and instructions for the client.

