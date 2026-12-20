/* =============================================================================
   CIERRE · para quién es, preguntas frecuentes, cupos, CTA final y footer
   ========================================================================== */
import { paraQuien, faq, cupos, cierre, contacto, sedes, nav } from '../content.js?v=202612201620';
import { waLink } from './render.js?v=202612201620';

const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const activas = () => sedes.filter((s) => s.estado !== 'pronto' && s.whatsapp);

/** Nombre del mes ('auto' = mes actual) */
export function monthName(mes) {
  const m = mes === 'auto' ? new Date().toLocaleString('es-AR', { month: 'long' }) : String(mes);
  return m.charAt(0).toUpperCase() + m.slice(1);
}

/** Cierre real de la reserva: fin del mes actual o la fecha fija de content.js */
function deadline(now) {
  if (!cupos.cierre) return null;
  if (cupos.cierre === 'fin-de-mes') return new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const d = new Date(cupos.cierre);
  return Number.isNaN(d.getTime()) || d <= now ? null : d;
}

/* ---------------------------------------------------------------------------
   Para quién es / no es
   ------------------------------------------------------------------------ */
function renderFit() {
  const grid = document.querySelector('[data-fit]');
  if (!grid) return;
  const col = (d, yes) => `
    <article class="fit__col fit__col--${yes ? 'yes' : 'no'}">
      <h3 class="fit__title">${esc(d.titulo)}</h3>
      <ul class="fit__list">
        ${d.items.map((it) => `<li><span class="fit__mark" aria-hidden="true">${icon(yes ? 'check' : 'x')}</span><span>${esc(it)}</span></li>`).join('')}
      </ul>
    </article>`;
  grid.innerHTML = col(paraQuien.si, true) + col(paraQuien.no, false);
}

/* ---------------------------------------------------------------------------
   Preguntas frecuentes (acordeón accesible: botón + región)
   ------------------------------------------------------------------------ */
function renderFaq() {
  const list = document.querySelector('[data-faq]');
  if (!list) return;
  list.innerHTML = faq.items.map((q, i) => {
    const pend = q.pendiente || !q.respuesta;
    return `
      <div class="qa${pend ? ' qa--pending' : ''}">
        <h3 class="qa__h">
          <button type="button" class="qa__btn" id="qa-b-${i}" aria-expanded="false" aria-controls="qa-p-${i}">
            <span class="qa__q">${esc(q.pregunta)}</span>
            <span class="qa__icon" aria-hidden="true"></span>
          </button>
        </h3>
        <div class="qa__panel" id="qa-p-${i}" role="region" aria-labelledby="qa-b-${i}">
          <div class="qa__inner">
            ${pend
              ? '<p class="qa__a"><span class="work__pending qa__pending">Respuesta pendiente</span> Esta respuesta la completa el equipo de Furor.</p>'
              : `<p class="qa__a">${esc(q.respuesta)}</p>`}
          </div>
        </div>
      </div>`;
  }).join('');
}

export function initFaq() {
  const list = document.querySelector('[data-faq]');
  if (!list) return;
  const panels = list.querySelectorAll('.qa__panel');
  panels.forEach((p) => { p.inert = true; }); // cerradas: fuera del orden de tabulación
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.qa__btn');
    if (!btn) return;
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    const qa = btn.closest('.qa');
    qa.classList.toggle('is-open', open);
    qa.querySelector('.qa__panel').inert = !open;
    // Al terminar de abrir/cerrar, recalcular posiciones de las animaciones
    setTimeout(() => window.ScrollTrigger?.refresh(), 450);
  });
}

/* ---------------------------------------------------------------------------
   Cupos del mes
   ------------------------------------------------------------------------ */
