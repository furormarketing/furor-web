/* =============================================================================
   SECCIONES · arma el HTML de cada sección a partir de content.js
   (Fase 2: marquee, nosotros + números, servicios)
   ========================================================================== */
import { marquee, nosotros, numeros, servicios, sistema, trabajos, rubros, sedesSeccion, detras, testimonios, paraQuien, faq } from '../content.js?v=202612201620';
import { illustrations } from './illustrations.js?v=202612201620';

const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Títulos de sección: parte sans + parte en serif itálica verde */
const DATA = { nosotros, servicios, sistema, trabajos, sedes: sedesSeccion, detras, testimonios, paraQuien, faq };
function renderTitles() {
  document.querySelectorAll('[data-title]').forEach((el) => {
    const d = DATA[el.dataset.title];
    if (!d) return;
    el.innerHTML = `${esc(d.titulo)} <span class="accent">${esc(d.acento)}</span>`;
  });
}

/* ---------------------------------------------------------------------------
   Marquee
   ------------------------------------------------------------------------ */
function renderMarquee() {
  const track = document.querySelector('[data-marquee-track]');
  if (!track) return;
  const item = (it) => it.logo
    // Logo en un solo color (el del texto de la franja): la imagen da el tamaño
    // y se usa como máscara, así todos los logos quedan en la misma línea de color.
    ? `<li class="marquee__item marquee__item--logo"><span class="marquee__logo" style="--logo:url('${esc(new URL(it.logo, document.baseURI).href)}');--alto:${Number(it.alto) || 0.7}"><img src="${esc(it.logo)}" alt="${esc(it.nombre)}" loading="lazy" decoding="async"></span></li>`
    : `<li class="marquee__item"><span class="marquee__icon">${icon(it.icono || 'sparkles')}</span>${esc(it.nombre)}</li>`;
  const group = marquee.items.map(item).join('');
  // Dos copias para que el loop no tenga cortes; la segunda la ignoran los lectores
  track.innerHTML = `<ul class="marquee__group">${group}</ul><ul class="marquee__group" aria-hidden="true">${group}</ul>`;
}

/* ---------------------------------------------------------------------------
   Números
   ------------------------------------------------------------------------ */
export function yearsSince(dateStr) {
  const start = new Date(`${dateStr}T00:00:00`);
  const now = new Date();
  let y = now.getFullYear() - start.getFullYear();
  if (now.getMonth() < start.getMonth() || (now.getMonth() === start.getMonth() && now.getDate() < start.getDate())) y -= 1;
  return Math.max(y, 0);
}

function renderNumbers() {
  const list = document.querySelector('[data-numbers]');
  if (!list) return;
  list.innerHTML = numeros.items.map((n) => {
    const value = n.auto === 'anios' ? yearsSince(numeros.desde) : n.valor;
    const pending = n.pendiente || value == null;
    const shown = pending ? '' : Number(value).toLocaleString('es-AR');
    return `
      <li class="stat${pending ? ' stat--pending' : ''}">
        <p class="stat__value">
          ${pending
            ? '<span class="stat__pending">Dato pendiente</span>'
            : `${n.prefijo ? `<span class="stat__affix">${esc(n.prefijo)}</span>` : ''}<span class="stat__num" data-count="${value}">${shown}</span>${n.sufijo ? `<span class="stat__affix">${esc(n.sufijo)}</span>` : ''}`}
        </p>
        <p class="stat__label">${esc(n.label)}${n.nota ? `<small>${esc(n.nota)}</small>` : ''}</p>
      </li>`;
  }).join('');
}

/* ---------------------------------------------------------------------------
   Servicios (bento)
   ------------------------------------------------------------------------ */
function renderServices() {
  const grid = document.querySelector('[data-bento]');
  if (!grid) return;
  grid.innerHTML = servicios.items.map((s) => {
    const media = s.imagen
      ? `<img src="${esc(s.imagen)}" alt="" loading="lazy" decoding="async">`
      : (illustrations[s.ilustracion]?.() || '');
    return `
      <div class="bento__item bento__item--${s.tamano} bento__item--${s.id}">
        <article class="card card--${s.tamano}" data-tilt>
          <span class="card__glow" aria-hidden="true"></span>
          <div class="card__media" aria-hidden="true">${media}</div>
          <div class="card__body">
            <span class="card__icon">${icon(s.icono)}</span>
            <h3 class="card__title">${esc(s.titulo)}</h3>
            <p class="card__text">${esc(s.texto)}</p>
          </div>
        </article>
      </div>`;
  }).join('');
}

/* ---------------------------------------------------------------------------
   El Sistema Furor
   ------------------------------------------------------------------------ */
const pad = (n) => String(n).padStart(2, '0');
const visual = (p) => (p.imagen
  ? `<img src="${esc(p.imagen)}" alt="" loading="lazy" decoding="async">`
  : (illustrations[p.ilustracion]?.() || ''));

