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
