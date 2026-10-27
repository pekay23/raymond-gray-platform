# Portal Architecture Strategies

This document bridges the high-fidelity UI system defined in `PORTAL-UI-SYSTEM.md` with the technical architecture strategies optimized for performance, scalability, and maintainability.

## 🚀 Performance Strategies

### 1. Tabbed Analytics & Data Fetching
When building dashboard tabs (Overview, Inquiries, etc.), follow these rules:
- **Parallelization**: Use `Promise.all` for independent metrics.
- **Selective Querying**: Never fetch entire records if only counts or specific fields are needed. Use Prisma `select`.
- **Query Parameter Persistence**: Use URL query parameters (e.g., `?tab=inquiries`) to manage portal state. This allows deep-linking and state persistence on refresh.

### 2. Client-Side Hydration
- **Hydration Boundaries**: Wrap complex interactive components in a loading skeleton to ensure the shell (Sidebar/Header) renders instantly while data loads.
- **Dynamic Imports**: Use `next/dynamic` for heavy client-only modules (like complex charts or rich text editors) with `ssr: false`.

---

## 📝 Form & Validation Patterns

### 1. Unified Validation (Zod)
Every portal form (Service Requests, Profile Updates, Admin Settings) must have a corresponding Zod schema.
- **Location**: Store schemas in `src/lib/validations/`.
- **Sync**: Use these schemas for both client-side `react-hook-form` and server-side API route validation.

### 2. Multi-Step Persistence
For complex flows (e.g., Technician Onboarding or Client Project Briefs):
- **Strategy**: Lift state to the page level or use a dedicated store.
- **Persistence**: Save draft progress to `localStorage` or a `Drafts` table in the database to prevent data loss on accidental navigation.

---

## 🔒 Security & Authorization

### 1. Role-Based Access Control (RBAC)
- **Middleware**: Primary redirection happens at the Next.js middleware level based on the `(portal)` group.
- **Granular Checks**: Use the `requireRole(['ADMIN', 'TECHNICIAN'])` pattern inside server components and API routes.

### 2. Database Transactions
All financial or status-critical operations (e.g., Invoice generation, Assignment changes) **must** be wrapped in a Prisma `$transaction`.
- **Serializable Transactions**: Use for operations prone to race conditions (e.g., booking a slot that has limited capacity).

---

## 🛠️ Maintainability

### 1. Decoupling UI from Logic
- **UI Components**: Keep components in `src/components/portal/` as pure as possible. They should receive data via props and emit events via callbacks.
- **Logic Hooks**: Encapsulate complex state or data fetching in custom hooks (e.g., `usePortalInquiries`).

### 2. Standardized Status Colors
Use the `STATUS_MAP` defined in `src/lib/status-colors.ts` (as described in `PORTAL-UI-SYSTEM.md`) for all badges and indicators. Do not use ad-hoc color classes.

---

## 📈 Evolution from Aerojet Strategies
While adopting Aerojet's technical robustness, Raymond Gray maintains its unique aesthetic:
- **Aesthetic Priority**: Performance fixes must not degrade the "Glassmorphism" effect (backdrop-blur).
- **Branding**: All portal elements use the custom `rg-portal` scoping to ensure they are unaffected by marketing site styles.
