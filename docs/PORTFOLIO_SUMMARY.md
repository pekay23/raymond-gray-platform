# Raymond Gray Platform — Portfolio Summary

Drop-in copy for your portfolio site. Pick the version that matches the framing you want (past build vs. live product), and the answered template at the bottom.

---

## Short pitch (2–3 sentences, hero card)

Raymond Gray Platform is a full-stack Integrated Facilities & Engineering Management (IFM) system I designed and built end-to-end: a multi-portal Next.js application that runs a real FM company's entire operational backbone — from live technician dispatch and geofenced on-site check-in, through AI-classified complaints and preventive maintenance scheduling, to digital ID verification, client billing, and estate-wide intelligence reporting. It replaces a sprawl of spreadsheets, email chains, and disconnected tools with one role-aware system used daily by admins, field technicians, corporate clients, and back-office staff across multiple properties in Ghana.

---

## Long description (case study body, ~250 words)

**Raymond Gray needed one platform to run the full FM lifecycle** across multiple client sites in Ghana. Previously, job dispatching happened over phone and WhatsApp, client complaints were logged informally, preventive maintenance was tracked in spreadsheets, technician whereabouts were unknown until they called in, and billing was reconciled by hand. Nothing integrated with anything else, and the operations team had no real-time picture of what was happening on any property.

I built the **Raymond Gray Platform** as a single Next.js 16 (App Router) + React 19 + TypeScript application on top of PostgreSQL (Supabase primary, Neon backup) with Prisma 7. The system has **five role-specific portals** plus a public marketing surface: admins get a full operations console with live technician tracking, a work-orders board, AI reporting, and company/user management; staff access department-scoped estate-ops tools (complaints, dispatch, PM, assets, finance, HR, directory) controlled by a capability map; technicians get a mobile-optimised job tracker with geofenced check-in, HSE forms, discovery reports, and a digital ID; clients see their properties' complaint status, PM schedules, asset register, real-time service tracking, and staff verification by RGUS-ID; and a SUPER_ADMIN role with full impersonation is invisible to all other users.

The non-obvious work is in the **system-wide intelligence and access model**: a provider-agnostic AI layer (Gemini → OpenRouter → OpenAI, DB-managed, encrypted) drives complaint classification at intake, proactive estate-dashboard alerts, and monthly AI narrative reports with rule-based fallbacks; a **geofenced presence system** validates technician check-ins server-side against `Facility` lat/long coordinates; a **department-scoped capability map** controls what each staff member sees without duplicating pages; a **multi-property selector** aggregates or scopes every estate-ops view by property; and a **SUPER_ADMIN invisibility guarantee** scrubs the highest-privilege user from every list, count, directory, and dispatch picker visible to non-super roles.

**Outcome:** Raymond Gray runs live FM operations on the platform across multiple client sites — complaints are triaged and raised as work orders in one flow, field technicians check in with GPS verification, clients verify staff by scanning a digital ID, and management reads AI-generated estate intelligence reports without opening a spreadsheet.

---

## Bulleted feature list (for the project page sidebar / tags)

