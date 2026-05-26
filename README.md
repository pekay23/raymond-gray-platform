# Raymond Gray Platform

The official Integrated Facilities & Engineering Management platform for Raymond Gray.

This platform provides a comprehensive suite of tools for facility management, vehicle bookings, technician dispatching, client reporting, and administrative oversight.

## Technology Stack

- **Framework:** Next.js 16 (App Router)
- **UI & Styling:** React 19, Tailwind CSS 4, shadcn/ui, Radix UI, Framer Motion
- **Database & ORM:** PostgreSQL (Neon Serverless), Prisma 7
- **Authentication:** NextAuth v5 (Beta) with Passkeys & TOTP 2FA support, Supabase
- **Package Manager:** Bun

## Project Architecture

The application is structured into several core route groups:
- `(marketing)` - The public-facing website, services overview, and contact pages.
- `(portal)` - The authenticated dashboard interfaces broken down into:
  - `/admin` - Global oversight, ledger, user management, and live tracking.
  - `/technician` - Mobile-optimized job tracking, checklist execution, and HSE compliance.
  - `/client` - Secure access to discovery reports, service tracking, and invoices.

## Quick Start

Ensure you have [Bun](https://bun.sh/) installed.

1. **Install Dependencies**
   ```bash
   bun install
   ```

2. **Database Setup**
   Ensure your `.env` is configured properly (see `.env.example`).
   ```bash
   bunx prisma generate
   bunx prisma db push
   bunx tsx prisma/seed.ts
   ```

3. **Run Development Server**
   ```bash
   bun run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Documentation

Comprehensive documentation for this project lives in the `/docs` directory. 
- You can find the architectural overview, setup guides, design system definitions, and a detailed changelog there.
- You can generate browsable HTML documentation by running `bun run docs:html` and opening `docs/html/index.html`.

## Code Quality

This project enforces strict typing and linting.
- **Linting:** `bun run lint`
- **Testing:** `bun run test` (Vitest)
