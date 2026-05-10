---
name: image-pipeline
description: Standard operating procedure for generating, placing, optimizing, and cleaning up project images.
---

# Image Optimization & Placement Pipeline

When working with images on this project (particularly generated assets), you must follow this standardized pipeline to ensure optimal performance, proper organization, and clean code references.

## 1. Asset Generation & Staging
- All generated images (e.g., from text-to-image AI tools) typically start as `.png` or `.jpg` formats.
- Save or download these generated images to the workspace temporarily.

## 2. Categorization & Placement
Never place raw images directly in the root of `public/images/` without categorizing them. Always place images into their appropriate subdirectories based on their context:
- `public/images/heros/` — Main hero background images.
- `public/images/services/` — Imagery specific to service pillars (e.g., Helpdesk, Canteen).
- `public/images/features/` — Images used in feature showcase sections.

If the folder does not exist, create it before moving the images.

## 3. Reference Updates
When placing the images, first add their raw references (e.g., `.png` or `.jpg`) to the respective codebase files (like `page.tsx` or component files).
Example:
```tsx
src="/images/heros/hero-home.png"
```
*(The conversion script will later automatically detect these and update them to `.webp`)*

## 4. Conversion & Code Replacement
The project uses a custom Node.js script to automatically convert unoptimized formats to `.webp` and update references across the codebase.

Run the conversion script located at the project root:
```bash
node convertImages.js
```

**What the script does:**
1. Scans the `public/` directory for any `.jpg`, `.jpeg`, or `.png` files.
2. Uses the `sharp` library to convert them to `.webp` format with 80% quality.
3. Automatically scans all source files (`app/`, `components/`, `lib/`) for the old image references and dynamically replaces them with the new `.webp` paths.

## 5. Cleanup
The `convertImages.js` script handles the deletion of the old `.png` or `.jpg` files automatically after verifying that the new `.webp` file exists.
- Always verify that the script has successfully executed with an exit code of `0`.
- Verify the codebase reflects the `.webp` extensions and that no broken images remain on the development server.

## Troubleshooting
- If the script skips a file, it may be because a `.webp` file with the exact same name already exists in that directory. Delete the old `.webp` file and rerun the script.
- If references are not updated, make sure the reference exactly matches the relative path starting with `/images/...`.
