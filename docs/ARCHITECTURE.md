# System Architecture

## Technical Stack
- **Framework**: Next.js 16 (App Router, Turbopack)
- **Language**: TypeScript (Strict Mode)
- **Database**: PostgreSQL (Neon) via Prisma ORM
- **Auth**: NextAuth.js
- **Styling**: Tailwind CSS 4.0 + Custom CSS Design System (`globals.css`)
- **Runtime**: Bun (primary) or Node.js 20+
- **Hosting**: Vercel

## Route Architecture
```
app/(marketing)/           → Public marketing website (no auth required)
  page.tsx                 → Homepage
  about/                   → About & Contact
  services/                → Services index + sub-pages
    ifm/                   → Integrated Facility Management
    engineering/           → Technical / Engineering
    workplace/             → Workplace Support
    hospitality/           → Hospitality & Housekeeping
    vehicle-repairs/       → EV & Automotive
    construction/          → Specialist & Bespoke
  discovery/               → Pre-Mobilisation form
  contact/                 → Contact page

app/(portal)/              → Authenticated portals (Admin, Client, Technician)
  admin/                   → Admin portal
    dashboard/             → System overview, charts, pipeline
    inquiries/             → Inquiry list + [id] detail
    vehicle-bookings/      → Vehicle booking list + [id] detail
    users/                 → User management
    discovery/             → Discovery reports + new + [id]
    technician-monitor/    → Live technician tracking
    settings/              → Portal settings
  client/                  → Client portal
    dashboard/             → Overview, stats, active jobs
    requests/              → Request list + [id] detail
    profile/               → Client profile
  technician/              → Technician portal
    dashboard/             → Jobs overview, stats
    jobs/                  → Inquiry jobs + [id] detail
    vehicle-jobs/          → Vehicle jobs list + [id] detail
    discovery/             → Job history
    profile/               → Technician profile
app/api/                   → API routes
```

## Key Design Decisions

### 1. Marketing Site as Editorial Experience
The marketing site follows a Relats and Palo Alto Networks-inspired editorial design — full-width sections with a little padding on the edges with scroll-driven TopNav that dynamically shows the current section name.

### 2. SectionShell Pattern
All marketing sections use `<SectionShell>` for consistent padding, background, and width. It passes through all HTML attributes (including `data-screen-label`) for TopNav integration.

### 3. Section Tracking via `data-screen-label`
The `TopNav` component reads `data-screen-label` from `<section>` and `<SectionShell>` elements to display the current section title. This is how the nav updates as you scroll.

**Rules:**
- Every major section MUST have a `data-screen-label` attribute.
- Labels should be clean, human-readable names (e.g., `"Mission & Vision"`, not `"Home / Mission"`).
- Section eyebrow labels (like `A`, `B`, `01`, `02`) are NOT rendered in the visible page — only `data-screen-label` drives the nav.

### 4. CSS Variable Scoping
CSS variables are scoped to `.rg-public` in `globals.css`. The `TopNav` sits outside this scope, so it uses **inline styles** for layout-critical properties (background, backdrop-filter, padding). This is intentional — do not refactor TopNav to use CSS variables unless you resolve the scoping issue first.

### 5. Image Assets
All marketing images use `.webp` format stored in `/public/images/`. The `next/image` component with `fill` prop and explicit `sizes` attribute is required for all images.

## Component Architecture

### Public Components (`src/components/public/`)
| Component | Purpose |
|-----------|---------|
| `TopNav` | Scroll-driven navigation header with section tracking |
| `Footer` | Global footer with sitemap, contact, copyright |
| `SectionShell` | Consistent section wrapper with padding/variant |
| `DisplayHeading` | Typography component for display-sized headings |
| `MotionTabs` | Animated pill-style navigation tabs |
| `Reveal` | Intersection Observer-based reveal animation wrapper |

### Barrel Export
All public components are exported via `src/components/public/index.ts`. Import from `@/components/public` — never import individual files directly.

## Database
- **ORM**: Prisma with PostgreSQL
- **Schema**: `prisma/schema.prisma`
- **Migrations**: Use `bun x prisma migrate dev --name <description>` for schema changes
- **Client**: Generated to `src/generated/prisma`