function renderSlots() {
  const box = document.querySelector('[data-slots]');
  if (!box) return;
  const now = new Date();
  const ref = cupos.mes === 'siguiente' ? new Date(now.getFullYear(), now.getMonth() + 1, 1) : now;
  const mes = cupos.mes === 'siguiente' ? monthName(ref.toLocaleString('es-AR', { month: 'long' })) : monthName(cupos.mes);
  // Año visible ('auto' = el del mes del cupo), para que nunca quede una fecha vieja
  const anio = !cupos.anio || cupos.anio === 'auto' ? ref.getFullYear() : cupos.anio;
  const limite = deadline(now);
  const total = Number(cupos.total) || 0;
  const libres = Math.max(0, Math.min(Number(cupos.disponibles) || 0, total));
  const pend = !!cupos.pendiente;
  const abierta = !pend && total === 0; // sin números: agenda abierta, sin contador
  const espera = !pend && !abierta && libres === 0;

  let status;
  let bar;
  if (pend) {
    status = '<span class="slots__status slots__status--pending">Dato pendiente</span>';
    bar = '<div class="slots__bar slots__bar--pending" aria-hidden="true"></div>';
  } else if (abierta) {
    status = '<span class="slots__status slots__status--open">Agenda abierta</span>';
    bar = '';
  } else if (espera) {
    status = '<span class="slots__status slots__status--wait">Lista de espera</span>';
    bar = '<div class="slots__bar" aria-hidden="true"><span class="slots__fill" style="--p:1"></span></div>';
  } else {
    status = `<span class="slots__status">Quedan <strong>${libres}</strong> de ${total}</span>`;
    bar = `<div class="slots__bar" role="progressbar" aria-label="Cupos ocupados" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${total - libres}">
      ${Array.from({ length: total }, (_, i) => `<span class="slots__seg${i < total - libres ? ' is-taken' : ''}"></span>`).join('')}
    </div>`;
  }

  box.className = `slots__card${espera ? ' is-wait' : ''}${pend ? ' is-pending' : ''}`;
  box.innerHTML = `
    <div class="slots__info">
      <p class="slots__kicker">${icon('clock')}Cupos · ${esc(mes)} ${anio}</p>
      <h2 class="slots__title" id="cupos-title">${espera ? 'Lista de espera' : `Cupos de <span class="accent">${esc(mes)}</span>`}</h2>
      <p class="slots__text">${esc(espera ? cupos.textoEspera : cupos.texto)}</p>
    </div>
    <div class="slots__meter">
      ${limite && !espera ? `
      <div class="slots__clock" data-clock="${limite.getTime()}" role="timer" aria-label="Tiempo para reservar">
        <p class="slots__clock-label">La reserva de ${esc(mes.toLowerCase())} cierra en</p>
        <div class="slots__clock-grid">
          ${[['d', 'días'], ['h', 'horas'], ['m', 'min'], ['s', 'seg']].map(([u, l]) => `<span class="slots__unit"><b data-u="${u}">00</b><small>${l}</small></span>`).join('')}
        </div>
      </div>` : ''}
      ${status}
      ${bar}
      <a class="btn btn--ink btn--sm" href="${waLink()}" target="_blank" rel="noopener">
        <span>${espera ? 'Sumarme a la lista de espera' : 'Reservar mi lugar'}</span>
        <span class="btn__arrow" aria-hidden="true">${icon('arrow-up-right')}</span>
      </a>
    </div>`;
}

/* ---------------------------------------------------------------------------
   CTA final (botones por sede) y footer
   ------------------------------------------------------------------------ */
function renderFinale() {
  const list = document.querySelector('[data-finale-sedes]');
  if (list) {
    list.innerHTML = activas().map((s) => `
      <li><a class="finale__sede" href="${waLink(s.id)}" target="_blank" rel="noopener">
        <svg class="finale__flag" viewBox="0 0 30 20" aria-hidden="true"><use href="#flag-ar"/></svg>
        <span>${esc(s.nombre)}</span>${icon('arrow-up-right')}
      </a></li>`).join('');
  }

  const links = document.querySelector('[data-footer-links]');
  if (links) links.innerHTML = nav.links.map((l) => `<li><a class="link" href="#${esc(l.id)}">${esc(l.label)}</a></li>`).join('');

  const ig = document.querySelector('[data-footer-ig]');
  if (ig) {
    ig.innerHTML = sedes.filter((s) => s.instagram).map((s) => `
      <li><a class="link" href="https://www.instagram.com/${esc(s.instagram)}/" target="_blank" rel="noopener">@${esc(s.instagram)}</a> <small>${esc(s.nombre)}</small></li>`).join('');
  }

  document.querySelectorAll('[data-email]').forEach((a) => { a.href = `mailto:${contacto.email}`; });
  // Mínimo 2027: la web ya presenta la temporada 2027
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = Math.max(2027, new Date().getFullYear()); });
}

export function renderClosing() {
  renderFit();
  renderFaq();
  renderSlots();
  renderFinale();
}

/* ---------------------------------------------------------------------------
   Animaciones: barra de cupos y botón magnético
   ------------------------------------------------------------------------ */
export function initSlots() {
  const box = document.querySelector('[data-slots]');
  if (!box) return;
  const io = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    box.classList.add('is-in');
    io.disconnect();
  }, { threshold: 0.4 });
  io.observe(box);

  // Reloj de la reserva: un tick por segundo; al llegar a cero se rearma
  // con el período siguiente (si el cierre es 'fin-de-mes')
  const pad = (n) => String(n).padStart(2, '0');
  let clock = null;
  let units = {};
  const bind = () => {
    clock = box.querySelector('[data-clock]');
    units = clock ? Object.fromEntries([...clock.querySelectorAll('[data-u]')].map((el) => [el.dataset.u, el])) : {};
  };
  const tick = () => {
    if (!clock) return;
    let t = Math.max(0, Math.floor((Number(clock.dataset.clock) - Date.now()) / 1000));
    if (t === 0) { renderSlots(); box.classList.add('is-in'); bind(); return; }
    const d = Math.floor(t / 86400); t %= 86400;
    const v = { d, h: Math.floor(t / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 };
    for (const k in v) if (units[k] && units[k].textContent !== pad(v[k])) units[k].textContent = pad(v[k]);
  };
  bind(); tick();
  setInterval(tick, 1000);
}

/** El botón se acerca al cursor cuando pasa cerca (solo mouse) */
export function initMagnetic() {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || still || !window.gsap) return;
  const { gsap } = window;
  document.querySelectorAll('[data-magnetic]').forEach((wrap) => {
    const target = wrap.firstElementChild;
    const xTo = gsap.quickTo(target, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(target, 'y', { duration: 0.5, ease: 'power3.out' });
    wrap.addEventListener('pointermove', (e) => {
      const r = wrap.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.35);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.45);
    });
    wrap.addEventListener('pointerleave', () => {
      gsap.to(target, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)', overwrite: true });
    });
  });
}
