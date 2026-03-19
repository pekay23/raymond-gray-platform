# Raymond Gray Platform - Architecture Assessment

## Executive Summary

This document provides a comprehensive analysis of the current codebase architecture and recommendations for structural improvements to ensure scalability, maintainability, and separation of concerns.

---

## Current Architecture Overview

### Technology Stack

- **Framework**: Next.js 16.1.6 (App Router)
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL with Prisma 7.0 ORM
- **Auth**: NextAuth.js v5 (beta)
- **UI**: React 19, Tailwind CSS 4.x, shadcn/ui, Radix UI
- **State**: React Server Components + Server Actions
- **Validation**: Zod 4.x

### Domain Model

The application serves three primary user roles:

1. **Admin**: User management, inquiries, discovery reports, vehicle bookings
2. **Technician**: Job management, field operations
3. **Client**: Service requests, profile management

### Current Directory Structure

```
src/
├── app/                          # Next.js App Router
│   ├── (portal)/                 # Grouped portal routes
│   │   ├── admin/
│   │   ├── client/
│   │   └── technician/
│   ├── api/                      # API routes
│   ├── auth/                     # Auth pages
│   ├── services/                 # Public service pages
│   └── ...                       # Public pages
├── components/                   # React components
│   ├── admin/
│   ├── client/
│   ├── portal/
│   ├── providers/
│   └── technician/
├── lib/                          # Utilities and configs
├── types/                        # TypeScript types
└── generated/prisma/             # Generated Prisma client
prisma/
└── schema.prisma                 # Database schema
```

---

## Critical Architectural Issues

### 1. Component Organization Issues

#### Problem: Inconsistent Component Hierarchy

- Components are organized by role (admin, client, technician) but also by feature (portal)
- **Duplicate components**: Two `ThemeProvider` implementations
  - `src/components/providers/ThemeProvider.tsx` (full implementation)
  - `src/components/portal/ThemeProvider.tsx` (wrapper)
- `Providers.tsx` mixes layout concerns with app-wide providers

#### Problem: No Clear UI Layer Separation

- No distinction between presentational and container components
- Components directly access Prisma/auth without data layer abstraction

### 2. Data Access Layer Concerns

#### Problem: Direct Database Access

- Server Components directly import `prisma` client
- No service layer or repository pattern
- Business logic scattered across pages and API routes

**Example** (from `admin/dashboard/page.tsx`):

```typescript
const inquiries = await prisma.inquiry.findMany({...});
const totalTechs = await prisma.user.count({...});
```

#### Problem: Inconsistent Error Handling

- API routes have varying error response formats
- No centralized error handling strategy
- Mix of `console.error` and different status codes

### 3. Type Safety Gaps

#### Problem: Limited Shared Types

- `types/` folder only contains 2 files
- Zod schemas exist but no type inference patterns
- No API response type contracts

### 4. Authentication & Authorization

#### Problem: Duplicated Auth Checks

- Every API route repeats role checking logic
- Auth checks in both middleware and page components
- No centralized authorization helpers

**Pattern Observed** (repeated across routes):

```typescript
if (session?.user?.role !== "ADMIN") {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
```

### 5. API Route Organization

#### Problem: Inconsistent Structure

- Some routes use nested directories: `api/admin/inquiries/[id]/assign/`
- Validation schemas imported from centralized file
- No versioning strategy

### 6. Asset Organization

#### Problem: Generated Code Location

- `src/generated/prisma/` contains generated client
- Should be in `node_modules` or `.generated/` at root
- Committed to source control (inferred from file listing)

---

## Recommended Architecture

### Proposed Folder Structure

