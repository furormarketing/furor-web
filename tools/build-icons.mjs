/* =============================================================================
   Sprite de íconos
   Uso: npm run icons
   Genera assets/icons.svg y lo inserta en index.html entre <!--ICONS ... --> y
   <!--/ICONS-->. Para sumar un ícono, agregalo a las listas de abajo.
   Marcas: Simple Icons (CC0) · Interfaz: Lucide (ISC)
   ========================================================================== */
import { readFileSync, writeFileSync } from 'node:fs';

const BRANDS = { meta: 'meta', instagram: 'instagram', whatsapp: 'whatsapp', google: 'googleads', tiktok: 'tiktok' };
const LUCIDE = [
  // interfaz
  'arrow-up-right', 'arrow-down', 'arrow-left', 'arrow-right', 'play', 'x', 'menu', 'check', 'map-pin', 'mail', 'chevron-down',
  // rubros
  'utensils', 'car', 'sparkles', 'cpu', 'factory', 'shirt', 'plane',
  // servicios
  'megaphone', 'clapperboard', 'palette', 'headset', 'code-xml', 'search', 'message-circle', 'trending-up',
];

const nm = 'node_modules';
let out = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n';
for (const [id, file] of Object.entries(BRANDS)) {
  const d = readFileSync(`${nm}/simple-icons/icons/${file}.svg`, 'utf8').match(/ d="([^"]*)"/)[1];
  out += `<symbol id="i-${id}" viewBox="0 0 24 24"><path fill="currentColor" d="${d}"/></symbol>\n`;
}
for (const name of LUCIDE) {
  const body = readFileSync(`${nm}/lucide-static/icons/${name}.svg`, 'utf8')
    .replace(/<!--[\s\S]*?-->/g, '').replace(/<svg[\s\S]*?>/, '').replace('</svg>', '')
    .replace(/\s*\n\s*/g, ' ').trim();
  out += `<symbol id="i-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</symbol>\n`;
}
out += '</svg>';
writeFileSync('assets/icons.svg', out + '\n');

const html = readFileSync('index.html', 'utf8');
const next = html.replace(/(<!--ICONS[^>]*-->\n)[\s\S]*?(\n<!--\/ICONS-->)/, `$1${out}$2`);
writeFileSync('index.html', next);
console.log(`${Object.keys(BRANDS).length + LUCIDE.length} íconos`);
