#!/usr/bin/env python3
"""
Image Optimization Script
Converts JPEG/JPG/PNG images to WebP format (except logos)
to improve web performance.

Output: Converts images to public/images/ directory

Usage:
    python convert_to_webp.py [--quality QUALITY] [--dry-run]

Options:
    --quality QUALITY    WebP quality (1-100), default: 80
    --dry-run           Show what would be converted without making changes
"""

import os
import sys
import argparse
from pathlib import Path
from PIL import Image

# Define logo files that should NOT be converted
LOGOS = {
    'raymond-gray-logo.png',
    'RaymondGray.svg',
    'raymond-gray-logo1.svg',
    'android-chrome-192x192.png',
    'android-chrome-512x512.png',
    'apple-touch-icon.png',
    'favicon-16x16.png',
    'favicon-32x32.png',
    'favicon.ico',
    'globe.svg',
    'file.svg',
    'next.svg',
    'vercel.svg',
    'window.svg',
    'site.webmanifest',
}

# Extensions to convert
CONVERT_EXTENSIONS = {'.jpg', '.jpeg', '.png'}

# Output extension
OUTPUT_EXTENSION = '.webp'


def get_image_size(filepath: Path) -> int:
    """Get file size in bytes."""
    return filepath.stat().st_size


def format_size(size_bytes: int) -> str:
    """Format bytes to human readable string."""
    for unit in ['B', 'KB', 'MB', 'GB']:
        if size_bytes < 1024:
            return f"{size_bytes:.2f} {unit}"
        size_bytes /= 1024
    return f"{size_bytes:.2f} TB"


def convert_image(src_path: Path, dst_path: Path, quality: int = 80) -> dict:
    """Convert a single image to WebP format."""
    original_size = get_image_size(src_path)
    
    try:
        with Image.open(src_path) as img:
            # Save as WebP with specified quality
            img.save(dst_path, 'WEBP', quality=quality, optimize=True)
        
        new_size = get_image_size(dst_path)
        savings = original_size - new_size
        savings_percent = (savings / original_size * 100) if original_size > 0 else 0
        
        return {
            'success': True,
            'original': src_path.name,
            'output': dst_path.name,
            'original_size': original_size,
            'new_size': new_size,
            'savings': savings,
            'savings_percent': savings_percent
        }
    except Exception as e:
        return {
            'success': False,
            'original': src_path.name,
            'error': str(e)
        }


def main():
    parser = argparse.ArgumentParser(description='Convert images to WebP format')
    parser.add_argument('--quality', type=int, default=80, help='WebP quality (1-100)')
    parser.add_argument('--dry-run', action='store_true', help='Preview without making changes')
    args = parser.parse_args()
    
    # Directories
    script_dir = Path(__file__).parent.parent
    source_dir = script_dir / 'public'
    output_dir = script_dir / 'public' / 'images'
    
    # Create output directory if not dry-run
    if not args.dry_run:
        output_dir.mkdir(parents=True, exist_ok=True)
    
    print(f"\nSource: {source_dir}")
    print(f"Output: {output_dir}")
    print(f"Quality: {args.quality}")
    print(f"Dry run: {args.dry_run}\n")
    
    # Find images
    image_files = [
        f for f in source_dir.iterdir() 
        if f.is_file() and f.suffix.lower() in CONVERT_EXTENSIONS and f.name not in LOGOS
    ]
    
    if not image_files:
        print("No images found to convert.")
        return
    
    print(f"Found {len(image_files)} images to convert\n")
    print(f"{'Original':<40} {'WebP':<30} {'Saved':>10}")
    print("-" * 80)
    
    total_original = 0
    total_new = 0
    converted = 0
    
    for src_path in sorted(image_files, key=get_image_size, reverse=True):
        # Output filename (keep original name with .webp extension)
        dst_path = output_dir / f"{src_path.stem}.webp"
        
        if args.dry_run:
            orig_size = get_image_size(src_path)
            print(f"{src_path.name:<40} {dst_path.name:<30} (would convert)")
            total_original += orig_size
            converted += 1
        else:
            result = convert_image(src_path, dst_path, args.quality)
            if result['success']:
                print(f"{result['original']:<40} {result['output']:<30} {result['savings_percent']:>7.1f}%")
                total_original += result['original_size']
                total_new += result['new_size']
                converted += 1
            else:
                print(f"ERROR: {result['original']} - {result['error']}")
    
    print(f"\n{'='*80}")
    print(f"Converted: {converted} images")
    
    if args.dry_run:
        print(f"Total size: {format_size(total_original)}")
    else:
        savings = total_original - total_new
        print(f"Original total: {format_size(total_original)}")
        print(f"WebP total:     {format_size(total_new)}")
        print(f"Savings:        {format_size(savings)} ({(savings/total_original*100):.1f}%)")
    
    print(f"{'='*80}\n")
    print("Image references update guide:")
    print("  Update src=\"/image.jpg\" to src=\"/images/image.webp\"")
    print("  Example: src=\"/hero-home.jpg\" -> src=\"/images/hero-home.webp\"")


if __name__ == '__main__':
    main()