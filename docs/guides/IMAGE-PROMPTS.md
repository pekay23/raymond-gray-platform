# Image Generation Prompt Specification

> **Purpose**: Canonical prompt reference for generating every image on the Raymond Gray marketing platform.
> **Brand**: Raymond Gray — UK-standard facilities management, engineering & hospitality in Ghana.
> **Visual identity**: Relats.com editorial style — cinematic, warm, premium, never stock-photo. Shallow depth-of-field, intentional negative space, no text burned into images.
> **Last updated**: 2026-05-07

---

## Global Style Rules

All images must adhere to these rules without exception:

| Rule | Detail |
|------|--------|
| **No text in images** | All visible text comes from the HTML page markup. Never burn text, logos, or watermarks into any generated image. |
| **Color palette** | Warm neutrals (stone, sand, warm grey). Touches of emerald green (`oklch(0.72 0.18 156)` — the brand accent). Deep charcoal (`oklch(0.15 0.015 256)`) for shadows. Avoid cold blues, saturated reds, or neon. |
| **Lighting** | Golden hour or soft overcast. Warm tone. Directional light preferred. Avoid flat, shadowless studio lighting. |
| **Composition** | Leave generous negative space on the left side and bottom edge for text overlays. Subject should occupy 40–60% of the frame. |
| **Depth of field** | Shallow to medium — f/2.0 to f/4.0 equivalent. Foreground detail sharp, background softly blurred. Creates cinematic separation. |
| **People** | When present, show Black African professionals in their working environment. Never posed. Candid, focused, competent. Wearing clean, professional attire (not hi-vis unless the context demands it). |
| **Setting** | West African context where visible (tropical vegetation, warm light, Accra-style commercial architecture). International-standard interiors (marble, polished concrete, glass, brass). |
| **Format** | Generate at specified resolution. Convert to `.webp` for production via `convertImages.js`. |
| **Photography style** | Editorial — as if shot for Monocle, Wallpaper*, or Kinfolk magazine. Corporate stock. HDR. Not overly saturated. |
| **Mood** | Quiet competence. Understated premium quality. The feeling of a building that is meticulously maintained. |

---

## ━━━ PART A: HERO BACKGROUNDS ━━━

Hero images are full-bleed backgrounds covering the entire viewport. Text is overlaid with a CSS gradient (`rgba(0,0,0,0.4)` → `rgba(0,0,0,0.6)`). The image must work behind white text.

### Resolution: 2560 × 1440px (16:9)
### Overlay: CSS dark gradient applied in code — image itself should be naturally exposed (not pre-darkened)

---

### H-01 · Homepage Hero ✅ DONE
**File**: `public/images/heros/hero-home.webp`
**Status**: Generated and in production.

**Prompt used** (reference for consistency):
> Cinematic wide-angle photograph of a modern commercial building in Accra, Ghana at golden hour. The building features clean lines, glass curtain wall, and warm stone cladding. Mature tropical landscaping in the foreground — frangipani, palms. A maintenance technician in a clean navy polo walks purposefully along an exterior walkway. Warm amber light from the setting sun catches the glass façade. Shallow depth of field on the building with soft bokeh in the foreground foliage. Editorial photography style, Hasselblad medium format look. No text, no logos, no people facing camera.

---

### H-02 · IFM Page Hero
**File**: `public/images/heros/hero-ifm.webp`
**Page**: `/services/ifm`
**Headline over image**: "One partner for your entire facility."
**Tagline**: "One Point of Contact. One Standard. One Invoice."

**Prompt**:
> Cinematic overhead three-quarter angle photograph of a modern commercial building atrium in Accra, Ghana. Multi-storey lobby with polished travertine floors reflecting warm ambient light. Glass balustrades on upper levels. A single facilities manager in a fitted navy blazer walks across the lobby floor holding a tablet, reviewing building systems. Lush indoor tropical planting — a mature fiddle-leaf fig in a concrete planter — softly out of focus in the left foreground. Warm directional light streams through floor-to-ceiling glazing. Clean, quiet, no clutter — a building that is obviously well-managed. Editorial photography, medium format film grain, f/2.8 depth of field. No text, no logos. Composition leaves negative space on the lower-left third for text overlay.

---

### H-03 · Technical / Engineering Page Hero
**File**: `public/images/heros/hero-engineering.webp` ✅ EXISTS (review quality)
**Page**: `/services/engineering`
**Headline over image**: "The silent, reliable heartbeat of your property."
**Tagline**: "Engineering & Systems Reliability"

**Prompt**:
> Cinematic photograph of a building engineering plant room — clean, well-lit, and immaculately maintained. Stainless steel pipes, emerald-green painted pump housings, and copper fittings gleaming under warm overhead task lighting. A senior technician's gloved hands adjusting a valve on a chiller manifold — hands only, no face — with a focus on the precision and care of the action. Shallow depth of field (f/2.0). Background shows orderly rows of labelled pipe runs disappearing into soft bokeh. Floor is spotless grey epoxy. The environment communicates UK-standard engineering discipline — no mess, no improvisation, every element labelled and maintained. Warm neutral tones with touches of emerald green on equipment. Shot with a 50mm lens at eye level. No text, no logos. Negative space on the left side for text overlay.

---

### H-04 · Workplace Support Page Hero
**File**: `public/images/heros/hero-workplace.webp`
**Page**: `/services/workplace`
**Headline over image**: "The unseen logistics of a productive day."
**Tagline**: "Operations & Productivity"

