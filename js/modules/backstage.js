/* =============================================================================
   DETRÁS DE ESCENA · galería horizontal
   Desktop (≥1024): la sección queda fija y el scroll vertical mueve la tira
   hacia la izquierda (sticky + translateX con scrub).
   Mobile / movimiento reducido: tira nativa con swipe y snap.
   ========================================================================== */
import { detras } from '../content.js?v=202612201620';
import { reduceMotion } from './motion.js?v=202612201620';

const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function renderBackstage() {
  const track = document.querySelector('[data-backstage-track]');
  if (!track) return;
  track.innerHTML = detras.items.map((it, i) => {
    const media = it.imagen && !it.pendiente
      ? `<img src="${esc(it.imagen)}" alt="${esc(it.alt || it.epigrafe)}" loading="lazy" decoding="async">`
      : `<div class="shot__ph" aria-hidden="true"><span class="shot__icon">${icon(it.icono || 'camera')}</span><span class="work__pending">Foto pendiente</span></div>`;
    return `
      <li class="shot shot--${esc(it.forma || 'vertical')}">
        <figure>
          <div class="shot__media">${media}</div>
          <figcaption class="shot__cap"><span class="shot__num">${String(i + 1).padStart(2, '0')}</span><span class="shot__text">${esc(it.epigrafe)}</span></figcaption>
        </figure>
      </li>`;
  }).join('');
}

export function initBackstage() {
  const section = document.querySelector('.backstage');
  const viewport = document.querySelector('[data-backstage-viewport]');
  const track = document.querySelector('[data-backstage-track]');
  const fill = document.querySelector('[data-backstage-fill]');
  if (!section || !track || !window.gsap) return;
  const { gsap, ScrollTrigger } = window;

  // Barra de progreso también en mobile (scroll nativo)
  const onNative = () => {
    const max = viewport.scrollWidth - viewport.clientWidth;
    if (fill) fill.style.transform = `scaleX(${max > 0 ? viewport.scrollLeft / max : 0})`;
  };
  viewport.addEventListener('scroll', onNative, { passive: true });

  if (reduceMotion) return;
  const mm = gsap.matchMedia();

  mm.add('(min-width: 1024px)', () => {
    section.classList.add('is-pinned');
    const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
    // La sección mide: 1 pantalla + lo que tiene que recorrer la tira
    const setHeight = () => { section.style.height = `${window.innerHeight + distance()}px`; };
    setHeight();
    ScrollTrigger.addEventListener('refreshInit', setHeight);

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => { if (fill) fill.style.transform = `scaleX(${self.progress})`; },
      },
    });

    // Parallax suave de cada foto dentro de su marco
    const inner = track.querySelectorAll('.shot__media > *');
    const parallax = gsap.fromTo(inner, { xPercent: -6 }, {
      xPercent: 6,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
    });

    return () => {
      ScrollTrigger.removeEventListener('refreshInit', setHeight);
      tween.scrollTrigger?.kill(); tween.kill();
      parallax.scrollTrigger?.kill(); parallax.kill();
      gsap.set([track, ...inner], { clearProps: 'transform' });
      section.classList.remove('is-pinned');
      section.style.height = '';
    };
  });
}
