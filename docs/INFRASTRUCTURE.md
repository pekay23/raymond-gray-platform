# Infrastructure & Deployment

## Runtime & Package Manager
- **Bun**: Used for all package management and running the dev server.
  - `bun dev`: Starts the Next.js development server.
  - `bun install`: Standard installation command.

## Database & Prisma
- **ORM**: Prisma 7.
- **Provider**: Neon (PostgreSQL).
- **Configuration**:
  - `prisma/schema.prisma`: Schema definition (datasource URL removed to satisfy Prisma 7 requirements).
  - `prisma.config.ts`: Centralized configuration for the Prisma client and Neon adapter.
  - `src/lib/prisma.ts`: Exports the singleton Prisma instance using `PrismaNeon`.

## Deployment Strategy
- **Platform**: Vercel.
- **Environment Variables**:
  - `DATABASE_URL`: Primary connection string.
  - `DIRECT_URL`: Used for migrations and shadow database.
- **Middleware**: Standard Next.js middleware for authentication and portal routing.
