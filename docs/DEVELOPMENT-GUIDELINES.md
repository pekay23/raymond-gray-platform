# Development Guidelines

This document outlines the best practices and architectural rules for maintaining and expanding the Raymond Gray Platform. Adhering to these guidelines ensures system stability, design fidelity, and performance.

## 🏛️ Architecture & Scoping

The platform is split into two distinct design environments. **Never mix these styles.**

### 1. The Marketing Site (`.rg-public`)
- **Scope**: Landing pages, service details, about, contact.
- **Design System**: High-fidelity editorial aesthetic (Tailwind v4, OKLch, Fraunces/Inter).
- **Location**: `src/app/(marketing)`
- **Rule**: Use the `SectionShell`, `DisplayHeading`, and `Reveal` components for all layout and typography.

### 2. The Portals (`.rg-portal`)
- **Scope**: Admin, Client, and Technician dashboards.
- **Design System**: Preservation of the existing management UI (Glassmorphic sidebar, shadcn/ui).
- **Location**: `src/app/(portal)`
- **Rule**: Do not apply `.rg-public` utility classes inside portal components. Use the `PortalShell` for all portal-related pages.

---

## 🏎️ Performance Best Practices

### 1. Concurrent Data Fetching
Avoid "waterfalls" where one database call waits for another if they are independent.
```typescript
// ❌ WRONG: Slow sequential fetching
const user = await db.user.findUnique(...);
const posts = await db.post.findMany(...);

// ✅ RIGHT: Parallel fetching
const [user, posts] = await Promise.all([
  db.user.findUnique(...),
  db.post.findMany(...)
]);
```

### 2. Granular Field Selection
Prisma fetches all fields by default. For lists and analytics, only fetch what you need to reduce memory and bandwidth.
```typescript
// ✅ Better Performance
const users = await db.user.findMany({
  select: { id: true, name: true, role: true }
});
```

### 3. Client Component Optimization
- Keep "use client" components small and at the leaves of the tree.
- Use `next/dynamic` for heavy client-only components (like editors or complex charts) to keep the initial bundle light.

---

## 🎨 UI & Motion Standards

### 1. Typography
Always use the `DisplayHeading` component for titles in the marketing section.
- **Variable Font Features**: `DisplayHeading` is configured to handle `opsz` (optical size) and `soft` axes for the Fraunces font automatically.

### 2. Motion (The "Reveal" Pattern)
Never use raw CSS animations for scroll-triggered events.
- **Component**: `<Reveal variant="fade" delay={200}>...</Reveal>`
- **Variants**: `fade` (standard), `clip` (reveal from edge), `line` (text mask), `img` (scale-down reveal).

---

## 🛠️ Tooling & Commands

- **Runtime**: Always use **Bun**. Use `bun dev` for local development.
- **Database**: Use `bun x prisma migrate dev` for schema changes.
- **Type Checking**: Run `npx tsc --noEmit` before any major merge to ensure strict type compliance.

---

## 📜 Documentation First
If you add a new core feature or change a configuration pattern:
1. Update the relevant `.md` file in the `docs/` folder.
2. Log the change in `REMODEL-TRACKER.md`.
3. If it's a structural decision, explain the "Why" in `FINDINGS.md`.