**Prompt**:
> Cinematic photograph of a premium corporate reception area in a modern Accra office building. Polished concrete desk with a brass Raymond Gray-style nameplate detail (no readable text). A concierge professional — a young Black woman in a tailored charcoal blazer and white blouse — stands behind the desk, smiling naturally at an arriving visitor (seen from behind, out of focus). Behind her, a living green wall of tropical ferns and moss. Warm brass pendant lights cast pools of amber. Floor is honed limestone. A fresh arrangement of tropical flowers — birds of paradise — sits in a brass vase on the desk. The space feels international-grade but unmistakably West African in its warmth. Soft, directional afternoon light through tall windows on the right. f/2.8 depth of field, 35mm lens. No text, no logos. Generous negative space on the lower-left.

---

### H-05 · Hospitality & Housekeeping Page Hero
**File**: `public/images/heros/hero-hospitality.webp`
**Page**: `/services/hospitality`
**Headline over image**: "The first thing your guests feel. The reason they return."
**Tagline**: "Environment & Wellbeing"

**Prompt**:
> Cinematic photograph of a luxury hotel corridor in Ghana — long, perfectly maintained hallway with warm oak panelling on the lower walls and soft cream plaster above. Recessed brass sconce lighting casts warm pools of light at regular intervals down the corridor. The floor is dark polished stone with a subtle grey runner. At the far end, soft golden light glows from an open doorway. In the mid-ground, a housekeeper in a crisp white uniform pushes a brass-accented service trolley — seen from behind at a distance, creating a sense of quiet purpose. Every surface is immaculate. Fresh white orchids in a wall niche. The atmosphere is hushed, orderly, five-star. Shallow depth of field with the corridor vanishing into soft focus. Warm tones — amber, cream, dark walnut. f/2.8, 35mm lens. No text, no logos. Negative space on the left side.

---

### H-06 · EV & Automotive Page Hero
**File**: `public/images/heros/hero-ev.webp`
**Page**: `/services/vehicle-repairs`
**Headline over image**: "Mobility, engineered for the next decade."
**Tagline**: "Mobility & Fleet Reliability"

**Prompt**:
> Cinematic photograph of a modern EV charging depot at dusk in a West African urban setting. Three sleek white electric SUVs parked in marked bays, cables connected to brushed-steel charging pillars with small green LED indicator lights glowing. The depot is clean concrete with painted lane markings. Background shows the silhouette of a modern commercial building against a deep orange-to-indigo sunset sky with tropical palm trees. A single technician in a navy polo and cargo trousers walks between the bays, checking a tablet. Warm tungsten overhead bay lighting contrasts with the cool dusk sky. Reflections on the wet concrete floor from a recent rain. The scene communicates the transition — modern infrastructure meeting emerging African markets. f/4.0, 24mm wide lens. No text, no logos. Negative space on the lower third.

---

### H-07 · Specialist & Bespoke Page Hero
**File**: `public/images/heros/hero-specialist.webp`
**Page**: `/services/construction`
**Headline over image**: "For the briefs that don't fit a category."
**Tagline**: "By Invitation, By Design"

**Prompt**:
> Cinematic photograph of the entrance to a private luxury residence in Ghana — a contemporary West African villa with clean rendered walls, dark timber accents, and a pivoting oversize front door slightly ajar. A brass house number is just visible but not readable. Mature bougainvillea in deep magenta cascades over a perimeter wall. The driveway is honed natural stone. Through the open door, a glimpse of a double-height interior with a statement pendant light. Evening light — the sky is deep blue with the last amber glow on the horizon, and warm interior light spills out through the doorway. A single pair of architectural drawing tubes lean against the wall beside the door, suggesting an active project. The scene communicates exclusivity, taste, and a private commission in progress. f/2.8, 50mm lens. No text, no logos. Negative space on the left third.

---

### H-08 · About Page Hero
**File**: `public/images/heros/hero-about.webp`
**Page**: `/about`
**Headline over image**: "British engineering. African ambition. Built carefully."
**Tagline**: "UK · Ghana"

**Prompt**:
> Cinematic photograph of the Raymond Gray team — five to seven professionals standing in a loose, natural group outside a modern commercial building in Accra. Mixed group of Black African men and women in smart-casual business attire: blazers, polo shirts, pressed trousers. The managing director stands slightly forward, arms crossed, with a calm, confident expression. Behind them, a glass-fronted building with the warm afternoon sun reflecting off the façade. Tropical landscaping — a row of royal palms — frames the scene on the right. The composition is relaxed and editorial, not a posed corporate lineup. Everyone is looking roughly toward camera but naturally, as if caught mid-conversation. Warm golden hour light creates long shadows and rim-lights the group. The feeling is "a small, serious team that builds things properly." f/4.0, 35mm lens. No text, no logos. Negative space on the left and bottom.

---

### H-09 · Services Index Page Hero
**File**: `public/images/heros/hero-services.webp`
**Page**: `/services`
**Status**: Uses `hero-services.webp` — exists but may need replacement.

**Prompt**:
> Cinematic wide establishing shot of a modern commercial campus in Accra, Ghana at mid-morning. Two connected buildings — one glass curtain-wall office tower, one lower-rise facility with concrete brise-soleil and landscaped terraces. A maintenance team of three walks along a covered walkway between buildings, carrying toolboxes. Perfectly maintained tropical grounds — manicured lawns, mature shade trees, and a stone-edged water feature. The sky is bright but not harsh, with large white cumulus clouds. The image communicates "a portfolio of properties under one management standard." f/5.6, 24mm wide-angle. No text, no logos. Negative space across the bottom half.

---

### H-10 · Contact Page Hero
**File**: `public/images/heros/hero-contact.webp`
**Page**: `/contact`

