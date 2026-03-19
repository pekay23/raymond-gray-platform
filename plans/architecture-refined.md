# Raymond Gray Platform - Refined Architecture Plan

## Objective
Ensure themes apply **only to portal pages** (admin, client, technician) while maintaining a clean, scalable architecture for the entire application.

---

## Key Changes Summary

### 1. Theme Isolation (Critical)
**Current Issue:** `ThemeProvider` wraps the entire app in `Providers.tsx`, applying theme styles to public pages.

**Solution:** 
- Remove `ThemeProvider` from root `Providers.tsx`
- Add `ThemeProvider` only to portal layout at `app/(portal)/layout.tsx`
- Public pages will use default CSS variables from `globals.css`
- Portal pages will use dynamic theme system with database-persisted themes

### 2. Architecture Layers

```
┌─────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                      │
├─────────────────────────────────────────────────────────────┤
│  Public Pages (Marketing)    │  Portal Pages (Authenticated) │
│  ─────────────────────────   │  ───────────────────────────  │
│  /, /about, /services        │  /admin/*, /client/*          │
│  /contact, /faqs             │  /technician/*                │
│                              │                               │
│  • No ThemeProvider          │  • PortalThemeProvider        │
│  • Static CSS vars           │  • Dynamic theme injection    │
│  • Default light mode        │  • Light/Dark toggle          │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                       APPLICATION LAYER                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  Components │  │   Hooks     │  │   Server Actions    │  │
│  │  /components│  │   /hooks    │  │   /server/actions   │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                        DOMAIN LAYER                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  Services   │  │Repositories │  │     Validations     │  │
│  │ /services   │  │   /data     │  │  /lib/validations   │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                      INFRASTRUCTURE LAYER                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Prisma    │  │   Auth      │  │   External APIs     │  │
│  │  /prisma    │  │ next-auth   │  │  Email, Sheets      │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Proposed Directory Structure

```
src/
├── app/
│   ├── layout.tsx                 # Root layout - NO ThemeProvider
│   ├── Providers.tsx              # Only SessionProvider + Toaster
│   ├── globals.css                # Default CSS variables for public pages
│   ├── page.tsx                   # Home page
│   ├── (marketing)/               # Public website routes
│   │   ├── about/
│   │   ├── services/
│   │   ├── contact/
│   │   └── faqs/
│   │
│   ├── (portal)/                  # Authenticated portal routes
│   │   ├── layout.tsx             # Portal layout WITH ThemeProvider
│   │   ├── admin/
│   │   ├── client/
│   │   └── technician/
│   │
│   └── api/
│       ├── auth/                  # NextAuth routes
│       └── v1/                    # Versioned API (future)
│
├── components/
│   ├── ui/                        # shadcn/ui components
│   ├── layout/                    # Layout components
│   │   ├── Navbar.tsx             # Public navbar
│   │   ├── Footer.tsx             # Public footer
│   │   └── SkipLink.tsx           # Accessibility
│   │
│   ├── portal/                    # Portal-specific components
│   │   ├── PortalShell.tsx        # Portal layout shell
│   │   ├── PortalHeader.tsx
│   │   ├── PortalSidebar.tsx
│   │   ├── PortalNavItem.tsx
│   │   ├── MobileSheet.tsx
│   │   ├── UserMenu.tsx
│   │   └── portal-config.ts       # Navigation configs
│   │
│   ├── admin/                     # Admin feature components
│   ├── client/                    # Client feature components
│   └── technician/                # Technician feature components
│
├── providers/                     # React context providers
│   ├── index.tsx                  # Barrel export
│   ├── PortalThemeProvider.tsx    # Portal-only theme (was ThemeProvider)
│   └── ...
│
├── hooks/                         # Custom React hooks
│   ├── use-portal-theme.ts        # Portal theme hook
│   ├── use-auth.ts
│   └── ...
│
├── lib/                           # Utilities & configurations
│   ├── prisma.ts
│   ├── auth.ts
│   ├── auth.config.ts
│   ├── validations/               # Split by domain
│   │   ├── auth.ts
│   │   ├── inquiries.ts
│   │   ├── discovery.ts
│   │   └── vehicle-bookings.ts
│   ├── theme-defaults.ts          # Theme presets
│   └── utils.ts
│
├── server/                        # Server-side code
│   ├── actions/                   # Server Actions
│   │   ├── admin/
│   │   ├── technician/
│   │   └── client/
│   │
│   ├── services/                  # Business logic layer
│   │   ├── inquiry.service.ts
│   │   ├── user.service.ts
│   │   ├── discovery.service.ts
│   │   └── notification.service.ts
│   │
│   └── data/                      # Data access layer (repositories)
│       ├── inquiry.repository.ts
│       ├── user.repository.ts
│       └── discovery.repository.ts
│
└── types/                         # TypeScript types
    ├── api.ts                     # API contracts
    ├── models.ts                  # Domain models
    └── index.ts

