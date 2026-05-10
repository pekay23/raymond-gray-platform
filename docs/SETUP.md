# Setup Guide

## Prerequisites
- Node.js >= 20.0.0
- npm >= 10.0.0 (or Bun)
- PostgreSQL database (Neon recommended)

## Installation
```bash
git clone <repo-url>
cd raymond-gray-platform
bun install
```

## Environment Configuration
```bash
cp .env.example .env
# Edit .env with your database URL, API keys, etc.
```

### Required Environment Variables
| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string (Neon) |
| `NEXTAUTH_SECRET` | Auth session secret |
| `NEXTAUTH_URL` | Base URL (e.g., `http://localhost:3000`) |

## Database Setup
```bash
bun x prisma generate         # Generate Prisma client
bun x prisma db push           # Push schema to database
bun x prisma db seed           # Seed with initial data (if configured)
```

## Development
```bash
bun dev                  # Start dev server (http://localhost:3000)
bun run build                # Production build
bun run lint                 # Run ESLint
```

## Production
```bash
npm run build
bun start
```