**Prompt**:
> Cinematic close-up photograph of a professional's hands at a polished walnut desk. The hands are placing a business card precisely on the desk surface — the card is face-down or blank (no readable text). A brass desk lamp with a warm bulb glows in the soft background bokeh. A leather-bound notebook and a high-end pen sit beside the card. The desk surface shows subtle grain. The background is softly blurred, showing the edge of a floor-to-ceiling window with warm light. The mood is quiet, considered — the moment before a professional conversation begins. f/1.8, 85mm portrait lens. No text, no logos. Warm amber tones. Generous negative space on the left.

---

### H-11 · FAQs Page Hero
**File**: `public/images/heros/hero-faqs.webp`
**Page**: `/faqs`

**Prompt**:
> Cinematic photograph of an open blueprint or technical document on a drafting table, shot from above at a slight angle. The document is partially visible — showing clean line drawings of building systems (HVAC ductwork, electrical layouts). A brass compass and an architect's scale rule sit on the document. Beside it, a ceramic mug of coffee emits gentle steam. Warm morning light falls diagonally across the table from a window on the right. The background is a softly blurred engineering office — monitors, shelving with binders. The scene communicates "questions answered with expertise and precision." f/2.8, 50mm lens. No text, no logos. Negative space on the left third. Warm tones — stone, cream, brass, charcoal.

---

## ━━━ PART B: HOMEPAGE SECTION IMAGES ━━━

### Resolution: 1920 × 1440px (4:3 aspect ratio)
### Usage: Three Pillars section — pillar cards

---

### S-01 · Pillar 1 — Technical Services ✅ DONE
**File**: `public/images/heros/hero-engineering.webp`
**Section**: Homepage → Three Pillars → Card 1
**Status**: Generated and in production.

---

### S-02 · Pillar 2 — Workplace Support ✅ DONE
**File**: `public/images/services/helpdesk.webp`
**Section**: Homepage → Three Pillars → Card 2
**Status**: Generated and in production.

---

### S-03 · Pillar 3 — Hospitality & Housekeeping ✅ DONE
**File**: `public/images/services/canteen.webp`
**Section**: Homepage → Three Pillars → Card 3
**Status**: Generated and in production.

---

## ━━━ PART C: SERVICE PAGE SECTION IMAGES ━━━

### Resolution: 1920 × 1080px (16:9 aspect ratio)
### Usage: Inline editorial images within discipline/service blocks
### Overlay: None — these sit alongside text, not behind it

---

### C-01 · Technical — HVAC & Mechanical Discipline
**File**: `public/images/services/chiller-plant.webp`
**Page**: `/services/engineering` → Discipline 01 (HVAC & Mechanical)
**Handoff tag**: `chiller plant · technician hand`

**Prompt**:
> Close-up editorial photograph of a technician's hands working on an industrial chiller plant. The technician wears clean navy nitrile gloves and is adjusting a brass pressure gauge on a manifold of emerald-green painted refrigerant lines. Copper pipes glint with condensation droplets in the warm overhead task light. The background shows stainless-steel pump housings and neatly routed insulated pipe runs in soft bokeh. A small digital multimeter sits on a bracket nearby. The equipment is immaculately maintained — labelled, clean, no corrosion. The focus is tight on the hands and the gauge, communicating precision and expertise. f/2.0, 85mm macro lens. Warm tones with emerald green and copper metallic accents. No text, no logos. 16:9 landscape orientation.

---

### C-02 · Technical — Building Automation & Controls Discipline
**File**: `public/images/services/bms-dashboard.webp`
**Page**: `/services/engineering` → Discipline 04 (Building Automation & Controls)
**Handoff tag**: `BMS dashboard · screens`

**Prompt**:
> Editorial photograph of a Building Management System (BMS) control room. Two large curved monitors display a building schematic dashboard — floor plans with colour-coded HVAC zones, temperature readings, and energy consumption graphs (UI elements should be abstract and non-readable). The desk is clean, with a wireless keyboard and a single notepad with a pen. A BMS engineer — a Black man in his thirties wearing a fitted navy polo and wireless earpiece — sits at the station, one hand on the mouse, studying the screens with focused attention. Behind him, a glass wall reveals a corridor with polished concrete floors. Soft overhead lighting and the cool glow of the monitors create cinematic contrast. The scene communicates digital intelligence and real-time building oversight. f/2.8, 35mm lens. Cool blue monitor light contrasted with warm ambient. No readable text, no logos. 16:9 landscape.

---

### C-03 · Workplace — Workplace Experience Service
**File**: `public/images/services/breakout-area.webp`
**Page**: `/services/workplace` → Service 04 (Workplace Experience)
**Handoff tag**: `plants · breakout · daylight`

**Prompt**:
> Editorial photograph of a bright, modern office breakout area in a premium Accra workplace. A long timber-topped communal table with brass hairpin legs sits in the centre. Lush indoor plants — monstera, pothos trailing from a high shelf, a tall kentia palm — frame the space. Large floor-to-ceiling windows flood the area with soft, diffused natural daylight. Two professionals — a man and a woman in smart business casual — sit at one end of the table, laptops open, sharing a quiet conversation over coffee. A small indoor herb garden sits on the windowsill. The floor is light polished concrete. The design is Scandinavian-clean but with tropical warmth — natural materials, plants, air. The atmosphere is calm, productive, and human. f/2.8, 28mm lens. Warm daylight tones — green, timber, white, brass. No text, no logos. 16:9 landscape.

---

### C-04 · Hospitality — Cleaning & Housekeeping Programme
**File**: `public/images/services/housekeeper-linen.webp`
**Page**: `/services/hospitality` → Programme 01 (Cleaning & Housekeeping)
**Handoff tag**: `housekeeper · folded linen`