prisma/
├── schema.prisma                  # Database schema
├── migrations/
└── seed.ts

public/                            # Static assets
```

---

## Theme Architecture

### Theme Flow

```mermaid
flowchart TD
    subgraph Public["Public Pages (Marketing)"]
        PublicLayout["Root Layout"]
        PublicProviders["Providers.tsx<br/>- SessionProvider<br/>- Toaster"]
        PublicCSS["globals.css<br/>Default CSS Variables"]
        PublicPages["/, /about, /services..."]
    end

    subgraph Portal["Portal Pages (Authenticated)"]
        PortalLayout["(portal)/layout.tsx"]
        PortalProviders["PortalThemeProvider.tsx<br/>- next-themes<br/>- Dynamic injection<br/>- DB-persisted themes"]
        PortalShell["PortalShell.tsx"]
        PortalPages["/admin, /client, /technician"]
    end

    subgraph Database["Theme Storage"]
        ThemeTable["ThemeConfig table"]
    end

    PublicLayout --> PublicProviders
    PublicProviders --> PublicPages
    PublicPages --> PublicCSS

    PortalLayout --> PortalProviders
    PortalProviders --> PortalShell
    PortalShell --> PortalPages
    PortalProviders -->|"Fetch /api/admin/settings/theme"| ThemeTable
```

### Implementation Details

#### 1. Root Layout (Public Pages)
```tsx
// src/app/layout.tsx
import { Providers } from "./Providers"; // No ThemeProvider

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans bg-background text-foreground">
        <Providers>
          <Navbar />        {/* Public navigation */}
          <main>{children}</main>
          <Footer />        {/* Public footer */}
        </Providers>
      </body>
    </html>
  );
}
```

#### 2. Root Providers (No Theme)
```tsx
// src/app/Providers.tsx
"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster position="top-center" richColors />
    </SessionProvider>
  );
}
```

#### 3. Portal Layout (With Theme)
```tsx
// src/app/(portal)/layout.tsx
import { PortalThemeProvider } from "@/providers/PortalThemeProvider";

export default function PortalLayout({ children }) {
  return (
    <PortalThemeProvider>
      {children}
    </PortalThemeProvider>
  );
}
```

#### 4. Portal Theme Provider
```tsx
// src/providers/PortalThemeProvider.tsx
"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { ThemeApplicator } from "./ThemeApplicator";

