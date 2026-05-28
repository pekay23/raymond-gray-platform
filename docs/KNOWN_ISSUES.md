# Known Issues & Workarounds

This document tracks active issues, resolved workarounds, and patterns to avoid.

## TopNav Inline Styles

**Problem**: Public CSS custom properties are scoped to `.rg-public`, while `TopNav` renders above `<main className="rg-public">`.

**Resolution**: TopNav uses inline styles for layout-critical values.

**Rule**: Do not refactor TopNav to rely on `.rg-public` scoped variables unless the scope model changes.

## SectionShell Must Pass HTML Attributes

**Problem**: `data-screen-label` drives TopNav section tracking.

**Resolution**: `SectionShell` extends `React.HTMLAttributes<HTMLElement>` and spreads `{...rest}`.

**Rule**: New wrapper components should preserve `data-*` attributes.

## Button Text Visibility on Hero Sections

**Problem**: Filled button text can become invisible on dark hero overlays when color is inherited incorrectly.

**Resolution**: `.rg-btn-filled` includes explicit color safeguards in `globals.css`.

**Rule**: Use `.rg-btn rg-btn-filled` instead of custom text color overrides.

## Tailwind 4 Theme Scoping

**Problem**: Tailwind 4 `@theme` and CSS variable utilities can behave differently depending on whether a component is inside `.rg-public` or `.rg-portal`.

**Rule**: Test variable-backed utilities in the component scope where they render.

## Resolved: iOS Viewport Scaling & Safe Area

**Problem**: On iOS Safari, input focus caused the browser to auto-zoom, and fixed elements overlapped the hardware notch on modern iPhones. Horizontal overflow occasionally caused page jitter.

**Resolution**: Enforced `maximumScale: 1` and `viewportFit: "cover"` in `layout.tsx`, and used `env(safe-area-inset-top)` in fixed headers. Applied `overflow-x-hidden` globally to `html` and `body` tags.

**Rule**: Do not remove `maximumScale: 1` from the root viewport configuration. Any new fixed top headers must account for `env(safe-area-inset-top)`.

## Resolved: Section Eyebrow Labels

Visible numbered section labels were removed from marketing pages. `data-screen-label` now drives the TopNav label by itself.

**Rule**: Do not re-add visible numbered section labels to marketing pages.

## Resolved: Marketing Sidebar Removal

The public marketing layout no longer has a sidebar. It uses a full-width editorial layout.

**Rule**: Do not add a sidebar to `app/(marketing)/layout.tsx`.

## Backlog: TopNav Backdrop Performance

`backdrop-filter: blur()` on TopNav may cause jank on lower-end mobile devices.

**Recommendation**: If jank is reported, add `will-change: transform` to the TopNav header or remove backdrop blur on mobile.

## Backlog: Phase 6 Supabase RLS Hardening

RLS is enabled, but granular policies are still pending. Server-side Prisma access currently masks this because app table reads do not yet happen directly from browser Supabase clients.

**Rule**: Do not add client-direct `supabase.from(...)` reads for app tables until role/company/assignment policies are in place.

## Backlog: Portal Polish

Portal IA and shell chrome are implemented, but several polish flows remain: company/facility/equipment edit UI, task checklists/comments, dispatch filters, distance-to-site/ETA, and storage uploads.

**Status**: Track these as Phase 3/4 polish and Phase 6 hardening work, not as missing portal foundation.

## Resolved: NextAuth v5 Session Retrieval

**Problem**: Using `getSession()` from `next-auth/react` or deprecated `@/lib/auth` exports inside Next.js App Router Server Components or API routes leads to errors or missing session data under NextAuth v5.

**Resolution**: Always use the `auth()` function exported from `@/lib/auth` for server-side session retrieval.

**Rule**: Do not use `getSession()` on the server.

## Resolved: Rigid Role Matching

**Problem**: Checking for strict string equality (`role === "ADMIN"`) incorrectly locks out higher-tier users like `SUPER_ADMIN`.

**Resolution**: A `ROLE_LEVEL` mapping was introduced in `src/lib/api-helpers.ts`. Helpers `requireRole(minRole)` and `requireOneOfRoles(...roles)` evaluate access based on minimum privilege levels, universally permitting `SUPER_ADMIN`.

**Rule**: Always use `requireRole` or `requireOneOfRoles` for server-side role validation. Never write `session.user.role === "X"`.

## Resolved: SUPER_ADMIN Impersonation

**Problem**: It was difficult to debug user-specific issues without requesting passwords or hardcoding backdoors.

