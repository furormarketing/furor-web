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
  'arrow-up-right', 'arrow-down', 'arrow-left', 'arrow-right', 'play', 'x', 'menu', 'check', 'map-pin', 'mail', 'chevron-down', 'pause', 'quote', 'camera', 'video', 'users', 'chart-column', 'clock',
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
// Bandera argentina (colores oficiales: celeste #74ACDF, sol #F6B40E / #85340A).
// El Sol de Mayo va simplificado: 16 rayos + disco, legible a tamaño chico.
const rays = Array.from({ length: 32 }, (_, i) => {
  const r = i % 2 ? 1.75 : 3.05;
  const a = (i * Math.PI) / 16 - Math.PI / 2;
  return `${(15 + r * Math.cos(a)).toFixed(2)},${(10 + r * Math.sin(a)).toFixed(2)}`;
}).join(' ');
out += `<symbol id="flag-ar" viewBox="0 0 30 20"><rect width="30" height="20" fill="#74ACDF"/><rect y="6.667" width="30" height="6.667" fill="#fff"/><polygon points="${rays}" fill="#F6B40E" stroke="#85340A" stroke-width=".18" stroke-linejoin="round"/><circle cx="15" cy="10" r="1.45" fill="#F6B40E" stroke="#85340A" stroke-width=".18"/></symbol>\n`;
out += '</svg>';
writeFileSync('assets/icons.svg', out + '\n');

const html = readFileSync('index.html', 'utf8');
const next = html.replace(/(<!--ICONS[^>]*-->\n)[\s\S]*?(\n<!--\/ICONS-->)/, `$1${out}$2`);
writeFileSync('index.html', next);
console.log(`${Object.keys(BRANDS).length + LUCIDE.length} íconos`);
