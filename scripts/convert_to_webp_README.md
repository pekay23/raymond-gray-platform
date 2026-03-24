# Image Optimization Script

This script converts JPEG/JPG/PNG images to WebP format for web performance optimization while preserving logo files.

## Installation

1. Install Python 3.8+ from [python.org](https://www.python.org/downloads/)

2. Install Pillow (image processing library):
   ```bash
   pip install Pillow
   ```

## Usage

### Dry Run (Preview what will be converted)
```bash
python scripts/convert_to_webp.py --dry-run
```

### Convert Images
```bash
python scripts/convert_to_webp.py
```

### Custom Quality
```bash
python scripts/convert_to_webp.py --quality 75
```

### Custom Directory
```bash
python scripts/convert_to_webp.py --directory public
```

## Options

| Option | Description | Default |
|--------|-------------|---------|
| `--quality` | WebP quality (1-100) | 80 |
| `--dry-run` | Preview without making changes | False |
| `--directory` | Directory to process | public |

## Logos Preserved

The following files are NOT converted (they remain in their original format):

- `raymond-gray-logo.png`
- `raymond-gray-logo1.svg`
- `RaymondGray.svg`
- `android-chrome-192x192.png`
- `android-chrome-512x512.png`
- `apple-touch-icon.png`
- `favicon-16x16.png`
- `favicon-32x32.png`
- `favicon.ico`
- `globe.svg`
- `file.svg`
- `next.svg`
- `vercel.svg`
- `window.svg`
- `site.webmanifest`

## Output

- Converted images are saved as `.webp` files alongside original files
- Original files are NOT deleted (manual cleanup after verification)
- Summary shows original size, WebP size, and savings percentage

## Example Output

```
============================================================
Image Optimization Script
============================================================
Directory: public
Quality: 80
Dry run: False
============================================================

Found 85 images to process

Filename                                     Original        WebP       Saved
--------------------------------------------------------------------------------
✅ landscaping.jpg                     5.07 MB      0.87 MB      82.8%
✅ security.jpg                        6.02 MB      0.61 MB      89.9%
✅ itsupport.jpg                       3.00 MB      0.32 MB      89.3%
...

============================================================
SUMMARY
============================================================
Images converted: 85
Images skipped:   0
Errors:           0

Total original size:  120.45 MB
Total WebP size:     15.22 MB
Total savings:       105.23 MB (87.4%)
============================================================