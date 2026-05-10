# Implementation Plan — Handoff → Production Parity

> **Source of truth**: `raymond-gray-handoff/project/` (Claude Design prototypes)
> **Target**: `src/app/(marketing)/` (Next.js 16 production site)
> **Reference site**: [relats.com](https://relats.com) — seamless image + text editorial style

---

## Status Key
- ✅ Done — section matches handoff
- 🟡 Partial — structure matches, needs images or minor polish
- 🔴 Missing — not implemented or significantly different
- 📷 Needs Image — image placeholder exists in handoff, needs generation

---

## Phase 0: Pre-Work (COMPLETE)

| Task | Status |
|------|--------|
| Remove all visible section eyebrow labels | ✅ |
| Preserve `data-screen-label` for TopNav tracking | ✅ |
| Fix `SectionShell` to pass through HTML attributes | ✅ |
| Fix button text visibility on hero sections | ✅ |
| Fix discovery page JSX tag mismatch | ✅ |
| Favicon integration | ✅ |
| Project documentation (docs/) | ✅ |
| Migrate to Bun runtime | ✅ |

---

## Phase 1: Homepage (`index.html` → `(marketing)/page.tsx`)

### Section-by-Section Comparison

| # | Handoff Section | Handoff Label | Implementation Status | Notes |
|---|----------------|---------------|----------------------|-------|
| 1 | Hero | `Home / Hero` | ✅ | Structure matches. High-fidelity cinematic asset generated (`heros/hero-home.webp`). |
| 2 | Service Strip | `Home / Service Strip` | ✅ | Structure matches (3 cols: IFM, EV, Specialist). Correctly text-only. |
| 3 | Foundations | `Home / Founded On` | ✅ | Text matches handoff. Uses `display-md` equivalent. |
| 4 | Three Pillars | `Home / Three Pillars` | ✅ | Structure matches. High-fidelity cinematic assets generated and categorized (`heros/hero-engineering.webp`, `services/helpdesk.webp`, `services/canteen.webp`). |
| 5 | Quote Slab | `Home / Quote` | ✅ | Dark section, blockquote, citation — all match. |
| 6 | Difference Grid | `Home / Difference` | ✅ | 4 commitment cards with roman numeral glyphs, titles, descriptions — all match. |
| 7 | Mission & Vision | `Home / Values` | ✅ | 2-column layout: heading + mission/vision left, numbered values list right — matches handoff. |
| 8 | Activity Ticker | `Home / Updates` | ✅ | Data matches. Layout simplified. |
| 9 | CTA Band | `Home / CTA` | ✅ | Text, buttons, layout match handoff. |

### Homepage Image Inventory

| Slot | Aspect Ratio | Current Asset | Status |
|------|-------------|---------------|--------|
| Hero background | Full-bleed cover | `hero-home.webp` ✅ | Done |
| Pillar 1 (Technical) | 4:3 | `hero-engineering.webp` ✅ | Done |
| Pillar 2 (Workplace) | 4:3 | `helpdesk.webp` ✅ | Done |
| Pillar 3 (Hospitality) | 4:3 | `canteen.webp` ✅ | Done |

---

## Phase 2: Service Pages

### IFM (`ifm.html` → `services/ifm/page.tsx`)

| # | Handoff Section | Status | Notes |
|---|----------------|--------|-------|
| 1 | Hero | 🟡 | Structure matches. Has hero image. |
| 2 | IFM Advantage | ✅ | Text + 6-card grid match. |
| 3 | Three Pillars | ✅ | Pillar cards with scope lists. |
| 4 | Engagement Model | ✅ | 5-step numbered process. |
| 5 | Assessment CTA | ✅ | Dark slab with CTA button. |

### Technical / Engineering (`technical.html` → `services/engineering/page.tsx`)

| # | Handoff Section | Status | Notes |
|---|----------------|--------|-------|
| 1 | Hero | 🟡 | Structure matches. Has hero image. |
| 2 | Approach | ✅ | Text matches. |
| 3 | Disciplines | 🟡 | Discipline cards + scope lists match. **📷 Handoff has 2 image placeholders**: `chiller plant · technician hand` (16:9) and `BMS dashboard · screens` (16:9) — **need generation**. |
| 4 | Asset Intelligence | ✅ | Dark slab with metrics. |
| 5 | Capital Projects | ✅ | Text matches. |
| 6 | How We Deliver | ✅ | Numbered delivery steps. |

### Workplace (`workplace.html` → `services/workplace/page.tsx`)

| # | Handoff Section | Status | Notes |
|---|----------------|--------|-------|
| 1 | Hero | 🟡 | Structure matches. Has hero image. |
| 2 | Disciplines | 🟡 | Discipline blocks match. Handoff has an actual `interiordesign.jpg` image (16:9) inline — we have this. **📷 Second placeholder**: `plants · breakout · daylight` (16:9) — **needs generation**. |
| 3 | Why It Matters | ✅ | Dark slab with text. |
| 4 | Programmes | ✅ | Programme list. |

### Hospitality (`hospitality.html` → `services/hospitality/page.tsx`)

| # | Handoff Section | Status | Notes |
|---|----------------|--------|-------|
| 1 | Hero | 🟡 | Structure matches. Has hero image. |
| 2 | Disciplines | 🟡 | Discipline blocks match. **📷 2 image placeholders**: `housekeeper · folded linen` (16:9) and `turn-down service · brass key` (16:9) — **need generation**. |
| 3 | Standard | ✅ | Dark slab. |
| 4 | Sectors | ✅ | Sector list. |

### EV & Automotive (`ev.html` → `services/vehicle-repairs/page.tsx`)

| # | Handoff Section | Status | Notes |
|---|----------------|--------|-------|
| 1 | Hero | 🟡 | Structure matches. Has hero image. |
| 2 | Pillars | 🟡 | Pillar blocks match. **📷 1 image placeholder**: `charging bay · cable detail` (16:9) — **needs generation**. |
| 3 | Transition | ✅ | Dark slab. |
| 4 | Note | ✅ | Bottom note section. |

### Specialist & Bespoke (`specialist.html` → `services/construction/page.tsx`)

| # | Handoff Section | Status | Notes |
|---|----------------|--------|-------|
| 1 | Hero | 🟡 | Structure matches. Has hero image. |
| 2 | BUILD MY HOME FOR ME | ✅ | Full-bleed dark section with service cards. |
| 3 | Other Bespoke | ✅ | Additional service cards. |
| 4 | Note | ✅ | Bottom note section. |

---

## Phase 3: About & Contact Pages

### About (`about.html` → `about/page.tsx`)

| # | Handoff Section | Status | Notes |
|---|----------------|--------|-------|
| 1 | Hero | 🟡 | Structure matches. Has hero image. |
| 2 | Origins | ✅ | Company history text. |
| 3 | Principles | ✅ | Dark slab with operating principles. |
| 4 | How We Work | ✅ | Numbered process steps. |
| 5 | Contact | ✅ | Contact details (now on separate `/contact` page). |

### Pre-Mobilisation / Discovery (`pre-mobilisation.html` → `discovery/page.tsx`)

| # | Handoff Section | Status | Notes |
|---|----------------|--------|-------|
| 1 | Form Aside | ✅ | Split layout with dark aside + form. Process steps. |
| 2 | Form Body | ✅ | Multi-section form with all fields. |

---

## Phase 4: Image Generation (Next Priority)

### Image Generation Strategy

Following the **relats.com** editorial approach:
- Images should fill sections seamlessly alongside text
- No text burned into images — all text comes from the page markup
- Images should have sufficient negative space / focal-depth blur for text overlays
- Dark gradient overlays on hero images to ensure text readability
- 16:9 editorial images should feel cinematic, not stock-photo-like

### Image Queue

| # | Page | Slot | Subject | Aspect Ratio | Overlay | Priority |
|---|------|------|---------|-------------|---------|----------|
| 1 | Technical | Discipline block 1 | Chiller plant, technician's hands working on equipment | 16:9 | None | P1 |
| 2 | Technical | Discipline block 2 | BMS dashboard screens, control room | 16:9 | None | P1 |
| 3 | Workplace | Discipline block 2 | Office breakout area, plants, natural daylight | 16:9 | None | P1 |
| 4 | Hospitality | Discipline block 1 | Housekeeper with folded linen, hotel corridor | 16:9 | None | P1 |
| 5 | Hospitality | Discipline block 2 | Turn-down service detail, brass key on bedside | 16:9 | None | P1 |
| 6 | EV | Pillar block | EV charging bay, cable detail, modern car | 16:9 | None | P1 |
| 7 | All service pages | Hero backgrounds | Page-specific hero images | Full-bleed | Dark gradient | P2 (existing assets work) |

### Image Generation Rules

1. **Resolution**: Generate at 1920×1080 minimum for 16:9 slots, 2560×1440 for hero backgrounds
2. **Format**: Convert to `.webp` after generation for production
3. **Style**: Editorial photography — shallow depth of field, warm lighting, professional but not sterile
4. **Text safety**: Leave negative space on the left/bottom where text overlays appear
5. **Color palette**: Warm neutrals, touches of emerald green (brand accent), deep charcoal
6. **No text in images**: All visible text comes from the HTML markup

---

## Phase 5: Polish & Typography

| Task | Priority | Notes |
|------|----------|-------|
| Marquee font: use display font (Instrument Serif) instead of mono | P2 | Handoff uses `var(--font-display)` with italic style for marquee items |
| Service strip CTA text: "Explore IFM" → "02/03 Pillar" style or keep simplified | P3 | Design decision — current simplified version is cleaner |
| Updates ticker left-column layout | P3 | Handoff has a 200px eyebrow column — could be added back |
| Font: Fraunces vs Instrument Serif | P3 | Handoff uses Fraunces; we use Instrument Serif. Both are valid optical-size serif families. Keep Instrument Serif unless client requests Fraunces specifically. |

---

## Phase 6: Pages Not in Handoff

These pages exist in production but have no handoff equivalent:

| Page | Status | Notes |
|------|--------|-------|
| Services Index (`/services`) | ✅ Custom | Clean service catalogue page — not in handoff but well-structured |
| Contact (`/contact`) | ✅ Custom | Contact form + departments — handoff had this inside about.html |
| FAQs (`/faqs`) | ✅ Custom | Accordion FAQ — not in handoff |
| Sign In (`/signin`) | ✅ Custom | Auth page — not in handoff |

---

## Summary

| Category | Total | Done | Partial | Missing |
|----------|-------|------|---------|---------|
| Homepage sections | 9 | 9 | 0 | 0 |
| IFM sections | 5 | 4 | 1 | 0 |
| Technical sections | 6 | 4 | 2 (images) | 0 |
| Workplace sections | 4 | 2 | 2 (images) | 0 |
| Hospitality sections | 4 | 2 | 2 (images) | 0 |
| EV sections | 4 | 3 | 1 (image) | 0 |
| Specialist sections | 4 | 4 | 0 | 0 |
| About sections | 5 | 5 | 0 | 0 |
| Discovery sections | 2 | 2 | 0 | 0 |
| **Total** | **43** | **32** | **11** | **0** |

> **The primary gap is images**. All structural markup, text content, and layout patterns match the handoff. The 6 image placeholders in the handoff design are the main remaining work items.