```
raymond-gray-platform/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (marketing)/              # Public website pages
│   │   │   ├── page.tsx
│   │   │   ├── about/
│   │   │   ├── services/
│   │   │   └── contact/
│   │   ├── (portal)/                 # Authenticated portal
│   │   │   ├── admin/
│   │   │   ├── client/
│   │   │   ├── technician/
│   │   │   └── layout.tsx            # Shared portal layout
│   │   ├── api/                      # API routes
│   │   │   ├── v1/                   # Versioned API
│   │   │   └── auth/
│   │   └── auth/                     # Auth pages (signin, signup, etc.)
│   │
│   ├── components/                   # UI Components
│   │   ├── ui/                       # shadcn/ui components
│   │   ├── layout/                   # Layout components (Navbar, Footer, etc.)
│   │   ├── forms/                    # Form-specific components
│   │   └── features/                 # Feature-based components
│   │       ├── admin/
│   │       ├── technician/
│   │       ├── client/
│   │       └── portal/
│   │
│   ├── lib/                          # Utilities & Config
│   │   ├── prisma.ts                 # Database client
│   │   ├── auth.ts                   # Auth configuration
│   │   ├── validations/              # Zod schemas (split by domain)
│   │   │   ├── auth.ts
│   │   │   ├── inquiries.ts
│   │   │   └── discovery.ts
│   │   └── utils/
│   │
│   ├── server/                       # Server-side code
│   │   ├── services/                 # Business logic layer
│   │   │   ├── inquiry.service.ts
│   │   │   ├── user.service.ts
│   │   │   ├── discovery.service.ts
│   │   │   └── vehicle-booking.service.ts
│   │   ├── actions/                  # Server Actions
│   │   │   ├── admin.actions.ts
│   │   │   └── technician.actions.ts
│   │   └── data/                     # Data access layer
│   │       ├── inquiry.repository.ts
│   │       └── user.repository.ts
│   │
│   ├── hooks/                        # Custom React hooks
│   │   ├── use-auth.ts
│   │   ├── use-notifications.ts
│   │   └── use-theme.ts
│   │
│   ├── types/                        # Global TypeScript types
│   │   ├── api.ts                    # API contracts
│   │   ├── models.ts                 # Domain models
│   │   └── index.ts
│   │
│   └── styles/                       # Global styles
│       └── globals.css
│
├── prisma/
│   ├── schema/
│   │   ├── schema.prisma             # Main schema
│   │   └── enums.prisma              # Enums (if needed)
│   ├── migrations/
│   └── seed.ts
│
├── public/                           # Static assets
│
└── tests/                            # Test files
    ├── unit/
    ├── integration/
    └── e2e/
```

---

## Architectural Patterns to Implement

### 1. Service Layer Pattern

Create dedicated service classes for business logic:

```typescript
// src/server/services/inquiry.service.ts
export class InquiryService {
  constructor(private repository: InquiryRepository) {}

  async getInquiriesForAdmin(userId: string): Promise<Inquiry[]> {
    // Authorization check
    // Business logic
    // Data access
  }

  async assignTechnician(
    inquiryId: number,
    technicianId: string,
  ): Promise<Result<void>> {
    // Validation
    // Business rules
    // Repository call
  }
}
```

### 2. Repository Pattern

Abstract data access:

```typescript
// src/server/data/inquiry.repository.ts
export class InquiryRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(id: number): Promise<Inquiry | null> {
    return this.prisma.inquiry.findUnique({ where: { id } });
  }

  async findActive(): Promise<Inquiry[]> {
    return this.prisma.inquiry.findMany({
      where: { status: { in: ["PENDING", "ASSIGNED", "IN_PROGRESS"] } },
    });
  }
}
```

### 3. API Contract Types

Define request/response types:

```typescript
// src/types/api.ts
export interface ApiResponse<T> {
  data?: T;
  error?: ApiError;
  meta?: PaginationMeta;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}
```

### 4. Server Actions Strategy

Consolidate mutations into Server Actions:

```typescript
// src/server/actions/admin.actions.ts
"use server";

import { auth } from "@/lib/auth";
import { InquiryService } from "@/server/services/inquiry.service";

export async function assignTechnician(
  formData: FormData,
): Promise<ActionResult> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return { success: false, error: "Unauthorized" };
  }

  // Validation & execution
}
```

---

## Immediate Refactoring Priorities

### Priority 1: Critical (Do First)

1. **Remove Duplicate ThemeProvider**
   - Consolidate into single `components/providers/ThemeProvider.tsx`
   - Remove `components/portal/ThemeProvider.tsx`

