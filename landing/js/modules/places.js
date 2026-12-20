/* =============================================================================
   SEDES · mapa vectorial + tarjetas, enlazados
   - Provincias reales (Natural Earth) dibujadas en SVG (map-data.js)
   - Cada sede es una bandera argentina clavada en su ciudad (botón HTML
     encima del SVG, así se puede enfocar y el texto no se achica)
   - Pasar el mouse / enfocar / tocar un pin, una provincia o una tarjeta
     resalta los tres a la vez
   ========================================================================== */
import { sedes, sedesSeccion } from '../content.js?v=202612201620';
import { waLink } from './render.js?v=202612201620';
import { MAP, PROVINCIAS, project } from './map-data.js?v=202612201620';
import { scrollToTarget } from './motion.js?v=202612201620';

const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (v, total) => `${((v / total) * 100).toFixed(2)}%`;

/** 3814953316 → 381 495-3316 */
const phone = (n) => {
  const d = String(n).replace(/\D/g, '');
  return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)}-${d.slice(6)}` : d;
};

// Provincias que se nombran como referencia (las de las sedes se nombran en sus pins)
const REFERENCIA = { jujuy: 'Jujuy', catamarca: 'Catamarca', larioja: 'La Rioja' };
// Lado de la etiqueta de cada pin (Tucumán y Santiago están muy cerca)
const LADO = { tucuman: 'left', salta: 'right', sde: 'right', cordoba: 'right' };

/* ---------------------------------------------------------------------------
   Render
   ------------------------------------------------------------------------ */
function mapSVG() {
  const bySede = Object.fromEntries(sedes.map((s) => [s.id, s]));
  // Cada provincia se define una vez y se reutiliza con <use> (base, paredes y tapa)
  const defs = PROVINCIAS.map((p) => `<path id="pv-${p.id}" d="${p.d}"/>`).join('');

  // Base: la "maqueta" tiene espesor (capas corridas hacia abajo, más oscuras)
  const SLAB = 4;
  let slab = '';
  for (let k = SLAB; k >= 1; k -= 1) {
    slab += `<g class="slab" style="--k:${k}">${PROVINCIAS.map((p) => `<use href="#pv-${p.id}"/>`).join('')}</g>`;
  }

  // Provincias. Las de sede llevan paredes: al activarse, la tapa sube y las
  // paredes se escalonan, así se ve el relieve (extrusión).
  const WALLS = 6;
  const provs = PROVINCIAS.map((p) => {
    const s = bySede[p.id];
    if (!s) return `<use class="prov" href="#pv-${p.id}"/>`;
    let walls = '';
    for (let k = 1; k <= WALLS; k += 1) walls += `<use class="prov__wall" href="#pv-${p.id}" style="--k:${k}"/>`;
    return `<g class="prov-stack prov-stack--${s.estado}" data-sede="${s.id}">${walls}<use class="prov prov--${s.estado}" href="#pv-${p.id}"/></g>`;
  }).join('');

  const labels = PROVINCIAS.filter((p) => REFERENCIA[p.id])
    .map((p) => `<text class="map__plabel" x="${p.c[0]}" y="${p.c[1]}">${REFERENCIA[p.id]}</text>`).join('');

  // Rutas entre sedes: curvas suaves (activas) y punteada hacia lo que viene
  const pt = Object.fromEntries(sedes.map((s) => [s.id, project(...s.coords)]));
  const curve = (a, b, bend = 0.18) => {
    const [x1, y1] = pt[a]; const [x2, y2] = pt[b];
    const mx = (x1 + x2) / 2 - (y2 - y1) * bend; const my = (y1 + y2) / 2 + (x2 - x1) * bend;
    return `M${x1} ${y1}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2} ${y2}`;
  };
  const activas = sedes.filter((s) => s.estado === 'activa').map((s) => s.id);
  const pronto = sedes.filter((s) => s.estado === 'pronto').map((s) => s.id);
  let routes = '';
  for (let i = 0; i < activas.length - 1; i += 1) routes += `<path class="route" d="${curve(activas[i], activas[i + 1])}"/>`;
  if (activas.length) pronto.forEach((id) => { routes += `<path class="route route--soon" d="${curve(activas[activas.length - 1], id, -0.2)}"/>`; });

  return `
    <svg class="map__svg" viewBox="0 0 ${MAP.w} ${MAP.h}" aria-hidden="true" focusable="false">
      <defs>
        ${defs}
        <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="14" class="hatch-line"/>
        </pattern>
      </defs>
      <g class="map__slab">${slab}</g>
      <g class="map__provs">${provs}</g>
      <g class="map__labels">${labels}</g>
      <g class="map__routes">${routes}</g>
    </svg>`;
}

function pinsHTML() {
  return sedes.map((s) => {
    const [x, y] = project(...s.coords);
    const soon = s.estado === 'pronto';
    const label = soon
      ? `${s.nombre}: próximamente. Ver detalle`
      : `Sede ${s.nombre}, ${s.ciudad}. Ver contacto`;
    return `
      <button type="button" class="pin pin--${s.estado} pin--${LADO[s.id] || 'right'}" data-sede="${s.id}"
        style="--x:${pct(x, MAP.w)};--y:${pct(y, MAP.h)}" aria-label="${esc(label)}">
        <span class="pin__pulse" aria-hidden="true"></span>
        <span class="pin__dot" aria-hidden="true"></span>
        <span class="pin__pole" aria-hidden="true">
          ${soon
            ? '<span class="pin__flag pin__flag--soon"></span>'
            : '<svg class="pin__flag" viewBox="0 0 30 20"><use href="#flag-ar"/></svg>'}
        </span>
        <span class="pin__label" aria-hidden="true">${esc(s.nombre)}${soon ? ' <em>Pronto</em>' : ''}</span>
      </button>`;
  }).join('');
}

function cardsHTML() {
  return sedes.map((s, i) => {
    if (s.estado === 'pronto') {
      return `
        <li class="place place--pronto" data-sede="${s.id}">
          <div class="place__head">
            <span class="place__flag place__flag--soon" aria-hidden="true"></span>
            <div>
              <h3 class="place__name">${esc(s.nombre)} <span class="place__soon">${esc(sedesSeccion.pronto.etiqueta)}</span></h3>
              <p class="place__city">${icon('map-pin')}${esc(s.ciudad)}</p>
            </div>
          </div>
          <p class="place__text">${esc(sedesSeccion.pronto.texto)}</p>
          <a class="place__link" href="${waLink()}" target="_blank" rel="noopener">
            ${icon('whatsapp')}<span>${esc(sedesSeccion.pronto.boton)}</span>${icon('arrow-up-right')}
          </a>
        </li>`;
    }
    return `
      <li class="place" data-sede="${s.id}">
        <div class="place__head">
          <svg class="place__flag" viewBox="0 0 30 20" aria-hidden="true"><use href="#flag-ar"/></svg>
          <div>
            <h3 class="place__name">${esc(s.nombre)}</h3>
            <p class="place__city">${icon('map-pin')}${esc(s.ciudad)}</p>
          </div>
          <span class="place__index" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        </div>
        <div class="place__links">
          <a class="place__link place__link--wa" href="${waLink(s.id)}" target="_blank" rel="noopener" aria-label="WhatsApp de ${esc(s.nombre)}: ${phone(s.whatsapp)}">
            ${icon('whatsapp')}<span>${phone(s.whatsapp)}</span>${icon('arrow-up-right')}
          </a>
          ${s.instagram ? `
          <a class="place__link" href="https://www.instagram.com/${esc(s.instagram)}/" target="_blank" rel="noopener" aria-label="Instagram de ${esc(s.nombre)}: @${esc(s.instagram)}">
            ${icon('instagram')}<span>@${esc(s.instagram)}</span>${icon('arrow-up-right')}
          </a>` : ''}
        </div>
      </li>`;
  }).join('');
}

export function renderPlaces() {
  const canvas = document.querySelector('[data-map-canvas]');
  const list = document.querySelector('[data-places]');
  if (canvas) canvas.innerHTML = `<div class="map__stage" data-map-stage>${mapSVG()}<div class="map__pins">${pinsHTML()}</div></div>`;
  if (list) list.innerHTML = cardsHTML();
}

/* ---------------------------------------------------------------------------
   Interacción: un solo "activo" compartido entre mapa y tarjetas
   ------------------------------------------------------------------------ */
export function initPlaces() {
  const map = document.querySelector('[data-map]');
  const list = document.querySelector('[data-places]');
  if (!map || !list) return;

  const all = (id) => document.querySelectorAll(`#sedes [data-sede="${id}"]`);
  let current = null;
  let locked = null; // fijado por click / toque

  const setActive = (id) => {
    if (id === current) return;
    if (current) all(current).forEach((el) => el.classList.remove('is-active'));
    current = id;
    if (id) all(id).forEach((el) => el.classList.add('is-active'));
    map.classList.toggle('has-active', !!id);
  };
  const release = () => setActive(locked);

  // Hover / foco en cualquier elemento enlazado
  const bind = (el) => {
    const id = el.dataset.sede;
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') setActive(id); });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') release(); });
    el.addEventListener('focusin', () => setActive(id));
    el.addEventListener('focusout', release);
  };
  document.querySelectorAll('#sedes .pin, #sedes .prov-stack, #sedes .place').forEach(bind);

  // Click en pin o provincia: fija la sede y, si la tarjeta no está a la vista, la acerca
  const choose = (id) => {
    locked = id;
    setActive(id);
    const card = list.querySelector(`[data-sede="${id}"]`);
    if (!card) return;
    const r = card.getBoundingClientRect();
    if (r.top < 80 || r.bottom > window.innerHeight - 20) scrollToTarget(card);
    card.classList.remove('is-pinged');
    void card.offsetWidth; // reinicia la animación
    card.classList.add('is-pinged');
  };
  map.addEventListener('click', (e) => {
    const el = e.target.closest('[data-sede]');
    if (el) choose(el.dataset.sede);
  });

  // Maqueta 3D: con mouse, la inclinación sigue al cursor (y un brillo lo acompaña)
  const stage = map.querySelector('[data-map-stage]');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (stage && fine && !still) {
    let raf = 0;
    let px = 0; let py = 0;
    const apply = () => {
      raf = 0;
      map.style.setProperty('--tx', `${(22 - py * 14).toFixed(2)}deg`);
      map.style.setProperty('--ty', `${(px * 12).toFixed(2)}deg`);
    };
    map.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = map.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width - 0.5;
      py = (e.clientY - r.top) / r.height - 0.5;
      map.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`);
      map.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`);
      map.classList.add('is-hover');
      if (!raf) raf = requestAnimationFrame(apply);
    });
    map.addEventListener('pointerleave', () => {
      map.classList.remove('is-hover');
      map.style.removeProperty('--tx');
      map.style.removeProperty('--ty');
    });
  }

  // Entrada: provincias, rutas y banderas en secuencia (transiciones CSS con
  // retardo por elemento: --i). Se activa una sola vez al entrar en pantalla.
  map.querySelectorAll('.map__provs > *, .route, .pin').forEach((el, i) => el.style.setProperty('--i', i));
  const io = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    map.classList.add('is-in');
    setTimeout(() => map.classList.add('is-settled'), 2200); // después de la entrada, sin retardos
    io.disconnect();
  }, { threshold: 0.25 });
  io.observe(map);
}