**Prompt**:
> Intimate editorial close-up of a housekeeper's hands placing a perfectly folded stack of crisp white linen on a hotel bed. The linen is impeccably pressed with precise hospital corners. The housekeeper wears a clean white uniform with a subtle embroidered collar detail. The bed is a king-size with a tailored charcoal grey throw folded at the foot. Behind, a bedside table holds a brass reading lamp with a warm bulb and a small fresh flower arrangement — a single white rose in a glass vase. Soft, warm afternoon light enters from a window on the left, creating gentle shadows across the linen folds. The scene communicates luxury-grade housekeeping — quiet precision, attention to detail. f/2.0, 50mm lens. Tones: white, cream, charcoal, warm brass. No text, no logos. 16:9 landscape.

---

### C-05 · Hospitality — Hospitality Operations Programme
**File**: `public/images/services/turndown-service.webp`
**Page**: `/services/hospitality` → Programme 04 (Hospitality Operations)
**Handoff tag**: `turn-down service · brass key`

**Prompt**:
> Editorial still-life photograph of a luxury hotel turn-down service detail. A polished brass room key with a leather fob rests on a marble bedside table beside a small crystal glass of water and a hand-written note card (face down, no readable text). Behind, the corner of a freshly turned-down bed is visible — white sheets folded back at a precise 45-degree angle over a dark charcoal duvet. A brass bedside lamp casts a warm cone of light. On the pillow, a small artisan chocolate in gold foil. The composition is tight — a 16:9 crop focused on the key, the glass, and the turned-down bed edge. Every element communicates considered, luxury-grade hospitality. f/1.8, 85mm lens. Warm amber and brass tones against white and charcoal. No text, no logos. 16:9 landscape.

---

### C-06 · EV — Charging Infrastructure Pillar
**File**: `public/images/services/ev-charging-bay.webp`
**Page**: `/services/vehicle-repairs` → Pillar 01 (EV Charging Infrastructure)
**Handoff tag**: `charging bay · cable detail`

**Prompt**:
> Editorial close-up photograph of an EV charging cable being connected to a white electric vehicle. A technician's hand in a clean navy glove plugs the Type 2 connector into the car's charge port — the connection point glows with a small green LED ring indicating charging has begun. The cable is a heavy-gauge coiled cable running back to a brushed-steel charging pillar with a minimal digital display (abstract, not readable). The ground is clean grey concrete with painted bay markings. In the background, two more charging pillars stand in a covered depot, softly out of focus. Early morning light — cool and clean — enters from the open side of the depot. A subtle emerald green accent stripe runs along the base of the charging pillar. The scene communicates modern infrastructure, clean energy, and professional installation. f/2.8, 50mm lens. Cool morning light with warm accents from LEDs. No text, no logos. 16:9 landscape.

---

## ━━━ PART D: SUPPLEMENTARY PAGE IMAGES ━━━

These images are used on pages that don't have handoff designs but would benefit from dedicated hero imagery.

---

### D-01 · Discovery / Pre-Mobilisation Page
**File**: `public/images/heros/hero-discovery.webp`
**Page**: `/discovery`
**Resolution**: 2560 × 1440px

**Prompt**:
> Cinematic photograph of a site assessment in progress at a commercial property in Accra. A senior engineer — a Black man in his forties wearing a fitted navy polo and pressed khakis — stands in a plant room, holding a clipboard with an assessment checklist (not readable), looking up at an array of pipe runs and control panels. His posture communicates careful evaluation — studying, not hurrying. A digital laser measurer sits in his chest pocket. The plant room is well-maintained but shows a few areas of wear — paint starting to chip on an older pump housing, a slightly dusty filter cover — suggesting this is a real assessment, not a staged photo. Warm overhead task lighting. The mood is professional, thorough, honest. f/2.8, 35mm lens. No text, no logos. Negative space on the lower-left.

---

### D-02 · Sign In Page
**File**: `public/images/heros/hero-signin.webp`
**Page**: `/signin`
**Resolution**: 2560 × 1440px

**Prompt**:
> Cinematic abstract photograph of a modern building façade at night, shot from below looking upward. Glass curtain wall reflecting city lights in abstract patterns of warm amber, cool blue-white, and deep indigo. Clean geometric grid of the curtain wall framework creates a pattern of illuminated and dark rectangles. One floor — mid-frame — shows a softly lit office interior through the glass, suggesting activity. The rest of the building fades into darkness. The sky above is dark charcoal with no stars. The mood is secure, professional, after-hours — a building that is always monitored. f/4.0, 24mm wide-angle looking up. Cool and warm tones contrasting. No text, no logos. Negative space in the upper half.

---

## ━━━ PART E: EXISTING IMAGES — QUALITY REVIEW ━━━

These images already exist in production. Review for quality and consistency with the above style guide.

| File | Current Size | Quality Notes |
|------|-------------|---------------|
| `heros/hero-home.webp` | 111 KB | ✅ Good — matches style guide |
| `heros/hero-engineering.webp` | 93 KB | 🟡 Review — may be too small/compressed. Re-generate if soft. |
| `heros/hero-building.webp` | 89 KB | ❓ Unclear usage — verify if still referenced. |
| `heros/hero-homepage.webp` | 82 KB | ❓ Duplicate of hero-home? May be orphaned. |
| `services/helpdesk.webp` | 147 KB | ✅ Good |
| `services/canteen.webp` | 86 KB | ✅ Good |

---

## ━━━ PART F: FILE NAMING CONVENTION ━━━

