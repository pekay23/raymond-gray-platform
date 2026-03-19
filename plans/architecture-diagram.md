# Raymond Gray Platform - Architecture Diagrams

## Current Architecture (As-Is)

```mermaid
flowchart TB
    subgraph Client["Client Layer"]
        Browser["Browser"]
    end

    subgraph NextApp["Next.js App"]
        subgraph AppRouter["App Router"]
            Marketing["Marketing Pages<br/>/about, /services, etc."]
            Portal["Portal Routes<br/>/admin, /client, /technician"]
            API["API Routes<br/>/api/*"]
        end

        subgraph Components["Components"]
            UI["UI Components<br/>shadcn/ui"]
            PortalUI["Portal Components<br/>Shell, Sidebar, Header"]
            RoleComponents["Role Components<br/>admin/, client/, technician/"]
            Providers["Providers<br/>Auth, Theme"]
        end

        subgraph Lib["Lib"]
            Prisma["Prisma Client"]
            Auth["NextAuth Config"]
            Validations["Zod Schemas"]
            Utils["Utilities"]
        end
    end

    subgraph Database["Database"]
        Postgres[("PostgreSQL")]
    end

    subgraph External["External Services"]
        Email["Email Service<br/>Resend"]
        Sheets["Google Sheets"]
    end

    Browser --> Marketing
    Browser --> Portal
    Browser --> API

    Portal --> PortalUI
    Portal --> RoleComponents
    Marketing --> UI

    PortalUI --> Providers
    RoleComponents --> Lib
    API --> Lib

    Prisma --> Postgres
    Auth --> Prisma
    Email --> Browser
```

### Current Data Flow

```mermaid
sequenceDiagram
    participant Browser
    participant Page as Server Component
    participant API as API Route
    participant Prisma as Prisma Client
    participant DB as PostgreSQL

    Note over Browser,DB: Current Pattern - Direct DB Access

    Browser->>Page: Request Page
    Page->>Prisma: prisma.inquiry.findMany()
    Prisma->>DB: SQL Query
    DB-->>Prisma: Results
    Prisma-->>Page: Data
    Page-->>Browser: Rendered HTML

    Note over Browser,DB: API Route Pattern

    Browser->>API: POST /api/inquiries
    API->>Prisma: prisma.inquiry.create()
    Prisma->>DB: INSERT
    DB-->>Prisma: Result
    Prisma-->>API: Data
    API-->>Browser: JSON Response
```

---

## Proposed Architecture (To-Be)

```mermaid
flowchart TB
    subgraph Client["Client Layer"]
        Browser["Browser"]
        Hooks["Custom Hooks<br/>useAuth, useTheme"]
    end

    subgraph NextApp["Next.js App"]
        subgraph AppRouter["App Router"]
            Marketing["Marketing Pages"]
            Portal["Portal Routes"]
            subgraph API["API Routes /api/v1/"]
                AuthRoutes["Auth Routes"]
                ResourceRoutes["Resource Routes"]
            end
            Actions["Server Actions"]
        end

        subgraph Components["Components"]
            UI["UI Components<br/>components/ui/"]
            Layout["Layout Components<br/>components/layout/"]
            subgraph Features["Feature Components<br/>components/features/"]
                AdminFeat["Admin Features"]
                ClientFeat["Client Features"]
                TechFeat["Technician Features"]
            end
        end

        subgraph Server["Server Layer"]
            subgraph Services["Services<br/>server/services/"]
                InquirySvc["InquiryService"]
                UserSvc["UserService"]
                DiscoverySvc["DiscoveryService"]
            end

            subgraph Repositories["Repositories<br/>server/data/"]
                InquiryRepo["InquiryRepository"]
                UserRepo["UserRepository"]
            end

            subgraph Actions["Server Actions<br/>server/actions/"]
                AdminActions["Admin Actions"]
                TechActions["Technician Actions"]
            end
        end

        subgraph Lib["Lib<br/>lib/"]
            Prisma["Prisma Client"]
            Auth["Auth Config"]
            Validations["Domain Validations"]
            Utils["Utilities"]
        end

        subgraph Types["Types<br/>types/"]
            Models["Domain Models"]
            Api["API Contracts"]
        end
    end

    subgraph Database["Database Layer"]
        Postgres[("PostgreSQL")]
    end

    subgraph External["External Services"]
        Email["Email Service"]
        Sheets["Google Sheets"]
    end

    Browser --> Marketing
    Browser --> Portal
    Browser --> API
    Browser --> Actions

    Portal --> Features
    Marketing --> Layout
    Features --> UI
    Features --> Hooks

    Actions --> Services
    API --> Services
    Services --> Repositories
    Services --> Lib
    Repositories --> Prisma

    Prisma --> Postgres

    Services --> Email
    Services --> Sheets
```

