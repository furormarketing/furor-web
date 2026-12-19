/* =============================================================================
   Optimizador de imágenes
   Uso:  npm install   (una sola vez)
         npm run images
   Toma cada foto de assets/src/ (jpg, png o webp, en la mejor calidad que
   tengas) y genera en assets/img/ las versiones AVIF + WebP en varios anchos
   y un JPG de respaldo. Baja la calidad sola hasta que cada archivo pese
   menos de 250 KB.
   ========================================================================== */
import sharp from 'sharp';
import { readdir, mkdir, stat } from 'node:fs/promises';
import { join, parse } from 'node:path';

const SRC = 'assets/src';
const OUT = 'assets/img';
const MAX_BYTES = 250 * 1024;

// Anchos por imagen (por nombre de archivo). El resto usa DEFAULT.
const WIDTHS = {
  hero: [960, 1600, 2400],
};
const DEFAULT = [640, 1280];
const FALLBACK_JPG_WIDTH = { hero: 1600 };

async function encode(pipeline, format, file) {
  for (let q = format === 'avif' ? 55 : 80; q >= 30; q -= 5) {
    const opts = format === 'avif'
      ? { quality: q, compression: 'av1', effort: 5 }
      : format === 'webp'
        ? { quality: q, effort: 5 }
        : { quality: q, mozjpeg: true, progressive: true };
    const p = pipeline.clone();
    if (format === 'avif') await p.heif(opts).toFile(file);
    else if (format === 'webp') await p.webp(opts).toFile(file);
    else await p.jpeg(opts).toFile(file);
    const { size } = await stat(file);
    if (size <= MAX_BYTES) return { q, size };
  }
  const { size } = await stat(file);
  return { q: 30, size };
}

await mkdir(OUT, { recursive: true });
const files = (await readdir(SRC)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
if (!files.length) console.log(`No hay imágenes en ${SRC}/`);

for (const f of files) {
  const { name } = parse(f);
  const src = sharp(join(SRC, f)).rotate();
  const { width: srcW } = await src.metadata();
  const widths = (WIDTHS[name] || DEFAULT).filter((w, i, a) => w <= srcW || i === 0);

  for (const w of widths) {
    const resized = src.clone().resize({ width: Math.min(w, srcW), withoutEnlargement: true });
    for (const fmt of ['avif', 'webp']) {
      const out = join(OUT, `${name}-${w}.${fmt}`);
      const r = await encode(resized, fmt, out);
      console.log(`${out}  q${r.q}  ${(r.size / 1024).toFixed(0)} KB`);
    }
  }
  const jw = FALLBACK_JPG_WIDTH[name] || widths.at(-1);
  const out = join(OUT, `${name}-${jw}.jpg`);
  const r = await encode(src.clone().resize({ width: Math.min(jw, srcW) }), 'jpg', out);
  console.log(`${out}  q${r.q}  ${(r.size / 1024).toFixed(0)} KB`);
}