| Category | Directory | Naming Pattern | Example |
|----------|-----------|---------------|---------|
| Hero backgrounds | `public/images/heros/` | `hero-{page-slug}.webp` | `hero-ifm.webp` |
| Service section images | `public/images/services/` | `{descriptive-slug}.webp` | `chiller-plant.webp` |
| Pillar card images | `public/images/services/` | `{descriptive-slug}.webp` | `helpdesk.webp` |

---

## ━━━ PART G: GENERATION WORKFLOW ━━━

1. **Generate** the image using the prompt above at the specified resolution.
2. **Save** the raw image (PNG or JPG) to the correct `public/images/` subdirectory.
3. **Run** `node convertImages.js` to convert all new images to `.webp` and update codebase references.
4. **Verify** the image renders correctly in the browser at `localhost:3000`.
5. **Delete** the original non-webp file after conversion is confirmed.

---

## ━━━ PART H: TEXT-ONLY SECTIONS — ACCENT IMAGES ━━━

These sections currently render as text on a plain white or light background with **no imagery at all**. Adding a single editorial accent image to each will eliminate the "blank white space" feel and make the site feel premium throughout.

### Resolution: 1920 × 1080px (16:9) unless noted
### Usage: Inline accent — placed adjacent to text in a grid or as a visual break
### Overlay: None

> **Implementation note**: These images will require minor layout changes to add an `<Image>` element into the existing section markup. Each prompt below includes a suggested placement.

---

#### ─── HOMEPAGE (`/`) ───

---

### H-S01 · Homepage — Foundations Section
**File**: `public/images/sections/foundations.webp`
**Section**: "Foundations" — large italic text block about the company's founding principle
**Current state**: Text-only on white. Large blank area.
**Placement**: Full-width 16:9 image below the text block, or split into a 2-column layout with image on the right.

**Prompt**:
> Editorial photograph of a senior engineer conducting a building inspection in Ghana. A Black man in his fifties wearing a fitted navy polo and pressed khaki trousers stands on a rooftop, surveying a commercial skyline in Accra at golden hour. He holds a leather-bound inspection folio loosely at his side. His posture is calm and authoritative — a professional who has seen hundreds of buildings. Behind him, the city extends to the horizon with a mix of modern glass towers and low-rise commercial buildings. Warm golden light rims his profile. A light breeze moves the collar of his polo. The mood is "UK-trained discipline applied to every site in Ghana." f/2.8, 50mm lens. Warm golden hour tones. No text, no logos. 16:9 landscape.

---

### H-S02 · Homepage — Service Strip
**File**: N/A — **Intentionally text-only by design**
**Section**: "Pillars" — three-column text navigation strip
**Current state**: Text-only with hover states. This is correct per handoff — no image needed.

---

### H-S03 · Homepage — Quote Slab ("The Difference")
**File**: N/A — **Intentionally text-only by design**
**Section**: Dark blockquote slab — "UK-standard discipline in Ghana."
**Current state**: White text on dark background. This is correct per handoff — the dark slab is the visual element itself.

---

### H-S04 · Homepage — Four Commitments
**File**: `public/images/sections/commitments.webp`
**Section**: "Commitments" — four numbered cards with roman numeral glyphs
**Current state**: Text cards on white. No imagery anywhere in the grid.
**Placement**: A narrow accent image strip above the grid or a background texture/pattern.

**Prompt**:
> Minimal editorial photograph of architectural detail — a close-up of a building corner where polished concrete meets brass cladding at a precise 90-degree angle. The joint is flawless, communicating craftsmanship and attention to detail. Warm afternoon light rakes across the textured concrete surface, revealing fine aggregate. The brass strip has a soft patina — aged but maintained. Shallow depth of field blurs the background into abstract warm tones. The image is about precision, standards, and care — a visual metaphor for "commitments." f/2.0, 85mm macro. Warm stone and brass tones. No text, no logos. 16:9 landscape.

---

### H-S05 · Homepage — Mission & Vision
**File**: `public/images/sections/mission-vision.webp`
**Section**: "Mission & Vision" — two-column layout with heading/text left and values list right
**Current state**: Text-only on white. Large section with no visual anchor.
**Placement**: A horizontal image between the heading and the two-column content, or as a background accent behind the values column.

**Prompt**:
> Aerial editorial photograph of a modern commercial campus in Accra, Ghana, shot from a drone at approximately 45 degrees. The campus shows two buildings connected by a landscaped courtyard with mature tropical trees, geometric pathways, and a circular water feature. The grounds are immaculately maintained — mown lawns with precise edges, pruned hedges, clean stone paths. A few small figures walk between buildings, creating scale. The scene communicates "facility management done properly across an entire estate." Soft morning light with long shadows. Warm green, stone, and terracotta tones. f/5.6, 24mm equivalent drone lens. No text, no logos. 16:9 landscape.

---

### H-S06 · Homepage — Updates / Activity Ticker
**File**: N/A — **Intentionally text-only by design**
**Section**: "Updates" — list of recent activity rows with dates and titles
**Current state**: Text rows on white. This is correct — designed to look like a CMS-driven data feed. Adding imagery would break the "live from our portal" aesthetic.

---

### H-S07 · Homepage — CTA Band ("Connect")
**File**: `public/images/sections/cta-building.webp`
**Section**: "Connect" — final call-to-action section with `bg-rg-bg-2`
**Current state**: Text and buttons on light grey. Large blank area above and below heading.
**Placement**: Subtle background image with a CSS overlay, or a flanking image.