export function PortalThemeProvider({ children }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="light">
      <ThemeApplicator />  {/* Injects dynamic CSS variables */}
      {children}
    </NextThemesProvider>
  );
}
```

---

## Refactoring Priorities

### Phase 1: Theme Isolation (Immediate)
- [ ] **1.1** Create `(portal)/layout.tsx` with `PortalThemeProvider`
- [ ] **1.2** Remove `ThemeProvider` from root `Providers.tsx`
- [ ] **1.3** Move `components/providers/ThemeProvider.tsx` to `providers/PortalThemeProvider.tsx`
- [ ] **1.4** Update `PortalShell` to work with new theme provider location
- [ ] **1.5** Delete legacy `components/portal/ThemeProvider.tsx`
- [ ] **1.6** Test public pages (no theme variables)
- [ ] **1.7** Test portal pages (theme variables applied)

### Phase 2: Critical Architecture Fixes
- [ ] **2.1** Add `src/generated` to `.gitignore`
- [ ] **2.2** Update `prisma/schema.prisma` output path
- [ ] **2.3** Split `lib/validations.ts` into domain files
- [ ] **2.4** Create `server/` directory structure

### Phase 3: Service Layer (High Impact)
- [ ] **3.1** Create base repository pattern
- [ ] **3.2** Implement `InquiryRepository`
- [ ] **3.3** Implement `InquiryService`
- [ ] **3.4** Migrate API routes to use services

### Phase 4: Component Organization
- [ ] **4.1** Create `components/layout/` for shared layouts
- [ ] **4.2** Move portal components to `components/portal/`
- [ ] **4.3** Organize feature components by domain

---

## Theme Configuration Strategy

### CSS Variable Scoping

```css
/* globals.css - Default for public pages */
:root {
  /* Default theme - clean, professional */
  --background: #ffffff;
  --foreground: #1a1a1a;
  --primary: #2563eb;
  /* ... other defaults */
}

/* Portal themes are injected via JavaScript */
/* See: providers/ThemeApplicator.tsx */
```

### Theme Loading Flow

```mermaid
sequenceDiagram
    participant User
    participant PortalPage as Portal Page
    participant PortalProvider as PortalThemeProvider
    participant ThemeAPI as /api/admin/settings/theme
    participant DB as ThemeConfig Table

    User->>PortalPage: Navigate to /admin/dashboard
    PortalPage->>PortalProvider: Render with PortalThemeProvider
    PortalProvider->>ThemeAPI: GET theme config
    ThemeAPI->>DB: Fetch theme data
    DB-->>ThemeAPI: Theme JSON
    ThemeAPI-->>PortalProvider: { light: {...}, dark: {...} }
    PortalProvider->>PortalProvider: injectThemeStyle()
    PortalProvider-->>User: Render with custom theme
```

---

## Benefits of This Architecture

### Theme Isolation
1. **Public pages** load faster (no dynamic theme fetching/injection)
2. **Portal pages** get full theming capabilities
3. **No CSS conflicts** between marketing site and admin themes
4. **SEO-friendly** public pages with predictable styling

### Code Organization
1. **Clear separation** between public and authenticated experiences
2. **Scalable structure** with domain-based organization
3. **Testable layers** with service/repository pattern
4. **Type safety** throughout with proper type definitions

### Maintainability
1. **Single responsibility** per directory/module
2. **Consistent patterns** across the codebase
3. **Reduced coupling** between layers
4. **Easier onboarding** with clear conventions

---

## Migration Checklist

### Before Starting
- [ ] Create backup branch
- [ ] Ensure all tests pass
- [ ] Document current theme customizations

### During Migration
- [ ] Update one portal role at a time (admin → client → technician)
- [ ] Verify theme persistence in database
- [ ] Check theme toggle functionality
- [ ] Test dark mode switching

### After Migration
- [ ] Verify public pages render correctly
- [ ] Verify portal pages have themes
- [ ] Test theme customization in admin settings
- [ ] Performance audit (no flickering)

---

## Related Files to Modify

| File | Change | Priority |
|------|--------|----------|
| `src/app/layout.tsx` | Remove ThemeProvider wrapper | High |
| `src/app/Providers.tsx` | Simplify to SessionProvider only | High |
| `src/app/(portal)/layout.tsx` | Create new with PortalThemeProvider | High |
| `src/providers/PortalThemeProvider.tsx` | Move and rename | High |
| `src/components/portal/PortalShell.tsx` | Update imports | Medium |
| `src/components/portal/ThemeProvider.tsx` | Delete | High |
| `.gitignore` | Add `src/generated` | Medium |
| `prisma/schema.prisma` | Update output path | Medium |