**Resolution**: `SUPER_ADMIN` can set an `impersonate_id` cookie, which `auth.ts` intercepts to transparently replace the session payload with the target user's profile.

**Rule**: Do not build custom debug overrides; rely on the built-in impersonation system.

## Resolved: API Privilege Escalation Protection

**Problem**: API routes updating users could be exploited to assign roles higher than the caller's role, or to delete users with equal/higher roles.

**Resolution**: `PATCH` and `DELETE` in `src/app/api/admin/users/route.ts` now enforce strict boundaries, preventing modification of accounts with `targetLevel > requesterLevel`. The system completely rejects granting `SUPER_ADMIN` via API.

**Rule**: Any new role or user management endpoint must compare `ROLE_LEVEL` mappings before mutation.

## Resolved: Undefined Data Crashes (Array Mapping)

**Problem**: UI components (like `IdCardGenerator`) crashed with `users.map is not a function` when rendering before asynchronous data resolved.

**Resolution**: Added conditional checks or default fallbacks (`users || []`) before iterating arrays.

**Rule**: Always safeguard `.map()` calls on asynchronous data arrays.

## Resolved: Invalid Lucide React Icons

**Problem**: The build failed because `tsc` rejected several lucide-react icons (`Scan`, `QrCode`, `Building2`, `Banknote`, `Pencil`, `CloudOff`, `RefreshCw`) regardless of what the `.d.ts` file appeared to export.

**Resolution**: Replaced them with valid, supported icons (`Grid`, `Building`, `Save`, `Edit2`, `AlertCircle`, `RefreshCcw`).

**Rule**: Always use `bunx tsc --noEmit` as the oracle for valid imports; do not trust VS Code intellisense if it contradicts the TypeScript compiler output.

## Resolved: Vitest server-only Conflict

**Problem**: Using `import "server-only"` (e.g., in `src/lib/rate-limit.ts`) broke the entire vitest test suite.

**Resolution**: Installed `server-only` and aliased it to `tests/stubs/server-only.ts` inside `vitest.config.ts`.

**Rule**: Be mindful of `server-only` imports during test execution and ensure proper aliasing in the test configuration.

## Resolved: 2FA Bypass Vulnerability

**Problem**: `authenticate()` was running `signInWithPassword` (which sets the live session) and then returning `requiresTwoFactor` WITHOUT signing out. The TOTP prompt was cosmetic, as anyone with the password was already authenticated.

**Resolution**: `authenticate()` now calls `signOut()` when 2FA is required. The session is only re-established by `completeTwoFactorLogin` after the code is verified.

**Rule**: Always ensure temporary/partial authentication flows do not leave an active session cookie on the client.

## Resolved: Publicly Exposed Portal Routes

**Problem**: Certain server pages under `/portal` (like `/portal/equipment/[id]`) were querying data with no auth, as `/portal` was missing from the middleware matcher.

**Resolution**: Added `/portal` to `ROUTE_ROLES` and the middleware matcher/safePrefixes.

**Rule**: Explicitly declare all authenticated route namespaces in the middleware matcher.

## Resolved: Passkey Login 404

**Problem**: Passkey login redirected to a nonexistent `/portal/dashboard` route.

**Resolution**: `passkey/login-verify` was updated to return a role-based `redirectTo` property which the sign-in page consumes.

**Rule**: Always utilize centralized role-based routing helpers for redirects post-login.

## Known Issue: Linting Broken (Environmental)

**Problem**: `bun run lint` is currently broken due to a transitive `minimatch`/`brace-expansion` conflict (`expand is not a function`), independent of the ESLint version.

**Workaround**: Not a build gate. Will require a dependency override or clean reinstall in the future.

## Rule: Live API Keys

**Problem**: Throwaway scripts (like `gemma_api.py`) contained live Google API keys.

**Rule**: Never commit live API keys or credentials. Use `.env` variables and verify `.gitignore` covers all secret files.

## Resolved: Vercel Deployments Failing on Push

**Problem**: Commits were pushed to GitHub but were being completely rejected by Vercel before the build started, with the error `Hobby accounts are limited to daily cron jobs.`.

**Resolution**: The cron job schedule in `vercel.json` was updated from `*/15 * * * *` to `0 0 * * *` (once a day) to comply with Vercel's Hobby plan restrictions.

**Rule**: Do not schedule `vercel.json` crons to run more frequently than once a day on the Hobby tier. If higher frequency is required, trigger the API endpoint via external services (like GitHub Actions, cron-job.org) or upgrade to Vercel Pro.