**Prompt**:
> Soft, abstract editorial photograph of a modern building entrance canopy at dusk. Clean concrete columns frame a glass revolving door with warm amber interior light spilling outward. The floor is polished stone reflecting the warm glow. The image is slightly out of focus — intentionally dreamy and atmospheric, not sharp — to serve as a background texture behind CTA text. Very shallow depth of field, almost impressionistic. Warm amber and cool twilight blue tones. f/1.4, 50mm lens. No text, no logos, no people. 16:9 landscape.

---

#### ─── IFM PAGE (`/services/ifm`) ───

---

### H-S08 · IFM — Advantage Grid
**File**: `public/images/sections/ifm-advantage.webp`
**Section**: "IFM Advantage" — four numbered advantage cards
**Current state**: Text cards on white, no imagery.
**Placement**: Full-width accent image above or below the grid.

**Prompt**:
> Editorial wide photograph of a commercial building helpdesk operations centre. An open-plan control room with two operators seated at desks with dual monitors showing ticketing dashboards (abstract, non-readable). Headsets on. One operator — a Black woman in a navy polo — is speaking on her headset while typing. The room is clean, modern — glass partitions, whiteboard with a building floorplan pinned to it. Warm overhead lighting. The mood is "one helpdesk, one point of contact." f/2.8, 35mm lens. Warm ambient tones. No text, no logos. 16:9 landscape.

---

### H-S09 · IFM — Three Pillars
**File**: `public/images/sections/ifm-pillars.webp`
**Section**: "Three Pillars" — three pillar blocks listing scope items
**Current state**: Text-only scope lists. No visual break.
**Placement**: A single accent image between the section heading and the pillar blocks.

**Prompt**:
> Editorial photograph of three neatly arranged hardback binders on a polished walnut conference table, shot from slightly above. Each binder has a different coloured spine — emerald green, charcoal, and warm stone — representing the three service pillars. A brass pen rests diagonally across the nearest binder. In the background, a glass of water and the edge of a conference room window are softly out of focus. The composition is minimal and considered — the binders represent structure, governance, and organisation. f/2.8, 50mm lens. Warm tones — walnut, brass, emerald, charcoal. No text, no logos. 16:9 landscape.

---

#### ─── TECHNICAL / ENGINEERING PAGE (`/services/engineering`) ───

---

### H-S10 · Technical — Approach Section
**File**: `public/images/sections/tech-approach.webp`
**Section**: "Disciplines" — four "from → to" transformation statements
**Current state**: Text-only transformation arrows. No visual element.
**Placement**: Accent image beside or above the transformation grid.

**Prompt**:
> Editorial photograph of an engineer's workbench showing a transition from old to new. On the left, a weathered mechanical pressure gauge with a brass bezel and analogue needle. On the right, a modern digital sensor with a small LED screen showing an abstract readout. Between them, a technician's hand reaches toward the digital sensor, symbolising the transition from reactive to predictive maintenance. The bench surface is clean grey steel. Warm task lighting from above. f/2.0, 85mm lens. Warm metallic tones — brass, steel, copper. No text, no logos. 16:9 landscape.

---

### H-S11 · Technical — Capital Projects
**File**: `public/images/sections/capital-projects.webp`
**Section**: "Capital Projects" — five numbered delivery steps
**Current state**: Text-only numbered list.
**Placement**: Accent image above the numbered list.

**Prompt**:
> Editorial photograph of an architectural scale model of a commercial building on a clean white desk, photographed from a three-quarter angle. The model is made of white card and clear acrylic, showing floor levels and MEP service routes in thin coloured threads (green, copper, blue). An architect's hand with a brass compass points to a detail on the model. Warm directional desk lamp light creates dramatic shadows. Blueprint paper is visible underneath the model. f/2.8, 50mm lens. White, brass, warm light. No text, no logos. 16:9 landscape.

---

#### ─── WORKPLACE PAGE (`/services/workplace`) ───

---

### H-S12 · Workplace — Experience Section
**File**: `public/images/sections/workplace-experience.webp`
**Section**: "Experience" — dark slab about why workplace support matters
**Current state**: Text on dark background with stat metrics, no imagery.
**Placement**: Already a dark slab — consider a subtle background texture image.

**Prompt**:
> Abstract, atmospheric photograph of a modern office corridor at night with motion blur. A lone figure walks through a long, glass-walled corridor — rendered as a ghostly blur from a long exposure. Fixed elements are sharp: brass handrails, polished stone floor, recessed ceiling lights creating warm pools. The motion blur communicates "the unseen flow of a productive workplace." Very cinematic, moody. f/8.0, 35mm lens, 1-second exposure. Warm amber and cool blue tones. No text, no logos. 16:9 landscape.

---

#### ─── HOSPITALITY PAGE (`/services/hospitality`) ───

---

### H-S13 · Hospitality — Sectors Section
**File**: `public/images/sections/hospitality-sectors.webp`
**Section**: "Sectors" — six numbered sector types (corporate, hotels, hospitals, etc.)
**Current state**: Text-only numbered list.
**Placement**: Accent image above the sector list.

**Prompt**:
> Editorial aerial photograph of a luxury hotel swimming pool in Ghana, shot from directly above. The pool is a clean rectangle of turquoise water with a single swimmer doing a lap, creating a trailing wake pattern. Surrounding the pool: white sun loungers with charcoal cushions arranged in precise rows, a bar area with a brass railing, and lush tropical landscaping — palms, frangipani, bougainvillea. The ground surface is cream natural stone. Everything is immaculate and orderly. The composition communicates "hospitality at scale, from corporate floors to five-star suites." f/5.6, 24mm drone lens. Turquoise, cream, green, warm stone. No text, no logos. 16:9 landscape.

---

#### ─── SPECIALIST & BESPOKE PAGE (`/services/construction`) ───

---

