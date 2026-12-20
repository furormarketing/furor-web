/* =============================================================================
   RENDER · vuelca content.js en el HTML
   - [data-c="ruta.al.texto"]      → textContent
   - [data-c-alt="ruta"]           → atributo alt
   - [data-wa] / [data-wa="salta"] → link de WhatsApp con mensaje precargado
   ========================================================================== */
import * as content from '../content.js?v=202612201620';

const get = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), content);
const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Link de wa.me con +54 9 y el mensaje de la web */
export function waLink(sedeId = content.whatsapp.sedePorDefecto) {
  const sede = content.sedes.find((s) => s.id === sedeId) || content.sedes[0];
  const numero = `549${String(sede.whatsapp).replace(/\D/g, '')}`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(content.whatsapp.mensaje)}`;
}

export function render() {
  // Textos simples
  document.querySelectorAll('[data-c]').forEach((el) => {
    const v = get(el.dataset.c);
    // Solo si cambia: reescribir el mismo texto crea nodos nuevos y retrasa el LCP
    if (typeof v === 'string' && el.textContent.trim() !== v) el.textContent = v;
  });
  document.querySelectorAll('[data-c-alt]').forEach((el) => {
    const v = get(el.dataset.cAlt);
    if (typeof v === 'string') el.alt = v;
  });

  // Línea de acento del titular (con el cuadradito del ícono intercalado)
  const accent = document.querySelector('[data-hero-accent]');
  if (accent && Array.isArray(content.hero.acento)) {
    const html = content.hero.acento
      .map((p) => (typeof p === 'string' ? esc(p) : `<span class="icon-tile" aria-hidden="true">${icon(p.icono)}</span>`))
      .join(' '); // el ícono es decorativo: se lee "mensajes & ventas"
    // Si el HTML ya trae el mismo texto (caso normal), no se toca: mejor LCP
    const norm = (t) => t.replace(/\s+/g, ' ').trim();
    const wanted = content.hero.acento.filter((p) => typeof p === 'string').join(' ');
    if (norm(accent.textContent) !== norm(wanted)) accent.innerHTML = html;
  }

  // Links de la navbar (desktop) y del menú mobile
  const navList = document.querySelector('[data-nav-list]');
  if (navList) {
    navList.innerHTML = content.nav.links
      .map((l) => `<li><a href="#${l.id}" data-spy="${l.id}">${esc(l.label)}</a></li>`)
      .join('');
  }
  const menuList = document.querySelector('[data-menu-list]');
  if (menuList) {
    menuList.innerHTML = content.nav.links
      .map((l, i) => `<li class="menu__item"><a href="#${l.id}"><small>${String(i + 1).padStart(2, '0')}</small><span>${esc(l.label)}</span></a></li>`)
      .join('');
  }

  // Chips de plataformas del hero
  const chips = document.querySelector('[data-chips]');
  if (chips) {
    chips.innerHTML = content.hero.plataformas
      .map((p) => `<li class="hero__chip"><span class="hero__chip-par"><span class="chip"><span class="chip__icon">${icon(p.id)}</span><span class="chip__label">${esc(p.label)}</span></span></span></li>`)
      .join('');
  }

  // WhatsApp
  document.querySelectorAll('[data-wa]').forEach((a) => {
    a.href = waLink(a.dataset.wa || undefined);
  });
}

/**
 * Parte el texto de un elemento en palabras (.word > .word__inner) para
 * animarlas una por una.
 * - Los spans de texto (ej.: .accent) se parten también, conservando su clase.
 * - Otros elementos (ej.: el cuadradito del ícono) cuentan como una palabra.
 * - mask: true → cada palabra recorta su contenido (efecto "sube desde abajo").
 */
export function splitWords(el, { mask = false } = {}) {
  const frag = document.createDocumentFragment();
  const wrap = (node) => {
    const w = document.createElement('span');
    w.className = mask ? 'word word--mask' : 'word';
    const inner = document.createElement('span');
    inner.className = 'word__inner';
    inner.appendChild(node);
    w.appendChild(inner);
    return w;
  };
  const splitText = (text, makeNode) => {
    text.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(' '));
      else frag.appendChild(wrap(makeNode(part)));
    });
  };
  [...el.childNodes].forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      splitText(node.textContent, (t) => document.createTextNode(t));
    } else if (node.nodeType === Node.ELEMENT_NODE && node.children.length === 0 && !node.classList.contains('icon-tile')) {
      splitText(node.textContent, (t) => { const c = node.cloneNode(false); c.textContent = t; return c; });
    } else {
      frag.appendChild(wrap(node));
    }
  });
  el.replaceChildren(frag);
  return [...el.querySelectorAll('.word__inner')];
}
