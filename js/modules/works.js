/* =============================================================================
   TRABAJOS · filtros con animación FLIP, reels que se reproducen y lightbox
   ========================================================================== */
import { trabajos } from '../content.js';
import { workMedia, workTitle } from './sections.js';
import { reduceMotion, stopScroll, startScroll } from './motion.js';

const { gsap, ScrollTrigger } = window;
const TIPO = { reel: 'Reel', placa: 'Placa', resultado: 'Resultado' };

export function initWorks() {
  const section = document.querySelector('.works');
  if (!section) return;
  const grid = section.querySelector('[data-works]');
  const items = [...grid.querySelectorAll('.work')];
  const buttons = [...section.querySelectorAll('[data-filter]')];
  const empty = section.querySelector('[data-works-empty]');
  const status = section.querySelector('[data-works-status]');

  initFilters({ grid, items, buttons, empty, status });
  initVideos(items);
  initLightbox(items);
}

/* ---------------------------------------------------------------------------
   Filtros + FLIP (First, Last, Invert, Play)
   ------------------------------------------------------------------------ */
function initFilters({ items, buttons, empty, status }) {
  let busy = false;

  const apply = (filter) => {
    if (busy) return;
    const match = (el) => filter === '*' || el.dataset.rubro === filter;
    const leaving = items.filter((el) => !el.hidden && !match(el));
    const entering = items.filter((el) => el.hidden && match(el));
    const staying = items.filter((el) => !el.hidden && match(el));
    const shown = items.filter(match);

    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    status.textContent = shown.length
      ? `${shown.length} ${shown.length === 1 ? 'pieza' : 'piezas'}${filter === '*' ? '' : ` de ${filter}`}`
      : `No hay piezas de ${filter}`;

    const swap = () => {
      // First: dónde están ahora las que se quedan
      const first = new Map(staying.map((el) => [el, el.getBoundingClientRect()]));
      // Cambio de layout
      leaving.forEach((el) => { el.hidden = true; });
      entering.forEach((el) => { el.hidden = false; });
      empty.hidden = shown.length > 0;
      if (reduceMotion) { ScrollTrigger.refresh(); return; }
      // Last + Invert + Play
      staying.forEach((el) => {
        const a = first.get(el);
        const b = el.getBoundingClientRect();
        gsap.fromTo(el, { x: a.left - b.left, y: a.top - b.top }, { x: 0, y: 0, duration: 0.8, ease: 'expo.inOut' });
      });
      gsap.fromTo(entering,
        { opacity: 0, scale: 0.92, filter: 'blur(6px)' },
        { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.7, ease: 'expo.out', stagger: 0.05, delay: 0.15, clearProps: 'filter,scale' });
      gsap.delayedCall(0.9, () => { busy = false; ScrollTrigger.refresh(); });
    };

    if (reduceMotion || !leaving.length) { busy = !reduceMotion; swap(); return; }
    busy = true;
    gsap.to(leaving, { opacity: 0, scale: 0.92, duration: 0.25, ease: 'power2.in', onComplete: () => {
      gsap.set(leaving, { clearProps: 'opacity,scale' });
      swap();
    } });
  };

  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.filter)));
}

/* ---------------------------------------------------------------------------
   Reels: se reproducen con hover (desktop) o al entrar en pantalla (mobile)
   ------------------------------------------------------------------------ */
function initVideos(items) {
  const reels = items.map((el) => ({ el, video: el.querySelector('video[data-src]') })).filter((r) => r.video);
  if (!reels.length) return;
  const load = (v) => { if (!v.src) v.src = v.dataset.src; };
  const play = (v) => { if (reduceMotion) return; load(v); v.play().catch(() => {}); };
  const pause = (v) => v.pause();

  const hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hover) {
    reels.forEach(({ el, video }) => {
      el.addEventListener('pointerenter', () => play(video));
      el.addEventListener('pointerleave', () => pause(video));
    });
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? play(e.target) : pause(e.target)));
    }, { threshold: 0.6 });
    reels.forEach(({ video }) => io.observe(video));
  }
}

/* ---------------------------------------------------------------------------
   Lightbox: navegación con teclado (← → Esc) y swipe
   ------------------------------------------------------------------------ */
function initLightbox(items) {
  const lb = document.querySelector('[data-lightbox]');
  if (!lb) return;
  const $ = (s) => lb.querySelector(s);
  const stage = $('[data-lb-stage]');
  let list = [];
  let pos = 0;

  const show = (p, dir = 0) => {
    pos = (p + list.length) % list.length;
    const i = Number(list[pos].dataset.work);
    const w = trabajos.items[i];
    $('[data-lb-tag]').textContent = TIPO[w.tipo];
    $('[data-lb-title]').textContent = workTitle(w);
    $('[data-lb-desc]').textContent = w.descripcion || (w.pendiente ? 'Material pendiente de carga.' : '');
    $('[data-lb-count]').textContent = `${pos + 1} / ${list.length}`;
    stage.querySelector('video')?.pause();
    stage.className = `lightbox__stage lightbox__stage--${w.tipo}`;
    stage.innerHTML = workMedia(w, { large: true });
    if (dir && !reduceMotion) {
      gsap.fromTo(stage.firstElementChild, { x: 60 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
    }
    const multi = list.length > 1;
    $('[data-lb-prev]').hidden = !multi;
    $('[data-lb-next]').hidden = !multi;
  };

  const open = (li) => {
    list = items.filter((el) => !el.hidden);
    show(list.indexOf(li));
    lb.showModal();
    stopScroll();
  };
  const close = () => lb.close();

  items.forEach((li) => li.querySelector('.work__btn').addEventListener('click', () => open(li)));
  $('[data-lb-close]').addEventListener('click', close);
  $('[data-lb-prev]').addEventListener('click', () => show(pos - 1, -1));
  $('[data-lb-next]').addEventListener('click', () => show(pos + 1, 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(pos - 1, -1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(pos + 1, 1); }
  });
  lb.addEventListener('close', () => {
    stage.querySelector('video')?.pause();
    stage.innerHTML = '';
    startScroll();
  });

  // Swipe (touch)
  let x0 = null;
  stage.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') x0 = e.clientX; });
  stage.addEventListener('pointerup', (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) show(pos + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  stage.addEventListener('pointercancel', () => { x0 = null; });
}
