/**
 * Turns source photos into optimised WebP assets in src/assets/images.
 *
 *   node scripts/optimize-images.mjs <source-dir>
 *
 * <source-dir> must contain `raw/*.jpg` (Unsplash originals) and `cut/*.png`
 * (background-removed cutouts made with rembg, model isnet-general-use).
 * Photo credits: src/assets/CREDITS.md
 */
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const src = path.resolve(process.argv[2] ?? 'assets-src');
const outDir = path.resolve(import.meta.dirname, '../src/assets/images');
await mkdir(outDir, { recursive: true });

/** Black & white, punchy contrast; alpha channel preserved untouched. */
async function bwCutout(input) {
  // Trim transparent edges first, into a buffer, so colour and alpha stay aligned.
  const trimmed = await sharp(input).trim({ threshold: 1 }).png().toBuffer();
  const grey = await sharp(trimmed)
    .removeAlpha()
    .grayscale()
    .linear(1.22, -18)
    .sharpen({ sigma: 0.6 })
    .toColourspace('srgb')
    .png()
    .toBuffer();
  // Re-apply the cutout's own alpha mask ("dest-in" keeps pixels where the mask is opaque).
  const masked = await sharp(grey)
    .ensureAlpha()
    .composite([{ input: trimmed, blend: 'dest-in' }])
    .png()
    .toBuffer();
  return sharp(masked);
}

const jobs = [
  {
    in: 'cut/hero-back--isnet-general-use.png',
    out: 'hero-athlete',
    widths: [900, 1600],
    fx: bwCutout,
    quality: 80,
  },
  {
    in: 'cut/footer-flex--isnet-general-use.png',
    out: 'footer-athlete',
    widths: [1100],
    fx: bwCutout,
    quality: 78,
  },
  {
    in: 'cut/back-flex--isnet-general-use.png',
    out: 'muscle-athlete',
    widths: [1200],
    fx: bwCutout,
    quality: 78,
  },
  {
    in: 'cut/trainer-marcus--isnet-general-use.png',
    out: 'gear-athlete',
    widths: [1000],
    fx: bwCutout,
    quality: 78,
  },
  // Portraits & editorial photos (kept in colour; the UI adds grayscale where wanted).
  ...['trainer-marcus', 'trainer-luke', 'trainer-ana', 'trainer-sofia'].map((n) => ({
    in: `raw/${n}.jpg`,
    out: n,
    widths: [720],
    aspect: 4 / 5,
    quality: 76,
  })),
  {
    in: 'raw/collage-boxing.jpg',
    out: 'collage-boxing',
    widths: [900],
    aspect: 3 / 4,
    quality: 76,
  },
  { in: 'raw/collage-squat.jpg', out: 'collage-squat', widths: [900], aspect: 4 / 5, quality: 76 },
  { in: 'raw/collage-curl.jpg', out: 'collage-curl', widths: [1000], aspect: 4 / 3, quality: 76 },
  { in: 'raw/collage-hydrate.jpg', out: 'collage-hydrate', widths: [900], aspect: 1, quality: 76 },
  { in: 'raw/gear-plate.jpg', out: 'gear-plate', widths: [1000], aspect: 16 / 9, quality: 76 },
  ...['testimonial-1', 'testimonial-2'].map((n) => ({
    in: `raw/${n}.jpg`,
    out: n,
    widths: [560],
    aspect: 1,
    quality: 76,
  })),
  // Face is small in this frame: crop around it explicitly.
  {
    in: 'raw/testimonial-3.jpg',
    out: 'testimonial-3',
    widths: [560],
    aspect: 1,
    quality: 76,
    extract: { left: 220, top: 240, width: 600, height: 600 },
  },
];

for (const job of jobs) {
  const input = path.join(src, job.in);
  for (const [i, width] of job.widths.entries()) {
    let pipeline = job.fx ? await job.fx(input) : sharp(input);
    if (job.extract) pipeline = sharp(await pipeline.extract(job.extract).toBuffer());
    pipeline = job.aspect
      ? pipeline.resize(width, Math.round(width / job.aspect), {
          fit: 'cover',
          position: sharp.strategy.attention,
        })
      : pipeline.resize({ width, withoutEnlargement: true });
    const name = job.widths.length > 1 && i === 0 ? `${job.out}-sm` : job.out;
    const file = path.join(outDir, `${name}.webp`);
    await pipeline
      .webp({ quality: job.quality, alphaQuality: 88, effort: 6, smartSubsample: true })
      .toFile(file);
    console.log(`${name}.webp`.padEnd(28), `${Math.round((await stat(file)).size / 1024)} KB`);
  }
}
