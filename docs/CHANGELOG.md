# Changelog

All notable changes to the Raymond Gray Platform are documented here.

---

## [Unreleased] - 2026-05-28

### Added
- **Mobile bottom nav** (`MobileBottomNav`): thumb-zone navigation with primary destinations + "More" (single drawer trigger). Desktop keeps the sidebar.
- **44px touch-target floor** on coarse pointers (scoped to `.rg-portal`), preserving compact desktop density.
- Mobile **card views** for `admin/companies`, `equipment`, `inquiries`, `inventory`, `updates` list pages.
- TOTP secret **encryption at rest** (AES-256-GCM, backward-compatible with legacy plaintext).
- `docs/plans/PAGINATION_PLAN.md` — design for server-side pagination of heavy tables.
- Composite DB index `Notification(userId, createdAt)` (run `prisma db push`).

### Changed
- Mobile header: removed the redundant hamburger (bottom-nav "More" replaces it); breadcrumbs are desktop-only; mobile shows the portal name.
- Sidebar logo → `next/image` (rendered size unchanged).
- Decorative off-brand colors → semantic tokens across shared components + domain dashboards (status palette + per-area accents preserved).
- Safe-area insets on header + bottom nav; `PageHeader` actions wrap on mobile.

### Fixed
- **TOTP disable** now re-verifies a current code (a hijacked session can't strip 2FA).
- Stop-impersonation redirect (homepage → `/admin/dashboard`).
- `MobileSheet` missing dialog description (Radix a11y warning).
- `aria-label`s added to icon-only buttons across several admin pages.

---

## [Unreleased] - 2026-05-26

### Fixed & Changed — Mobile UX & Infrastructure
- **iOS Safe Area**: Added `env(safe-area-inset-top)` to fixed top navigation to prevent content from being obscured by the iPhone notch.
- **Viewport Stability**: Enforced `maximumScale: 1`, `userScalable: false`, and `viewportFit: "cover"` in the root layout to stop auto-zooming on input focus on iOS.
- **Overflow Control**: Applied `overflow-x-hidden` globally to `html` and `body` across public and portal layouts to eliminate mobile horizontal jitter.
- **Settings Tabs**: Refactored portal settings tabs to use a responsive, wrapping pill design (`inline-flex`, `flex-wrap`) adopted from the Aerojet Academy system, fixing mobile grid blowouts.
- **Dependencies**: Installed `@upstash/redis` and `@upstash/ratelimit` to resolve optional module resolution errors during build in `rate-limit.ts`.

### Security & Code Quality Audit
- **Linting:** Resolved all remaining `react-hooks/set-state-in-effect`, `@typescript-eslint/no-unused-vars`, and `@typescript-eslint/no-explicit-any` warnings across the Admin and Technician portals. The codebase now passes the `bun run lint` pipeline with zero errors.
- **Security Audit:** Validated proper use of NextAuth sessions (`await auth()`) across all Next.js API routes, proper server-side restriction of critical environment secrets, and strict absence of dangerous XSS vectors (`eval`, unsafe `dangerouslySetInnerHTML`).
- **Dependencies:** Documented Next.js and PostCSS CVE vulnerabilities identified during `bun audit` for future patching.

### Added — Two-Factor Authentication (TOTP)
- **TOTP 2FA** implemented across all three portals (Admin, Client, Technician). Users can enable 2FA in Settings via QR code scan with Google Authenticator, Authy, or any TOTP-compatible app.
- **TOTP utility** (`src/lib/totp.ts`) — HMAC-SHA1 implementation with base32 decoding, QR code generation (via `qrcode`), and token verification with ±1 time-step window.
- **API routes:**
  - `GET /api/auth/totp/setup` — Generate a new TOTP secret, store it on the user record, and return a QR code data URL.
  - `POST /api/auth/totp/verify` — Verify a 6-digit code and enable two-factor for the authenticated user.
  - `POST /api/auth/totp/disable` — Disable two-factor and clear the stored secret.
  - `POST /api/auth/totp/login-challenge` — Check whether a user (by email) requires two-factor at login.
  - `POST /api/auth/totp/login-verify` — Verify a TOTP code during the sign-in flow.
- **UI component** (`src/components/portal/TotpSecurityCard.tsx`) — Reusable card with QR code display, manual key entry, 6-digit code verification, enable/disable toggle, and loading/error/empty states.
- **Sign-in flow** updated: after successful password authentication, if the user has TOTP enabled, they are prompted for a 6-digit authenticator code before being redirected to their portal.
- **Schema** — Added `twoFactorSecret` (String?) and `twoFactorEnabled` (Boolean, default false) to the `User` model.
- **Dependencies added:** `otplib`, `qrcode`, `@types/qrcode`.
- **Build verified:** `bun run build` compiles with zero TypeScript errors; all TOTP API routes appear in the build manifest.

### Added — Gemma API Script
- **`gemma_api.py`** — Python script using the `google-genai` SDK (v2.6.0) to call Gemma (`gemma-4-26b-a4b-it`) via Google AI Studio API key. Note: the old `google-generativeai` package is deprecated; `gemma-7b-it` is no longer available via the API.

---

## [Unreleased] - 2026-05-24

### Changed - Supabase, Portal IA, And Documentation
- Updated docs to reflect the current Supabase-first architecture: Supabase Postgres, Supabase Auth, Realtime, Storage, Prisma 7 with `@prisma/adapter-pg`, and Bun-only package management.
- Updated setup, architecture, infrastructure, design system, development guidelines, known issues, and roadmap docs after Phase 5 portal IA completion.
- Documented Phase 6 hardening priorities: granular RLS policies, storage policies, site settings, email verification, and dead-code cleanup.
- Corrected docs index links after moving source docs into `architecture/`, `guides/`, `audits/`, and `plans/`.

---

## [Unreleased] — 2026-05-09

### Added — Homepage Gold Standard
- **`docs/HOME_PAGE_GOLD_STANDARD.md`** — Documented the finalized design and technical patterns for the homepage.
- **`docs/SERVICES_PAGE_GOLD_STANDARD.md`** — Documented the finalized architecture and card standards for the services index page.
- **`docs/IFM_PAGE_GOLD_STANDARD.md`** — Documented the finalized architecture and standards for the IFM page.
- **`docs/WORKPLACE_SUPPORT_GOLD_STANDARD.md`** — Documented the finalized architecture and standards for the Workplace Support page.
- **`docs/HOSPITALITY_HOUSEKEEPING_GOLD_STANDARD.md`** — Documented the finalized architecture and standards for the Hospitality page.
- **`docs/POST_OPTIMIZATION_TASKS.md`** — Checklist for restoring UI animations and performing final production re-verification.

### Changed — Service Pillars & Performance
- **Hospitality & Housekeeping Gold Standard** — Fully rebuilt with 100% content parity, including Canteen/Catering, Boardroom Management, and the "Integration Advantage" slab.
- **Global CTA Optimization** — Refactored the `FinalCtaSection` to support service-specific calls-to-action across the entire platform.
- **LCP Optimization Sprint** — Achieved optimal Largest Contentful Paint (LCP) performance by removing `Reveal` animation wrappers from primary hero and background images and integrating `priority` loading props across all service pages.
- **Asset Organization** — Restructured `/public/images/sections/` into page-specific subfolders (`/home/`, `/ifm/`, `/technical/`, `/workplace/`, `/hospitality/`).

### Fixed — Motion & UX
- **Framer Motion Warning** — Resolved "non-static position" warnings globally by adding `relative` class to `<main>` tags across all marketing pages.
- **`FoundationsSection` Parallax** — Fixed explicit `position: relative` and added `priority` for the 2k background asset.

---

## [Unreleased] — 2026-05-08

### Added — Portal Completion
- **Client request detail page** (`/client/requests/[id]`) — timeline, status cards, vehicle info, completion code display.
- **Technician vehicle jobs list** (`/technician/vehicle-jobs`) — stats cards, desktop table + mobile cards pattern, parallel data fetching.
- **Vehicle Jobs + Profile nav items** in technician portal navigation.
- **`ClientEndCodeCard` component** — copyable completion code card with clipboard API.
- **`PortalError` component** — shared reusable error boundary across all portal routes.
- **`PortalLoadingSkeleton` component** — configurable loading skeleton for portal pages.
- **Error boundaries** for all portal routes (admin, client, technician).
- **Loading states** for all portal routes missing them.

### Added — Tooling & Troubleshooting
- **`docs/ANTIGRAVITY-TROUBLESHOOTING.md`** — Comprehensive guide for diagnosing and fixing missing Antigravity chat sessions caused by orphaned annotation files (`.pbtxt`). Includes PowerShell diagnosis/fix scripts, data layout reference, and backup procedures.
- **Antigravity backup** — Full backup of all 72 conversation state files and 73 brain log directories (~2 GB) stored in `.antigravity-backup-*` (gitignored).

### Fixed — Antigravity Chat Visibility
- **9 missing chat sessions restored** — Root cause: `annotations/<id>.pbtxt` files were absent for 9 conversations. The Antigravity UI relies on these protobuf-text files (containing `last_user_view_time`) to surface conversations in the sidebar. Created missing annotation files using each conversation's last-modified timestamp.

### Changed — Portal Performance
- **Admin dashboard** — refactored from sequential to parallel queries (`Promise.all`), replaced `include: { technician: true }` with granular `select` for reduced payload.
- **Client dashboard** — same parallel + select refactoring; fixed all table/card links to point to individual request detail pages.
- **Technician dashboard** — same parallel + select refactoring pattern.
- **`RequestsTable`** — added "View full details" link in expanded row, navigating to new detail page.
- **Portal config** — normalized line endings; added Vehicle Jobs and Profile to technician nav.
- **Architecture docs** — updated to reflect all implemented portal routes (no longer marked "future").

---

## [Unreleased] — 2026-05-07

### Changed
- **Removed section eyebrow labels** from all marketing pages (homepage, services, about, discovery). `data-screen-label` attributes remain for TopNav section tracking.
- **Simplified `data-screen-label` values** — removed `Page / ` prefixes (e.g., `"IFM / Advantage"` → `"IFM Advantage"`).
- **Fixed `SectionShell`** — now extends `React.HTMLAttributes<HTMLElement>` and spreads `{...rest}`, ensuring `data-screen-label` and other data attributes are correctly passed to the DOM.
- **Fixed button text visibility** — added `!important` to `.rg-btn-filled` color declarations and created a specific `.rg-hero .rg-btn-filled` rule to ensure filled buttons remain visible on dark hero image overlays.
- **Fixed discovery page JSX** — corrected mismatched `<section>`/`</aside>` tags.
- **Removed empty Reveal wrapper** from construction page after eyebrow removal.
- **Improved TopNav Tracking** — Updated the intersection tracking loop to scan from bottom-to-top with a 40% innerHeight threshold, ensuring even short sections reliably hijack the navigation label.

### Added
- **Image Pipeline Skill** — Created `.agents/skills/image-pipeline/SKILL.md` to document the SOP for formatting, placing, and optimizing asset imagery into categorized subdirectories.
- **WebP Optimization Automation** — Migrated the `convertImages.js` script to automatically convert `.png`/`.jpg` assets to optimized `.webp` formats while safely updating all associated codebase references.
- **Project documentation** — `docs/` folder with `README.md`, `SETUP.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `CONTRIBUTING.md`, `KNOWN_ISSUES.md`, and this `CHANGELOG.md`.
- **Motion CSS tokens** — Added `--rg-ease-out`, `--rg-reveal-dur`, `--rg-slow-dur` to the design system, matching handoff `tokens.css` motion variables.
- **Marquee animation** — Added `@keyframes marquee` and `.animate-marquee` utility to `globals.css`.
- **`.rg-link-arrow` component** — Added inline CTA link with bottom border, mono font, and animated arrow matching handoff's `.link-arrow` class.
- **`.rg-display-xs` CSS class** — Added proper display heading variant for xs size matching handoff's update ticker typography.

### Fixed
- **Hero image invisible** — CSS rule `.rg-hero > *` was overriding `.rg-hero-media`'s `position: absolute` with `relative`, collapsing it to 0 height. Fixed with `:not(.rg-hero-media)` exclusion.
- **Reveal animations broken** — `@utility` blocks were not producing standard CSS classes. Converted to standard `.r-fade`, `.r-clip`, `.r-line`, `.r-img` classes with proper `transition-delay: var(--rd)` support.
- **`py-section-y` invalid** — Quote Slab and CTA Band had zero vertical padding. Replaced with `py-[var(--rg-section-y)]`.
- **OG image 404** — OpenGraph and Twitter card images referenced non-existent `/hero-home.jpg`. Updated to `/images/heros/hero-home.webp`.
- **Favicon MIME types** — Fixed `type` declarations to match actual `.webp` file format on disk.
- **Webmanifest references** — Updated `site.webmanifest` to reference correct icon files.
- **Overlay menu broken** — Complete rewrite: replaced instant-unmount with CSS `opacity`/`pointer-events` for smooth fade in/out. Nav links now slide up from `translateY(110%)` with 80ms staggered delays. Fixed z-index (200 > TopNav's 100). Added `rg-public` class for design token inheritance. Removed unused `lucide-react` and `framer-motion` imports.
- **Menu button z-bleed** — Hamburger-to-X `motion.div` animation was bleeding through overlay. Replaced with static spans, hidden when menu is open.
- **Hydration mismatch** — Font variable classes were duplicated on both `<html>` and `<body>`, causing SSR/CSR class hash divergence. Removed duplication from `<body>`.
- **Hero h1 font-weight** — Changed from 300 to 200 (extra-light) matching handoff spec.
- **Service strip CTAs** — Changed generic "Explore" to "Explore IFM", "Explore EV", "Explore Specialist" matching handoff.
- **Pillar card CTAs** — Changed generic "Open →" to numbered labels ("i. — Technical", etc.) using `.rg-link-arrow` component.
- **Updates layout** — Restored handoff's 2-column `200px 1fr` grid with left "Recent Activity" eyebrow label and "All updates →" footer link.
- **DisplayHeading xs** — Replaced ad-hoc Tailwind fallback with proper `.rg-display-xs` CSS class.

### Infrastructure
- Favicon configured with `favicon.ico`, `favicon-16x16.webp`, `favicon-32x32.webp`, `apple-touch-icon.webp`, and `site.webmanifest`.
