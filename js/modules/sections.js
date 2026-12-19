/* =============================================================================
   SECCIONES · arma el HTML de cada sección a partir de content.js
   (Fase 2: marquee, nosotros + números, servicios)
   ========================================================================== */
import { marquee, nosotros, numeros, servicios } from '../content.js';
import { illustrations } from './illustrations.js';

const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Títulos de sección: parte sans + parte en serif itálica verde */
const DATA = { nosotros, servicios };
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
    ? `<li class="marquee__item marquee__item--logo"><img src="${esc(it.logo)}" alt="${esc(it.nombre)}" loading="lazy" decoding="async" height="40"></li>`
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

export function renderSections() {
  renderTitles();
  renderMarquee();
  renderNumbers();
  renderServices();
}
