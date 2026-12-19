/* =============================================================================
   Genera js/modules/map-data.js (trazos SVG del mapa de Sedes)
   Entrada: tools/data/provincias-centro-norte.geo.json
            Natural Earth 5.1.2 (dominio público), provincias del centro-norte.
   Uso:     npm run map
   Proyección: equirectangular corregida por la latitud media del recorte
   (a esta escala, regional, no se nota diferencia con una cónica).
   ========================================================================== */
import { readFileSync, writeFileSync } from 'node:fs';

const SRC = new URL('./data/provincias-centro-norte.geo.json', import.meta.url);
const OUT = new URL('../js/modules/map-data.js', import.meta.url);

// Recorte del mapa (grados). Córdoba queda cortada abajo a propósito: se funde con un degradé.
const BOX = { lonMin: -68.9, lonMax: -60.6, latMax: -21.6, latMin: -32.6 };
const W = 1000;
const COS = Math.cos((((BOX.latMax + BOX.latMin) / 2) * Math.PI) / 180);
const K = W / ((BOX.lonMax - BOX.lonMin) * COS);
const H = Math.round((BOX.latMax - BOX.latMin) * K);

const px = (lon, lat) => [((lon - BOX.lonMin) * COS * K), ((BOX.latMax - lat) * K)];
const r1 = (n) => Math.round(n * 10) / 10;

function ringPath(ring) {
  return ring.map(([lon, lat], i) => {
    const [x, y] = px(lon, lat);
    return `${i ? 'L' : 'M'}${r1(x)} ${r1(y)}`;
  }).join('') + 'Z';
}

// Centro visual aproximado (promedio de vértices del anillo más grande)
function center(rings) {
  const ring = rings.reduce((a, b) => (b.length > a.length ? b : a));
  let sx = 0; let sy = 0;
  ring.forEach(([lon, lat]) => { const [x, y] = px(lon, lat); sx += x; sy += y; });
  return [Math.round(sx / ring.length), Math.round(sy / ring.length)];
}

const geo = JSON.parse(readFileSync(SRC, 'utf8'));
const provincias = geo.features.map((f) => {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const rings = polys.flat();
  return { id: f.properties.id, nombre: f.properties.nombre, d: rings.map(ringPath).join(''), c: center(polys.map((p) => p[0])) };
});

const js = `/* =============================================================================
   GENERADO por tools/build-map.mjs (npm run map). No editar a mano.
   Provincias: Natural Earth 5.1.2 admin-1, dominio público (naturalearthdata.com).
   ========================================================================== */
export const MAP = { w: ${W}, h: ${H} };

/** Lon/lat (grados) → coordenadas del SVG */
export function project(lon, lat) {
  return [
    Math.round((lon - (${BOX.lonMin})) * ${COS.toFixed(6)} * ${K.toFixed(4)} * 10) / 10,
    Math.round(((${BOX.latMax}) - lat) * ${K.toFixed(4)} * 10) / 10,
  ];
}

export const PROVINCIAS = ${JSON.stringify(provincias, null, 0).replace(/\},\{/g, '},\n  {')};
`;
writeFileSync(OUT, js);
console.log(`map-data.js: ${provincias.length} provincias, viewBox 0 0 ${W} ${H}, ${(js.length / 1024).toFixed(1)} KB`);