function renderSistema() {
  const steps = document.querySelector('[data-process-steps]');
  const stage = document.querySelector('[data-process-stage]');
  const total = document.querySelector('[data-process-total]');
  if (!steps) return;
  if (total) total.textContent = `/ ${pad(sistema.pasos.length)}`;
  steps.innerHTML = sistema.pasos.map((p, i) => `
    <li class="step${i === 0 ? ' is-active' : ''}" data-step="${i}">
      <span class="step__dot" aria-hidden="true"></span>
      <div class="step__head">
        <span class="step__num">${pad(i + 1)}</span>
        <h3 class="step__title">${esc(p.titulo)}</h3>
      </div>
      <div class="step__body"><p class="step__text">${esc(p.texto)}</p></div>
      <div class="step__media stage-slide stage-slide--${esc(p.ilustracion || 'foto')}" aria-hidden="true">${visual(p)}</div>
    </li>`).join('');
  if (stage) {
    stage.innerHTML = sistema.pasos.map((p, i) => `
      <div class="stage-slide stage-slide--${esc(p.ilustracion || 'foto')}${i === 0 ? ' is-active' : ''}" data-slide="${i}">${visual(p)}</div>`).join('');
  }
}

/* ---------------------------------------------------------------------------
   Trabajos
   ------------------------------------------------------------------------ */
const TIPO = { reel: 'Reel', placa: 'Placa', resultado: 'Resultado' };

/** Visual de una pieza (real o pendiente). `large` = versión del lightbox */
export function workMedia(w, { large = false } = {}) {
  const pend = `<span class="work__pending">${w.tipo === 'resultado' ? 'Captura pendiente' : `${TIPO[w.tipo]} pendiente`}</span>`;
  if (w.tipo === 'reel') {
    const screen = w.pendiente || !w.archivo
      ? `<div class="phone__screen phone__screen--empty"><span class="phone__play">${icon('play')}</span><span class="work__pending">Pendiente</span></div>`
      : `<div class="phone__screen"><video ${large ? `src="${esc(w.archivo)}" controls autoplay` : `data-src="${esc(w.archivo)}"`} muted loop playsinline preload="none"${w.poster ? ` poster="${esc(w.poster)}"` : ''}></video></div>`;
    // En la grilla el video carga recién al pasar el mouse / entrar en pantalla (data-src)
    return `<div class="phone">${screen}</div>`;
  }
  if (w.pendiente || !w.archivo) {
    return w.tipo === 'placa'
      ? `<div class="ph ph--placa"><span class="ph__shape"></span><span class="sk sk--white" style="--w:70%"></span><span class="sk sk--white" style="--w:48%"></span>${pend}</div>`
      : `<div class="ph ph--resultado"><div class="ph__rows">${[86, 64, 72, 40].map((x) => `<span><i class="sk sk--dark" style="--w:38%"></i><b style="--w:${x}%"></b></span>`).join('')}</div>${pend}</div>`;
  }
  return `<img src="${esc(w.archivo)}" alt="${esc(`${TIPO[w.tipo]}${w.cliente ? ` de ${w.cliente}` : ''}: ${w.descripcion || w.rubro}`)}" loading="lazy" decoding="async">`;
}

export function workTitle(w) {
  return w.pendiente ? `${TIPO[w.tipo]} · ${w.rubro}` : (w.cliente || w.rubro);
}

function renderTrabajos() {
  const filters = document.querySelector('[data-filters]');
  const grid = document.querySelector('[data-works]');
  if (!grid) return;
  if (filters) {
    filters.innerHTML = ['Todos', ...rubros].map((r, i) => `
      <button type="button" class="filter" data-filter="${esc(i === 0 ? '*' : r)}" aria-pressed="${i === 0}">${esc(r)}</button>`).join('');
  }
  grid.innerHTML = trabajos.items.map((w, i) => `
    <li class="work work--${w.tipo}${w.pendiente ? ' work--pending' : ''}" data-rubro="${esc(w.rubro)}" data-work="${i}">
      <button type="button" class="work__btn" data-cursor="view" aria-label="Ver ${esc(TIPO[w.tipo].toLowerCase())}: ${esc(workTitle(w))}${w.pendiente ? ' (pendiente)' : ''}">
        <span class="work__media">${workMedia(w)}</span>
      </button>
      <div class="work__meta">
        <span class="work__tag">${TIPO[w.tipo]}</span>
        <p class="work__title">${esc(workTitle(w))}</p>
        ${w.descripcion ? `<p class="work__desc">${esc(w.descripcion)}</p>` : (w.pendiente ? '<p class="work__desc">Material pendiente de carga</p>' : '')}
      </div>
    </li>`).join('');
}

export function renderSections() {
  renderTitles();
  renderMarquee();
  renderNumbers();
  renderServices();
  renderSistema();
  renderTrabajos();
}
