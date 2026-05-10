# Contributing to Raymond Gray Platform

## Branch Strategy
- `main` — Production-ready code.
- `staging` — Pre-production validation.
- `develop` — Integration branch for features.
- `feature/*` — Individual feature development.

## Commit Messages
We use **Conventional Commits** for clarity and potential automation:
- **feat**: A new feature.
- **fix**: A bug fix.
- **docs**: Documentation changes.
- **refactor**: Code change that neither fixes a bug nor adds a feature.
- **style**: Formatting, missing semi colons, etc. (no code change).
- **chore**: Build process, dependency updates, etc.

## Development Workflow
1. Branch from `develop`.
2. Install dependencies: `bun install`.
3. Sync database: `bun x prisma db push`.
4. Make changes and verify with `bun run build`.
5. Submit a PR to `develop`.

## Database Migrations
- Always use `bun x prisma migrate dev --name <description>` to generate migration files.
- Never modify the database schema directly — always go through Prisma.
- Run `bun x prisma generate` after any schema change.

## Coding Standards

### TypeScript
- **Strict mode** is enabled — no `any` types without justification.
- All component props must be typed via interfaces.
- Prefer `const` over `let`; never use `var`.

### Components
- All public-facing (marketing) components live in `src/components/public/`.
- Export all public components through the barrel file `src/components/public/index.ts`.
- Import from `@/components/public` — never import individual component files.

### CSS & Styling
- Marketing pages use the custom CSS design system defined in `globals.css`.
- Use CSS classes from the design system (e.g., `rg-btn`, `rg-display-lg`) — don't inline equivalent styles.
- See [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) for the full token reference.

### Images
- All marketing images must be `.webp` format in `/public/images/`.
- Always use `next/image` with `fill` prop and explicit `sizes` attribute.
- Never use `<img>` tags directly.

### Accessibility
- All interactive elements must have unique, descriptive IDs.
- All images must have meaningful `alt` text.
- Use semantic HTML (`section`, `article`, `nav`, `aside`) appropriately.

## What NOT to Do
- ❌ Do not add section eyebrow labels (numbered prefixes like A, B, 01, 02) to page content.
- ❌ Do not move TopNav styles from inline to CSS classes (scoping issue — see KNOWN_ISSUES.md).
- ❌ Do not import components from individual files — always use the barrel export.
- ❌ Do not use `<img>` tags or non-webp images on marketing pages.
- ❌ Do not add a sidebar to the marketing layout — it was intentionally removed.