- 5 user portals + 1 public marketing site in one Next.js monorepo
- Role-based access control: SUPER_ADMIN (invisible) / ADMIN / STAFF (department-scoped) / TECHNICIAN / CLIENT
- AI complaint classification at intake: type, priority, AI score, recommended action, SLA
- AI-powered estate dashboard with proactive critical/trend/PM-overdue alert layer
- Monthly AI intelligence report (narrative exec summary, complaint-by-category charts, KPI snapshot, recommendations)
- Provider-agnostic AI layer: Gemini → OpenRouter → OpenAI, DB-managed, encrypted keys, model switch — always falls back to rule-based
- Geofenced on-site check-in: browser geolocation validated server-side against Facility lat/long radius; manual override for poor-GPS sites
- Live technician location sharing via Supabase Realtime presence
- Dedicated work-orders board: KPI row + filterable table across all Tasks and complaint-raised WOs
- Complaint → AI triage → raise Work Order → assign technician as one continuous flow
- Preventive maintenance scheduling with cascading property/asset selectors and technician assignment
- Asset register with condition health signals and "needs attention" worklist for PM creation
- Staff directory with on-site presence status and active task count
- Staff ID verification: clients scan or enter RGUS-xxxxx displayId to confirm a technician on site
- Department-scoped STAFF access: Finance / HR / Procurement / Operations / Phone Ops drive nav and API guards from a central capability map
- Multi-property selector: per-property or "All properties" aggregate across all estate-ops views (cookie-persisted)
- Digital ID card generation and QR verification
- Vehicle booking management with technician assignment
- Discovery reports, HSE safety forms, and before/after photo evidence (Supabase Storage)
- Client billing with MoMo/bank pay instructions, invoice management
- In-app messaging + push notifications (Web Push / VAPID, Supabase Realtime)
- TOTP 2FA (HOTP via node:crypto + otplib, secret AES-256-GCM encrypted at rest) and WebAuthn passkey login
- SUPER_ADMIN impersonation with full invisibility guarantee (excluded from all lists, pickers, directories, and counts)
- Command palette (Ctrl/Cmd+K), PWA (Serwist service worker), edge-swipe back navigation
- Rate limiting (Upstash Redis), Vercel Analytics + Speed Insights
- Full responsive design: desktop sidebar + mobile bottom nav, 44px touch targets, safe-area insets
- Table + mobile-card pattern on every list page; server-paginated heavy lists with debounced query + loading bar
- Marketing site with reusable data-driven section kit and self-hosted Gotham fonts
- Vitest unit tests, ESLint flat config, TypeScript strict — all gates green

---

## Tech stack (one-liner + tag chips)

**Next.js 16 (App Router) · React 19 · TypeScript · PostgreSQL (Supabase primary + Neon backup) · Prisma 7 · Supabase Auth · @prisma/adapter-pg · Tailwind CSS 4 · shadcn/ui · Radix · Framer Motion · Recharts · Leaflet / React Leaflet · react-hook-form + Zod · Resend · Web Push / VAPID · Serwist (PWA) · SimpleWebAuthn (Passkeys) · otplib (TOTP) · html5-qrcode · jsPDF · html-to-image · Upstash Redis · Vercel · Bun · Vitest**

---

## The answered template

> **PROJECT:** Raymond Gray Integrated Facilities & Engineering Management Platform
> **INDUSTRY:** Facilities Management / PropTech / Field Operations (Ghana)
> **WHAT IT DOES:** A multi-portal FM operations platform that runs the entire IFM lifecycle — complaint intake with AI triage, work-order dispatch, geofenced technician check-in, preventive maintenance scheduling, asset management, client billing, staff verification by digital ID, and AI-generated estate intelligence reports — across multiple properties.
> **THE PROBLEM:** Raymond Gray's operations were managed through phone calls, WhatsApp, and disconnected spreadsheets. Dispatching was manual and visibility into technician whereabouts was zero until they called in. Client complaints had no structured intake or tracking. Preventive maintenance was a calendar reminder, not a system. Billing was reconciled by hand. There was no way to show clients a live picture of their property's service status, verify which technicians were actually on site, or generate management reports without building them from scratch each month.
> **WHAT YOU BUILT:** A single Next.js 16 + React 19 + TypeScript application on Supabase/PostgreSQL + Prisma with 5 role-specific portals (Admin, Staff, Technician, Client, Super Admin) plus a public marketing site. Core systems: an AI complaint classification engine (Gemini → OpenRouter → OpenAI, DB-managed, encrypted, rule-based fallback), a complaint→triage→work-order→assign flow, a geofenced check-in system (server-side Haversine vs. Facility coordinates), a live technician presence layer (Supabase Realtime), a dedicated work-orders board (KPI row + filterable table), a preventive maintenance scheduler with cascading selectors, an asset register with condition health signals, a department-scoped STAFF capability map (Finance/HR/Operations/etc.), a multi-property selector cookie, digital ID card generation with QR verification (RGUS-xxxxx displayId), TOTP 2FA + WebAuthn passkey auth, in-app messaging + Web Push notifications, client billing with MoMo instructions, and a monthly AI intelligence report. UX built on Tailwind 4 + shadcn/ui + Radix with a self-hosted Gotham design system, mobile bottom nav, safe-area insets, and server-paginated list pages.
> **THE RESULT:** Raymond Gray runs live FM operations on the platform: field technicians check in with GPS verification, clients verify staff by scanning a digital ID card, complaints are classified by AI and converted to work orders in one flow, and management reads AI-generated estate intelligence reports instead of building spreadsheets. The platform now serves multiple client properties across Ghana.
> **PERMISSION:** It's mine — I designed and built it as a freelance/contract project for Raymond Gray. The codebase, design system, and documentation are mine; the brand, client data, and operational content belong to the client. For portfolio use, **anonymize** the live URLs and any client/staff PII, and **do not** show admin dashboards containing real operational data, client details, or staff records.
> **LINKS:**
> - **Live (public surface only):** *[add the marketing site URL — keep admin/staff/client portals off the public portfolio]*
> - **GitHub:** `https://github.com/pekay23/raymond-gray-platform` *(consider a public sanitized mirror or a private repo with a screenshot tour)*
> - **Screenshots / case study:** *[link to a Notion / Framer / read.cv case study with the visuals you control]*
> - **Docs (proof of depth):** `docs/html/index.html` — architecture, security, plans, handoff notes