2. **Fix Generated Prisma Location**
   - Update `prisma/schema.prisma` output path
   - Add `src/generated` to `.gitignore`
   - Regenerate client

3. **Create Validation Schema Organization**
   - Split `lib/validations.ts` into domain-specific files
   - Create `lib/validations/auth.ts`, `inquiries.ts`, `discovery.ts`

### Priority 2: High Impact

4. **Implement Service Layer**
   - Create `src/server/services/` directory
   - Migrate inquiry-related business logic
   - Add proper error handling with Result types

5. **Standardize API Response Format**
   - Create middleware or wrapper for consistent responses
   - Implement proper error serialization

6. **Extract Common Auth Helpers**
   - Create `lib/auth-helpers.ts` with role-checking utilities
   - Implement HOC or wrapper for API route auth

### Priority 3: Medium Impact

7. **Component Reorganization**
   - Move role-specific components to `components/features/`
   - Create `components/layout/` for shell components

8. **Type Consolidation**
   - Expand `types/` folder with proper domain models
   - Infer types from Zod schemas using `z.infer<>`

9. **Test Infrastructure**
   - Add test directory structure
   - Configure testing utilities for services

### Priority 4: Nice to Have

10. **API Versioning**
    - Move current routes to `/api/v1/`
    - Document API contracts

11. **Documentation**
    - Add README files to major directories
    - Document component usage patterns

---

## Database Schema Observations

### Strengths

- Clear role-based user model
- Proper indexing on frequently queried fields
- Good use of enums for type safety

### Recommendations

1. **Consider Soft Deletes**

   ```prisma
   model Inquiry {
     // ... existing fields
     deletedAt DateTime?
     @@index([deletedAt])
   }
   ```

2. **Audit Trail**
   Add createdBy/updatedBy tracking for compliance

3. **VehicleBooking Status Enum**
   Current string status could be enum for type safety

---

## Security Considerations

### Current Strengths

- Rate limiting on sensitive endpoints
- Proper CORS and CSP headers in next.config.ts
- CSRF protection via NextAuth
- Input validation with Zod

### Recommendations

1. **API Route Rate Limiting**
   - Apply rate limiting middleware to all API routes
   - Different limits for authenticated vs unauthenticated

2. **Input Sanitization**
   - Sanitize all user inputs before storage
   - Consider DOMPurify for rich text fields

3. **Audit Logging**
   - Log sensitive operations (user creation, role changes)

---

## Performance Recommendations

1. **Database Query Optimization**
   - Add query logging in development
   - Use `select` to limit returned fields
   - Implement cursor-based pagination for large lists

2. **Caching Strategy**
   - Use Next.js `unstable_cache` for static data
   - Implement Redis for session storage

3. **Code Splitting**
   - Lazy load heavy components (charts, rich editors)
   - Use dynamic imports for role-specific features

---

## Implementation Roadmap

### Phase 1: Foundation (Week 1)

- [ ] Fix generated Prisma location
- [ ] Remove duplicate ThemeProvider
- [ ] Reorganize validation schemas
- [ ] Create service layer foundation

### Phase 2: Core Refactoring (Week 2-3)

- [ ] Migrate inquiry service
- [ ] Standardize API responses
- [ ] Extract auth helpers
- [ ] Expand type definitions

### Phase 3: Component Reorganization (Week 4)

- [ ] Reorganize component hierarchy
- [ ] Create feature-based structure
- [ ] Add documentation

### Phase 4: Testing & Polish (Week 5)

- [ ] Add unit tests for services
- [ ] Add integration tests for API routes
- [ ] Performance audit

---

## Summary

The current codebase is functional but lacks architectural boundaries that would support long-term maintainability. The key issues are:

1. **No clear separation** between UI, business logic, and data access
2. **Code duplication** in auth checks and theming
3. **Inconsistent patterns** across API routes
4. **Limited type safety** in cross-layer communication

The recommended architecture introduces:

- **Service layer** for business logic
- **Repository pattern** for data access
- **Feature-based organization** for components
- **Type-safe API contracts** for client-server communication

Following the phased implementation roadmap will transform the codebase into a scalable, maintainable system while minimizing disruption to ongoing development.