### H-S14 · Specialist — Build My Home Section
**File**: `public/images/sections/bmhfm.webp`
**Section**: "Build My Home" — dark section with Cormorant Garamond typography
**Current state**: Text on dark background, no imagery.
**Placement**: A subtle background image or accent image within the grid.

**Prompt**:
> Cinematic dusk photograph of a contemporary luxury villa under construction in Ghana — nearly complete. The structure has clean rendered walls, dark timber window frames, and a flat roof with concealed drainage. Through one large window opening (no glass yet), warm construction lighting glows from inside, illuminating exposed ceiling timbers. A few finishing materials are neatly stacked beside the entrance — wrapped marble slabs, boxed brass fixtures. The garden is rough-graded but a landscape architect's stake-and-string layout is visible, hinting at what's to come. The sky is deep indigo with an amber horizon line. The mood is "a home being born — carefully, by invitation." f/2.8, 35mm lens. Warm construction light against cool dusk sky. No text, no logos. 16:9 landscape.

---

### H-S15 · Specialist — Bespoke Engagements
**File**: `public/images/sections/bespoke.webp`
**Section**: "Bespoke Engagements" — three engagement type blocks
**Current state**: Text-only discipline blocks.
**Placement**: Single accent image above the engagement blocks.

**Prompt**:
> Editorial photograph of the interior of a heritage diplomatic residence — a restored colonial-era room with high ceilings, original timber shutters, and freshly plastered walls painted in warm off-white. A crystal chandelier hangs from a restored ceiling medallion. The polished dark timber floor reflects the chandelier light. In one corner, a conservator's toolkit sits neatly on a drop cloth — soft brushes, small jars of pigment, a magnifying glass — suggesting careful restoration in progress. The room is empty of furniture, emphasising the architecture. Warm afternoon light streams through the shuttered windows in dramatic parallel bars. f/2.8, 24mm lens. Warm cream, timber, and amber tones. No text, no logos. 16:9 landscape.

---

#### ─── ABOUT PAGE (`/about`) ───

---

### H-S16 · About — Origins
**File**: `public/images/sections/about-origins.webp`
**Section**: "Origins" — two paragraphs about UK/Ghana dual identity
**Current state**: Text-only on white.
**Placement**: Accent image between heading and text, or beside text in a split layout.

**Prompt**:
> Editorial split-composition photograph — a diptych in one frame. Left half: a detail of a British engineering standard plaque on a piece of industrial equipment — brass, embossed, slightly worn. Right half: the hand of a Ghanaian technician in clean workwear adjusting the same type of equipment, but new and freshly installed. The two halves are separated by a thin brass-coloured line. The image communicates "two cultures, one standard" without any text. f/2.8, 50mm lens. Warm brass and industrial tones. No text, no logos. 16:9 landscape.

---

### H-S17 · About — How We Engage
**File**: `public/images/sections/about-engage.webp`
**Section**: "How We Engage" — five numbered engagement steps
**Current state**: Text-only numbered list.
**Placement**: Accent image above the numbered list.

**Prompt**:
> Editorial photograph of a professional handshake between two people at a property entrance. A senior Black man in a fitted blazer shakes hands with a client (seen from behind). They stand at the entrance of a modern commercial building — glass doors, polished stone threshold, a brass building number plate on the wall. The handshake is firm and professional, caught naturally, not staged. Warm afternoon light falls on the scene. The building interior is visible through the glass, showing a clean, well-maintained lobby. f/2.8, 50mm lens. Warm professional tones. No text, no logos. 16:9 landscape.

---

## ━━━ PART H SUMMARY: WHITE-SPACE AUDIT ━━━

### Complete section-by-section status across all pages:

| Page | Section | Current Status | Image Needed? | Image ID |
|------|---------|---------------|---------------|----------|
| **Homepage** | Overview (Hero) | ✅ Has image | No | H-01 |
| | Pillars (Service Strip) | Text-only | No — by design | — |
| | Foundations | ⬜ **BLANK** | **Yes** | H-S01 |
| | Approach (Three Pillars) | ✅ Has images | No | S-01/02/03 |
| | The Difference (Quote) | Dark slab | No — by design | — |
| | Commitments | ⬜ **BLANK** | **Yes** | H-S04 |
| | Mission & Vision | ⬜ **BLANK** | **Yes** | H-S05 |
| | Updates | Text rows | No — by design | — |
| | Connect (CTA) | ⬜ Light grey | **Optional** | H-S07 |
| **IFM** | Hero | ✅ Has image | No | — |
| | IFM Advantage | ⬜ **BLANK** | **Yes** | H-S08 |
| | Three Pillars | ⬜ **BLANK** | **Yes** | H-S09 |
| | Engagement | Dark slab | No — by design | — |
| | Assessment | Dark slab | No — by design | — |
| **Technical** | Hero | ✅ Has image | No | — |
| | Disciplines (Approach) | ⬜ **BLANK** | **Yes** | H-S10 |
| | Core Disciplines | ✅ Has images | Needs 2 more | C-01, C-02 |
| | Resilience (Asset Intel) | Dark slab | No — by design | — |
| | Capital Projects | ⬜ **BLANK** | **Yes** | H-S11 |
| | Compliance (Delivery) | ⬜ **BLANK** | No — short CTA | — |
| **Workplace** | Hero | ✅ Has image | No | — |
| | Disciplines | ✅ Has image | Needs 1 more | C-03 |
| | Experience (Why It Matters) | Dark slab | **Optional** | H-S12 |
| | Programmes | ⬜ **BLANK** | No — short CTA | — |
| **Hospitality** | Hero | ✅ Has image | No | — |
| | Programmes | ✅ Has images | Needs 2 more | C-04, C-05 |
| | The RG Standard | Dark slab | No — by design | — |
| | Sectors | ⬜ **BLANK** | **Yes** | H-S13 |
| **EV** | Hero | ✅ Has image | No | — |
| | Capability | ✅ Has image | Needs 1 more | C-06 |
| | The Transition | Dark slab | No — by design | — |
| | Strategic Note | ⬜ **BLANK** | No — short CTA | — |
| **Specialist** | Hero | ✅ Has image | No | — |
| | Build My Home | Dark section | **Optional** | H-S14 |
| | Bespoke Engagements | ⬜ **BLANK** | **Yes** | H-S15 |
| | By Conversation | ⬜ **BLANK** | No — short CTA | — |
| **About** | Hero | ✅ Has image | No | — |
| | Origins | ⬜ **BLANK** | **Yes** | H-S16 |
| | Principles | Dark slab | No — by design | — |
| | How We Engage | ⬜ **BLANK** | **Yes** | H-S17 |
| | Contact | ⬜ **BLANK** | No — has address info | — |

