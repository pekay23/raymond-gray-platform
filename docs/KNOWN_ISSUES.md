# Known Issues & Workarounds

This document tracks active issues, resolved workarounds, and patterns to avoid.

---

## ⚠️ CSS Variable Scoping — TopNav Inline Styles
**Problem**: CSS custom properties (e.g., `--rg-bg`, `--rg-pad-x`) are scoped to `.rg-public` in `globals.css`. The `TopNav` component is rendered outside this scope (in the layout, above `<main className="rg-public">`).

**Symptoms**: TopNav background, padding, and backdrop-filter don't apply when using CSS variables.

**Resolution**: TopNav uses **inline styles** for all layout-critical properties. This is intentional.

**Rule**: Do NOT refactor TopNav to use CSS variables or Tailwind classes that depend on `:root`/`.rg-public` scoped variables. If you must change TopNav styles, use inline `style={{}}` props.

---

## ⚠️ SectionShell Must Pass Through HTML Attributes
**Problem**: `SectionShell` initially only accepted typed props (`className`, `id`, etc.) and silently dropped `data-*` attributes like `data-screen-label`.

**Resolution**: `SectionShell` now extends `React.HTMLAttributes<HTMLElement>` and uses `{...rest}` spread to pass through all attributes.

**Rule**: If you create new wrapper components, always extend `React.HTMLAttributes` and spread `{...rest}` to preserve data attributes needed by the TopNav section tracker.

---

## ⚠️ Button Text Visibility on Hero Sections  
**Problem**: `.rg-btn-filled` button text was invisible on hero sections due to color inheritance conflicts.

**Resolution**: Added `!important` to `color` and `border-color` on `.rg-btn-filled` and `.rg-btn-filled:hover` in `globals.css`.

**Rule**: All filled buttons must use the `.rg-btn-filled` class — never manually set button text color.

---

## ⚠️ Tailwind 4.0 @theme Scoping
**Problem**: Tailwind 4.0 uses `@theme` blocks that scope differently from Tailwind 3's `tailwind.config`. Some utility classes referencing CSS variables may not work as expected inside components that sit outside the `.rg-public` wrapper.

**Rule**: Test any new Tailwind utility class that references a CSS variable. If it doesn't apply, check whether the component is inside `.rg-public`.

---

## ✅ Resolved: Section Eyebrow Labels
**What changed**: All visible section eyebrow labels (e.g., `<span className="rg-eyebrow"><span className="num">A</span>Section Name</span>`) have been removed from marketing pages. The `data-screen-label` attribute on sections now solely drives the TopNav section title display.

**Rule**: Do not re-add visible numbered section labels to marketing pages.

---

## ✅ Resolved: Sidebar Removal
**What changed**: The marketing layout previously had a sidebar component. This was removed to achieve a full-width editorial experience matching the design handoff.

**Rule**: Do not add a sidebar to `app/(marketing)/layout.tsx`.

---

## 🔲 Backlog: Performance — backdrop-filter on TopNav
**Issue**: `backdrop-filter: blur()` on the TopNav header may cause performance regressions on lower-end mobile devices.

**Recommendation**: If jank is reported, add `will-change: transform` to the TopNav header element, or consider removing `backdrop-filter` on mobile via a media query.

---

## 🔲 Backlog: Portal Integration
**Issue**: The "Client Portal" and "Technician Portal" navigation items are placeholders. The actual portal functionality is not yet implemented.

**Status**: Marketing site is complete. Portal development is next phase.
