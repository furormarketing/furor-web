/* =============================================================================
   TESTIMONIOS · carrusel
   - Scroll nativo con snap (swipe en mobile), arrastre con mouse en desktop
   - Flechas, teclado (← →) y autoplay lento que se pausa con hover, foco,
     arrastre, pestaña oculta o fuera de pantalla. Botón de pausa visible.
   - Solo testimonios reales: los que faltan se ven como "Testimonio pendiente"
   ========================================================================== */
import { testimonios, sedes } from '../content.js?v=202612201620';
import { reduceMotion } from './motion.js?v=202612201620';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const DELAY = 6500;

function card(t, i, total) {
  const aria = `aria-roledescription="diapositiva" aria-label="${i + 1} de ${total}"`;
  if (t.pendiente || !t.texto) {
    return `
      <li class="tm tm--pending" ${aria}>
        <div class="tm__card">
          <span class="tm__mark" aria-hidden="true">“</span>
          <span class="work__pending tm__pending">Testimonio pendiente</span>
          <div class="tm__lines" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
          <p class="tm__note">Acá va el testimonio real de un cliente, con su permiso.</p>
          <div class="tm__who" aria-hidden="true">
            <span class="tm__avatar"></span>
            <span class="tm__meta"><span class="tm__line"></span><span class="tm__line tm__line--short"></span></span>
          </div>
        </div>
      </li>`;
  }
  const sede = sedes.find((s) => s.id === t.sede);
  const meta = [t.negocio, t.rubro, sede?.nombre].filter(Boolean).map(esc).join(' · ');
  const initials = String(t.nombre || '').split(' ').map((w) => w[0]).slice(0, 2).join('');
  return `
    <li class="tm" ${aria}>
      <figure class="tm__card">
        <span class="tm__mark" aria-hidden="true">“</span>
        <blockquote class="tm__text"><p>${esc(t.texto)}</p></blockquote>
        <figcaption class="tm__who">
          ${t.foto
            ? `<img class="tm__avatar" src="${esc(t.foto)}" alt="" loading="lazy" decoding="async" width="48" height="48">`
            : `<span class="tm__avatar tm__avatar--initials" aria-hidden="true">${esc(initials)}</span>`}
          <span class="tm__meta"><strong>${esc(t.nombre)}</strong>${meta ? `<span>${meta}</span>` : ''}</span>
        </figcaption>
      </figure>
    </li>`;
}

export function renderTestimonials() {
  const track = document.querySelector('[data-tm-track]');
  if (!track) return;
  const items = testimonios.items;
  track.innerHTML = items.map((t, i) => card(t, i, items.length)).join('');
}

export function initTestimonials() {
  const root = document.querySelector('[data-tm]');
  const track = document.querySelector('[data-tm-track]');
  if (!root || !track) return;
  const section = root.closest('section');
  const prev = section.querySelector('[data-tm-prev]');
  const next = section.querySelector('[data-tm-next]');
  const play = section.querySelector('[data-tm-play]');
  const count = section.querySelector('[data-tm-count]');
  const slides = [...track.children];
  if (!slides.length) return;

  /* ---- Posición ----
     Se navega por "paradas": cada tarjeta que puede quedar primera a la
     izquierda (con 3 visibles y 4 tarjetas hay 2 paradas). */
  const startPad = () => parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
  const maxScroll = () => track.scrollWidth - track.clientWidth;
  const stops = () => {
    const max = maxScroll();
    const list = [];
    slides.forEach((s) => {
      const x = Math.min(Math.max(s.offsetLeft - startPad(), 0), max);
      if (!list.length || x - list[list.length - 1] > 4) list.push(x);
    });
    return list;
  };
  const indexNow = () => {
    const list = stops();
    let best = 0;
    list.forEach((x, i) => { if (Math.abs(x - track.scrollLeft) < Math.abs(list[best] - track.scrollLeft)) best = i; });
    return best;
  };
  const goTo = (i) => {
    const list = stops();
    const n = (i + list.length) % list.length;
    track.scrollTo({ left: list[n], behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  let raf = 0;
  const update = () => {
    raf = 0;
    const list = stops();
    const i = indexNow();
    if (count) count.textContent = `${pad(i + 1)} / ${pad(list.length)}`;
    const single = list.length < 2; // entra todo: no hace falta navegar
    section.querySelector('.carousel__controls')?.classList.toggle('is-static', single);
  };
  track.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener('resize', () => { if (!raf) raf = requestAnimationFrame(update); });
  update();

  prev?.addEventListener('click', () => goTo(indexNow() - 1));
  next?.addEventListener('click', () => goTo(indexNow() + 1));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next?.click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev?.click(); }
  });

  /* ---- Arrastre con mouse (en touch ya es nativo) ---- */
  let drag = null;
  let moved = false;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, left: track.scrollLeft };
    moved = false;
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add('is-dragging'); }
    if (moved) track.scrollLeft = drag.left - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!drag) return;
    const wasMoved = moved;
    const from = drag.left;
    drag = null;
    track.classList.remove('is-dragging');
    if (wasMoved) {
      // Suelta: avanza o retrocede una parada según la dirección del arrastre
      const list = stops();
      const dir = track.scrollLeft > from ? 1 : -1;
      let i = list.findIndex((x) => x >= track.scrollLeft - 1);
      if (i < 0) i = list.length - 1;
      if (dir < 0 && list[i] > track.scrollLeft + 1) i -= 1;
      goTo(Math.max(0, Math.min(i, list.length - 1)));
    }
  });
  track.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  track.addEventListener('dragstart', (e) => e.preventDefault());

  /* ---- Autoplay lento ---- */
  let userPaused = reduceMotion; // con movimiento reducido arranca en pausa
  let hover = false;
  let focus = false;
  let visible = false;
  let timer = 0;
  const setPlayUI = () => {
    if (!play) return;
    play.setAttribute('aria-label', userPaused ? 'Reproducir el carrusel' : 'Pausar el carrusel');
    play.querySelector('use')?.setAttribute('href', userPaused ? '#i-play' : '#i-pause');
    play.classList.toggle('is-paused', userPaused);
  };
  const tick = () => {
    clearTimeout(timer);
    const running = !userPaused && !hover && !focus && !drag && visible && !document.hidden;
    root.classList.toggle('is-playing', running);
    if (running) timer = setTimeout(() => { goTo(indexNow() + 1); tick(); }, DELAY);
  };
  play?.addEventListener('click', () => { userPaused = !userPaused; setPlayUI(); tick(); });
  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; tick(); } });
  root.addEventListener('pointerleave', () => { hover = false; tick(); });
  root.addEventListener('focusin', () => { focus = true; tick(); });
  root.addEventListener('focusout', () => { focus = false; tick(); });
  track.addEventListener('touchstart', () => { userPaused = true; setPlayUI(); tick(); }, { passive: true }); // si el usuario toca, deja de moverse solo
  document.addEventListener('visibilitychange', tick);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; tick(); }, { threshold: 0.4 }).observe(root);
  setPlayUI();
}
