# Motion & Elevation Standards

This document defines the implementation patterns for interactive motion and visual elevation (shadows) across the Raymond Gray Platform, drawing from established best practices in premium UI design.

## 🎞️ Motion Tabs System

We use **Framer Motion** with the `layoutId` prop to create seamless transitions between tab states. This provides a "liquid" feel where indicators slide smoothly rather than snapping.

### 1. The Sliding Pill
- **Logic**: A background `motion.div` is conditionally rendered inside the active tab button.
- **Transition**: Use a spring animation for a natural, tactile response.
  ```typescript
  transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
  ```
- **Component**: `<MotionTabs />` in `src/components/public/`.

### 2. Hover Highlights
- Independent of the active state, a secondary `motion.div` follows the cursor on hover.
- **Opacity**: Keep this subtle (e.g., `bg-rg-ink/5` or `bg-white/10`).
- **Persistence**: The hover pill should vanish immediately when the cursor leaves the tab list.

---

## 🏗️ Elevation & Shadows

Elevation is used sparingly to signify interactivity and hierarchy. We avoid heavy, multi-layered shadows in favor of "soft elevation."

### 1. Standard Shadows
- **Active Pill**: `shadow-sm` (subtle definition).
- **Navigation Dropdowns**: `shadow-lg` (depth for overlays).
- **Interactive Cards**: `shadow-none` by default, transitioning to `shadow-md` or a soft custom shadow on hover.

### 2. Custom "Soft" Shadow
For premium editorial sections, use this custom shadow utility:
```css
/* Tailwind Class */
.shadow-soft {
  shadow-[0_8px_30px_rgb(0,0,0,0.04)];
}
```

---

## 📍 Usage Reference

| Feature | Component | Location | Pattern |
|---------|-----------|----------|---------|
| Main Navigation | `TopNav` | `src/components/public/` | Sliding pill indicator for active routes. |
| Service Filters | `ServiceFilters` | `src/app/(marketing)/services/` | MotionTabs for category switching. |
| Dashboard Tabs | `PortalTabs` | `src/components/portal/` | Consistent sliding pill for portal sub-navigation. |
| Card Hover | `ServiceCard` | `src/components/public/` | `hover:shadow-soft` + `hover:-translate-y-1`. |

---

## 🛠️ Implementation Requirements

1.  **Framer Motion**: Must be installed (`bun add framer-motion`).
2.  **`AnimatePresence`**: Wrap dynamic components to handle exit animations.
3.  **Layout Synchronization**: Always provide a unique `layoutId` per tab-group to prevent conflicting animations across the page.