---

## ━━━ GENERATION PRIORITY ━━━

### Priority 1 — Service images ✅ ALL DONE
| # | Image ID | File | Page | Status |
|---|----------|------|------|--------|
| 1 | C-01 | `chiller-plant.webp` | Technical — Discipline 01 | ✅ Generated & refreshed |
| 2 | C-02 | `bms-dashboard.webp` | Technical — Discipline 04 | ✅ Generated & refreshed |
| 3 | C-03 | `breakout-area.webp` | Workplace — Service 04 | ✅ Generated & refreshed |
| 4 | C-04 | `housekeeper-linen.webp` | Hospitality — Programme 01 | ✅ Generated & refreshed |
| 5 | C-05 | `turndown-service.webp` | Hospitality — Programme 04 | ✅ Generated & refreshed |
| 6 | C-06 | `ev-charging-bay.webp` | EV — Pillar 01 | ✅ Generated & refreshed |

### Priority 2 — Hero backgrounds ✅ ALL DONE
| # | Image ID | File | Page | Status |
|---|----------|------|------|--------|
| 7 | H-02 | `hero-ifm.webp` | IFM | ✅ Exists (136 KB) |
| 8 | H-04 | `hero-workplace.webp` | Workplace | ✅ Exists (87 KB) |
| 9 | H-05 | `hero-hospitality.webp` | Hospitality | ✅ Regenerated (75 KB) |
| 10 | H-06 | `hero-ev.webp` | EV & Automotive | ✅ Exists (151 KB) |
| 11 | H-07 | `hero-specialist.webp` | Specialist & Bespoke | ✅ Exists (128 KB) |
| 12 | H-08 | `hero-about.webp` | About | ✅ Exists (165 KB) |

### Priority 3 — Supplementary heroes ✅ ALL DONE
| # | Image ID | File | Page | Status |
|---|----------|------|------|--------|
| 13 | H-09 | `hero-services.webp` | Services Index | ✅ Exists (169 KB) |
| 14 | H-10 | `hero-contact.webp` | Contact | ✅ Regenerated (49 KB) |
| 15 | H-11 | `hero-faqs.webp` | FAQs | ✅ Exists (95 KB) |
| 16 | D-01 | `hero-discovery.webp` | Discovery | ✅ Exists (165 KB) |
| 17 | D-02 | `hero-signin.webp` | Sign In | ✅ Exists (104 KB) |

### Priority 4 — Section accent images ✅ ALL DONE
| # | Image ID | File | Section | Status |
|---|----------|------|---------| -------|
| 18 | H-S01 | `sections/foundations.webp` | Homepage — Foundations | ✅ Exists (99 KB) |
| 19 | H-S04 | `sections/commitments.webp` | Homepage — Commitments | ✅ Exists (180 KB) |
| 20 | H-S05 | `sections/mission-vision.webp` | Homepage — Mission & Vision | ✅ Exists (224 KB) |
| 21 | H-S07 | `sections/cta-building.webp` | Homepage — CTA Band | ✅ Regenerated (109 KB) |
| 22 | H-S08 | `sections/ifm-advantage.webp` | IFM — Advantage Grid | ✅ Exists (110 KB) |
| 23 | H-S09 | `sections/ifm-pillars.webp` | IFM — Three Pillars | ✅ Exists (69 KB) |
| 24 | H-S10 | `sections/tech-approach.webp` | Technical — Approach | ✅ Exists (102 KB) |
| 25 | H-S11 | `sections/capital-projects.webp` | Technical — Capital Projects | ✅ Exists (96 KB) |
| 26 | H-S12 | `sections/workplace-experience.webp` | Workplace — Experience | ✅ Regenerated (81 KB) |
| 27 | H-S13 | `sections/hospitality-sectors.webp` | Hospitality — Sectors | ✅ Exists (228 KB) |
| 28 | H-S14 | `sections/bmhfm.webp` | Specialist — Build My Home | ✅ Regenerated (98 KB) |
| 29 | H-S15 | `sections/bespoke.webp` | Specialist — Bespoke Engagements | ✅ Exists (104 KB) |
| 30 | H-S16 | `sections/about-origins.webp` | About — Origins | ✅ Exists (131 KB) |
| 31 | H-S17 | `sections/about-engage.webp` | About — How We Engage | ✅ Regenerated (108 KB) |

---

> **Total images**: 31 — **ALL COMPLETE** ✅
> 13 images regenerated at higher quality on 2026-05-08. All images exist on disk, are referenced in code, and have been converted to `.webp` via the pipeline.