### Proposed Data Flow

```mermaid
sequenceDiagram
    participant Browser
    participant Component as React Component
    participant Action as Server Action
    participant Service as Service Layer
    participant Repo as Repository
    participant Prisma as Prisma Client
    participant DB as PostgreSQL

    Note over Browser,DB: New Pattern - Service Layer

    Browser->>Component: User Interaction
    Component->>Action: invoke Server Action
    Action->>Service: inquiryService.assignTech()
    Service->>Repo: repository.assign()
    Repo->>Prisma: prisma.inquiry.update()
    Prisma->>DB: UPDATE SQL
    DB-->>Prisma: Result
    Prisma-->>Repo: Data
    Repo-->>Service: Entity
    Service-->>Action: Result<T>
    Action-->>Component: ActionResult
    Component-->>Browser: UI Update

    Note over Browser,DB: API Pattern with Service Layer

    Browser->>API: API Request
    API->>Service: service.method()
    Service->>Repo: repository.query()
    Repo->>Prisma: prisma find/create
    Prisma->>DB: SQL
    DB-->>Prisma: Data
    Prisma-->>Repo: Records
    Repo-->>Service: Entities
    Service-->>API: Response DTO
    API-->>Browser: JSON Response
```

---

## Layer Dependencies

### Current Layer Dependencies (Problematic)

```mermaid
flowchart LR
    subgraph Current["Current Architecture"]
        Pages["Pages/<br/>Components"]
        Lib["Lib<br/>Utilities"]
        Prisma["Prisma<br/>Client"]
        DB[("Database")]
    end

    Pages --> Lib
    Pages --> Prisma
    Lib --> Prisma
    Prisma --> DB

    style Pages fill:#ffcccc
    style Prisma fill:#ffcccc
```

**Issues:**

- Pages directly access database
- No abstraction layer
- Business logic scattered
- Testing is difficult

### Proposed Layer Dependencies

```mermaid
flowchart LR
    subgraph Proposed["Proposed Architecture"]
        UI["UI Layer<br/>Components/Pages"]
        Actions["Action Layer<br/>Server Actions/API"]
        Services["Service Layer<br/>Business Logic"]
        Repos["Repository Layer<br/>Data Access"]
        Prisma["Prisma<br/>ORM"]
        DB[("Database")]
    end

    UI --> Actions
    Actions --> Services
    Services --> Repos
    Repos --> Prisma
    Prisma --> DB

    style UI fill:#ccffcc
    style Services fill:#ccffcc
    style Repos fill:#ccffcc
```

**Benefits:**

- Clear separation of concerns
- Testable layers
- Swappable implementations
- Single responsibility

---

## Authentication Flow

### Current Auth Flow

```mermaid
flowchart TD
    Browser["Browser"] -->|"1. Login Request"| SignIn["/signin Page"]
    SignIn -->|"2. Credentials"| AuthHandler["NextAuth Handler"]
    AuthHandler -->|"3. Validate"| DB[("User DB")]
    DB -->|"4. User Data"| AuthHandler
    AuthHandler -->|"5. JWT Token"| Browser
    Browser -->|"6. Request with Cookie"| Middleware["Middleware"]
    Middleware -->|"7. Check Session"| AuthHandler
    AuthHandler -->|"8. Valid Session"| Middleware
    Middleware -->|"9. Allow/Deny"| Protected["Protected Route"]
```

### Improved Auth Flow

```mermaid
flowchart TD
    subgraph AuthFlow["Authentication Flow"]
        Browser["Browser"]
        SignIn["/signin Page"]
        AuthHandler["NextAuth Handler"]
        AuthHelpers["Auth Helpers<br/>lib/auth-helpers.ts"]
        Middleware["Middleware"]
        Protected["Protected Route"]
    end

    subgraph Database["Database"]
        DB[("User DB")]
    end

    Browser -->|"1. POST /api/auth/*"| AuthHandler
    AuthHandler -->|"2. validateUser()"| DB
    DB -->|"3. User"| AuthHandler
    AuthHandler -->|"4. Set Session"| Browser

    Browser -->|"5. Request + Cookie"| Middleware
    Middleware -->|"6. requireAuth()"| AuthHelpers
    AuthHelpers -->|"7. Check Role"| Middleware
    Middleware -->|"8. Redirect or Allow"| Protected

    Protected -->|"9. auth()"| AuthHelpers
```

---

## Component Hierarchy

### Current Component Structure

