import { createHash } from 'node:crypto';
import { access, mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const sourceRoot = path.resolve(process.env.REVIEW_ORIGINALS_DIR || 'review-originals');
const publicRoot = path.join(root, 'public');
const manifestPath = path.join(root, 'lib/review-images.generated.json');
const version = 'review-v2-webp';
const existingCovers = {
  2025: 'images/archive/link-2025.jpeg',
  2024: 'images/archive/link-2024.jpeg',
};
const imageFile = /\.(jpe?g|png|webp|avif|tiff?)$/i;
const readJson = (file, fallback) => readFile(file, 'utf8').then(JSON.parse).catch((error) => {
  if (error.code === 'ENOENT') return fallback;
  throw error;
});
const previous = await readJson(manifestPath, {});
const directories = await readdir(sourceRoot, { withFileTypes: true }).catch((error) => {
  if (error.code === 'ENOENT') return [];
  throw error;
});
const years = [...new Set([...Object.keys(existingCovers), ...directories
  .filter((entry) => entry.isDirectory() && /^\d{4}$/.test(entry.name)).map((entry) => entry.name)])].sort();
const manifest = {};
let totalOriginal = 0;
let totalOptimized = 0;

function similarity(original, optimized) {
  let sum = 0;
  for (let i = 0; i < original.length; i++) sum += (original[i] - optimized[i]) ** 2;
  return sum ? 10 * Math.log10(255 ** 2 * original.length / sum) : Infinity;
}

async function encode(source, maxWidth, output, stem, lightbox) {
  const resized = await sharp(source).rotate().resize({ width: maxWidth, withoutEnlargement: true })
    .toColourspace('srgb').png().toBuffer();
  const original = await sharp(resized).removeAlpha().raw().toBuffer();
  const { width, height } = await sharp(resized).metadata();
  const candidates = await Promise.all([
    sharp(resized).avif({ quality: lightbox ? 55 : 50, effort: 6 }).toBuffer(),
    sharp(resized).webp({ quality: lightbox ? 78 : 72, effort: 5 }).toBuffer(),
  ].map(async (encoded, index) => {
    const bytes = await encoded;
    const raw = await sharp(bytes).toColourspace('srgb').removeAlpha().raw().toBuffer();
    return { bytes, format: index ? 'webp' : 'avif', score: similarity(original, raw) };
  }));
  // WebP decoded consistently in the Chromium and Windows WebKit review checks.
  // Keep measuring AVIF as a candidate without publishing an incompatible asset.
  const chosen = candidates[1];
  if (chosen.score < 29) {
    chosen.bytes = await sharp(resized).webp({ quality: lightbox ? 86 : 82, effort: 5 }).toBuffer();
  }
  const name = `${stem}.${chosen.format}`;
  await mkdir(output, { recursive: true });
  await writeFile(path.join(output, name), chosen.bytes);
  console.log(`  ${stem}: ${candidates.map(c => `${c.format} ${c.bytes.length} B`).join(' / ')}; picked ${chosen.format}`);
  return { src: '/' + path.relative(publicRoot, path.join(output, name)).split(path.sep).join('/'), width, height, bytes: chosen.bytes.length };
}

async function generate({ source, year, id, alt, cover, cached }) {
  const raw = await readFile(source);
  const hash = createHash('sha256').update(version).update(raw).digest('hex').slice(0, 16);
  if (cached?.hash === hash) {
    const checks = [cached.small, cached.thumbnail, cached.image].filter(Boolean)
      .map(({ src }) => access(path.join(publicRoot, src)));
    if ((await Promise.allSettled(checks)).every(result => result.status === 'fulfilled')) {
      return { ...cached, alt };
    }
  }
  const directory = path.join(publicRoot, 'images', 'review', year);
  const stem = `${id}-${hash}`;
  const thumbnailDir = path.join(directory, 'thumbnail');
  const thumbnail = await encode(raw, 800, thumbnailDir, stem, false);
  const small = thumbnail.width > 400
    ? await encode(raw, 400, thumbnailDir, stem + '-400', false)
    : thumbnail;
  const image = cover ? undefined : await encode(raw, 1600, path.join(directory, 'lightbox'), stem, true);
  return { id, alt, hash, originalBytes: raw.length, small, thumbnail, image };
}

for (const year of years) {
  const input = path.join(sourceRoot, year);
  const names = await readdir(input, { withFileTypes: true }).catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const filenames = names.filter(entry => entry.isFile() && imageFile.test(entry.name))
    .map(entry => entry.name).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  const descriptions = await readJson(path.join(input, 'alt.json'), {});
  const cover = filenames.find(name => /^cover\./i.test(name));
  const coverSource = cover ? path.join(input, cover) : existingCovers[year] && path.join(publicRoot, existingCovers[year]);
  const entry = { photos: [] };
  if (coverSource) entry.cover = await generate({ source: coverSource, year, id: 'cover', alt: '', cover: true, cached: previous[year]?.cover });
  for (const [index, name] of filenames.filter(name => !/^cover\./i.test(name)).entries()) {
    const stem = path.parse(name).name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'photo';
    const suffix = createHash('sha256').update(name).digest('hex').slice(0, 12);
    const id = `${stem}-${suffix}`;
    const alt = descriptions[name] || `Link Demo Day ${year} 행사 사진 ${index + 1}`;
    entry.photos.push(await generate({ source: path.join(input, name), year, id, alt, cached: previous[year]?.photos.find(photo => photo.id === id) }));
  }
  manifest[year] = entry;
  const all = [entry.cover, ...entry.photos].filter(Boolean);
  const before = all.reduce((sum, file) => sum + file.originalBytes, 0);
  const outputs = new Map(all.flatMap(file => [file.small, file.thumbnail, file.image].filter(Boolean)).map(file => [file.src, file.bytes]));
  const after = [...outputs.values()].reduce((sum, size) => sum + size, 0);
  totalOriginal += before;
  totalOptimized += after;
  console.log(`${year}: ${entry.photos.length} gallery photos, ${entry.cover ? 1 : 0} cover; ${before} B → ${after} B (${before ? (100 - after / before * 100).toFixed(1) : 0}% saved)`);
}
console.log(`Total: ${totalOriginal} B -> ${totalOptimized} B (${totalOriginal ? (100 - totalOptimized / totalOriginal * 100).toFixed(2) : 0}% saved)`);
const data = JSON.stringify(manifest, null, 2) + '\n';
if (await readFile(manifestPath, 'utf8').catch(error => { if (error.code !== 'ENOENT') throw error; }) !== data) {
  const pending = manifestPath + '.tmp';
  await writeFile(pending, data);
  await rename(pending, manifestPath);
}
