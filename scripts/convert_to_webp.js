import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

// Define logo files that should NOT be converted
const LOGOS = new Set([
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
]);

const CONVERT_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png']);
const QUALITY = 80;

async function main() {
  const publicDir = path.join(process.cwd(), 'public');
  const outputDir = path.join(publicDir, 'images');

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const files = fs.readdirSync(publicDir);
  const imageFiles = files.filter(file => {
    const ext = path.extname(file).toLowerCase();
    return CONVERT_EXTENSIONS.has(ext) && !LOGOS.has(file);
  });

  if (imageFiles.length === 0) {
    console.log("No images found to convert.");
    return;
  }

  console.log(`Found ${imageFiles.length} images to convert\n`);
  console.log(`${'Original'.padEnd(40)} ${'WebP'.padEnd(30)} ${'Status'.padStart(10)}`);
  console.log("-".repeat(80));

  let converted = 0;
  let totalOriginalSize = 0;
  let totalNewSize = 0;

  for (const file of imageFiles) {
    const srcPath = path.join(publicDir, file);
    const dstPath = path.join(outputDir, file.replace(/\.[^/.]+$/, "") + ".webp");
    
    const originalSize = fs.statSync(srcPath).size;
    totalOriginalSize += originalSize;

    try {
      await sharp(srcPath)
        .webp({ quality: QUALITY })
        .toFile(dstPath);

      const newSize = fs.statSync(dstPath).size;
      totalNewSize += newSize;
      
      const savings = originalSize - newSize;
      const savingsPercent = (savings / originalSize * 100).toFixed(1);

      console.log(`${file.padEnd(40)} ${path.basename(dstPath).padEnd(30)} ${savingsPercent.padStart(10)}%`);
      converted++;
    } catch (err) {
      console.error(`ERROR: ${file} - ${err.message}`);
    }
  }

  console.log("\n" + "=".repeat(80));
  console.log(`Converted: ${converted} images`);
  
  const totalSavings = totalOriginalSize - totalNewSize;
  const totalSavingsPercent = (totalSavings / totalOriginalSize * 100).toFixed(1);

  console.log(`Original total: ${(totalOriginalSize / 1024 / 1024).toFixed(2)} MB`);
  console.log(`WebP total:     ${(totalNewSize / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Savings:        ${(totalSavings / 1024 / 1024).toFixed(2)} MB (${totalSavingsPercent}%)`);
  console.log("=".repeat(80) + "\n");
}

main().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});