```
components/
├── Breadcrumbs.tsx
├── ConfirmModal.tsx
├── Footer.tsx
├── Navbar.tsx
├── Providers.tsx
├── VantaBackground.tsx
├── admin/          # By role
├── client/         # By role
├── portal/         # Shared portal
├── providers/      # Provider components
└── technician/     # By role
```

### Proposed Component Structure

```
components/
├── ui/                    # shadcn/ui components
│   ├── button.tsx
│   ├── card.tsx
│   └── ...
├── layout/                # Layout components
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   └── PortalShell.tsx
├── forms/                 # Form components
│   ├── FormField.tsx
│   └── FormError.tsx
└── features/              # Feature-based
    ├── admin/
    │   ├── AnalyticsCharts.tsx
    │   └── UserManagement.tsx
    ├── client/
    │   ├── ActiveJobsCarousel.tsx
    │   └── JobTimer.tsx
    ├── technician/
    │   ├── CompleteJobForm.tsx
    │   └── StartJobForm.tsx
    └── portal/
        ├── PortalHeader.tsx
        ├── PortalSidebar.tsx
        └── UserMenu.tsx
```

---

## Service Layer Detail

```mermaid
classDiagram
    class InquiryService {
        -repository: InquiryRepository
        -notificationService: NotificationService
        +getInquiriesForAdmin(userId)
        +getInquiriesForTechnician(techId)
        +assignTechnician(inquiryId, techId)
        +startJob(inquiryId, code)
        +completeJob(inquiryId, code)
    }

    class UserService {
        -repository: UserRepository
        +createUser(data)
        +updateUser(id, data)
        +deleteUser(id)
        +getTechnicians()
    }

    class DiscoveryService {
        -repository: DiscoveryRepository
        +createReport(data, authorId)
        +updateReport(id, data)
        +getReportsForClient(clientId)
    }

    class InquiryRepository {
        -prisma: PrismaClient
        +findById(id)
        +findMany(params)
        +create(data)
        +update(id, data)
        +delete(id)
    }

    class UserRepository {
        -prisma: PrismaClient
        +findById(id)
        +findByEmail(email)
        +create(data)
        +update(id, data)
    }

    InquiryService --> InquiryRepository
    UserService --> UserRepository
    DiscoveryService --> InquiryRepository
```

---

## API Route Structure

### Current Structure

```
api/
├── admin/
│   ├── inquiries/
│   │   ├── route.ts
│   │   └── [id]/
│   │       ├── route.ts
│   │       └── assign/
│   │           └── route.ts
├── discovery/
├── notifications/
└── ...
```

### Proposed Structure

```
api/
├── v1/                           # Versioned API
│   ├── admin/
│   │   ├── inquiries/
│   │   │   ├── route.ts          # GET, POST
│   │   │   └── [id]/
│   │   │       ├── route.ts      # GET, PATCH, DELETE
│   │   │       └── assign/
│   │   │           └── route.ts  # POST
│   │   └── users/
│   ├── technician/
│   │   └── jobs/
│   └── client/
│       └── requests/
└── auth/                         # Auth API
    └── [...nextauth]/
```

---

## Migration Path

```mermaid
gantt
    title Architecture Migration Timeline
    dateFormat YYYY-MM-DD
    section Phase 1
    Fix Generated Prisma    :done, p1_1, 2026-03-18, 1d
    Remove Duplicate Providers :done, p1_2, after p1_1, 1d
    Reorganize Validations   :active, p1_3, after p1_2, 2d

    section Phase 2
    Create Service Layer     :p2_1, after p1_3, 3d
    Migrate Inquiry Service  :p2_2, after p2_1, 3d
    Extract Auth Helpers     :p2_3, after p2_1, 2d

    section Phase 3
    Reorganize Components    :p3_1, after p2_2, 3d
    Expand Types             :p3_2, after p2_3, 2d

    section Phase 4
    Add Tests                :p4_1, after p3_2, 3d
    Documentation            :p4_2, after p4_1, 2d
```

---

## Key Improvements Summary

| Aspect         | Current                | Proposed            | Benefit                  |
| -------------- | ---------------------- | ------------------- | ------------------------ |
| Data Access    | Direct Prisma in pages | Repository pattern  | Testability, abstraction |
| Business Logic | Scattered in pages     | Service layer       | Reusability, clarity     |
| Components     | By role                | By feature + shared | Better organization      |
| Auth           | Duplicated checks      | Helper utilities    | DRY, consistency         |
| Types          | Minimal                | Comprehensive       | Type safety              |
| API            | Flat structure         | Versioned           | Future-proofing          |
