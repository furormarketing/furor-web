#!/usr/bin/env node
/* =============================================================================
   Versión de los archivos (cache busting)
   Pone el mismo ?v=… en: los <link> de CSS y el <script> de main.js del
   index.html, y en TODOS los import relativos de js/ (menos vendor/).
   Así el navegador nunca mezcla archivos viejos guardados con los nuevos.
   Uso, antes de subir cambios:  node tools/version.mjs   (o: node tools/version.mjs 20270105)
   ========================================================================== */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const now = new Date();
const v = process.argv[2] || `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}${String(now.getUTCDate()).padStart(2, '0')}${String(now.getUTCHours()).padStart(2, '0')}${String(now.getUTCMinutes()).padStart(2, '0')}`;

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  if (statSync(p).isDirectory()) return f === 'vendor' ? [] : walk(p);
  return p.endsWith('.js') ? [p] : [];
});

let n = 0;
for (const file of walk(join(root, 'js'))) {
  const src = readFileSync(file, 'utf8');
  const out = src.replace(/(from\s+['"])(\.{1,2}\/[^'"?]+\.js)(\?v=[^'"]*)?(['"])/g, (_, a, path, __, z) => `${a}${path}?v=${v}${z}`);
  if (out !== src) { writeFileSync(file, out); n++; }
}

const html = join(root, 'index.html');
const page = readFileSync(html, 'utf8')
  .replace(/(href="css\/[^"?]+\.css)(\?v=[^"]*)?"/g, `$1?v=${v}"`)
  .replace(/(src="js\/main\.js)(\?v=[^"]*)?"/g, `$1?v=${v}"`);
writeFileSync(html, page);

console.log(`Versión ${v}: ${n} archivos JS + index.html`);