---

## Variants you can swap in

### 1-line tagline
> A multi-portal FM operations platform — 5 portals, AI complaint triage, geofenced check-in, and live estate intelligence — built end-to-end for a facilities management company in Ghana.

### 2-line tagline (for cards)
> Next.js 16 multi-portal platform for an Integrated Facilities Management company. Replaces spreadsheets + WhatsApp + disconnected tools with one role-aware system covering complaint AI triage, technician dispatch, geofenced check-in, preventive maintenance, digital ID verification, and AI estate reporting.

### Twitter / X (≤280)
> Built Raymond Gray Platform: a multi-portal Next.js IFM system for a facilities company in Ghana — AI complaint triage, geofenced tech check-in, live dispatch, PM scheduling, digital ID verification, and monthly AI estate reports. 5 portals, 1 codebase.

### LinkedIn post opener
> Most "field service" apps are job-list CRUDs. Raymond Gray Platform is the operational backbone of a real FM company: 5 portals, an AI complaint→triage→work-order flow, server-side geofenced check-in, a department-scoped capability map for staff access, SUPER_ADMIN impersonation that's invisible to every other role, and a Gemini→OpenRouter→OpenAI intelligence layer with rule-based fallback. Built solo on Next.js 16 + Supabase + Prisma 7. 🏗️

---

## Portfolio-page section order suggestion

1. **Hero** — short pitch + 1 screenshot of the admin estate dashboard or technician check-in
2. **The problem** — 3 bullets on the operational chaos (WhatsApp dispatch, spreadsheet PM, no on-site visibility)
3. **What I built** — portal grid (Admin / Staff / Technician / Client) with one screenshot each
4. **The hard parts** — 3 deep-dive cards: geofenced check-in + presence · AI complaint→work-order flow · department-scoped STAFF capability map
5. **Result** — live operations stat, property count, any client quote
6. **Stack** — tag chips
7. **Links** — case study, GitHub, live (public marketing only)

---

## Things to add once you have them

- [ ] A client testimonial quote (even one line, attributed by role — "Operations Manager" is fine)
- [ ] A live URL for the public marketing site (NOT the admin/staff/client portals)
- [ ] A sanitized screenshot tour — estate dashboard AI layer, complaint triage flow, technician check-in, client staff verification, digital ID card
- [ ] A short Loom walkthrough of the complaint → AI classify → raise Work Order → assign technician flow (it's the most visually interesting feature)
- [ ] Property count and technician headcount once you can share (even as "5+ client sites, 20+ field technicians")
- [ ] A "lessons learned" line for the bottom of the case study (e.g. "Why I migrated from NextAuth to Supabase Auth mid-build, and what I'd do differently with the @prisma/adapter-pg vs. the Neon adapter")
