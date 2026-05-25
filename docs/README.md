# Raymond Gray Platform Documentation

This folder contains the living documentation for the Raymond Gray Integrated Facilities & Engineering platform.

## Quick Links

| Document | Purpose |
|----------|---------|
| [HANDOFF.md](./HANDOFF.md) | Current implementation status and continuation notes |
| [guides/SETUP.md](./guides/SETUP.md) | Install, configure, and run the project |
| [architecture/ARCHITECTURE.md](./architecture/ARCHITECTURE.md) | System overview, routes, auth, data, and design decisions |
| [architecture/INFRASTRUCTURE.md](./architecture/INFRASTRUCTURE.md) | Deployment, Supabase, Prisma, storage, and environment reference |
| [guides/DESIGN_SYSTEM.md](./guides/DESIGN_SYSTEM.md) | Current design system rules |
| [guides/DEVELOPMENT-GUIDELINES.md](./guides/DEVELOPMENT-GUIDELINES.md) | Engineering and documentation workflow |
| [KNOWN_ISSUES.md](./KNOWN_ISSUES.md) | Active issues, workarounds, and patterns to avoid |
| [CHANGELOG.md](./CHANGELOG.md) | Version history and notable changes |
| [plans/FUTURE_PLANS.md](./plans/FUTURE_PLANS.md) | Roadmap and remaining product work |

## For AI Agents

Before writing code:
1. Read `HANDOFF.md` for the latest implementation status.
2. Read `architecture/ARCHITECTURE.md` and `architecture/INFRASTRUCTURE.md`.
3. Read `KNOWN_ISSUES.md` to avoid reintroducing old problems.
4. Read `guides/DESIGN_SYSTEM.md` before touching UI.

Generated browsable docs live in `docs/html/` and can be rebuilt with:

```bash
bun run docs:html
```
