/* =============================================================================
   UI · cursor personalizado y modal de video
   ========================================================================== */
import { video } from '../content.js?v=202612201620';
import { reduceMotion, stopScroll, startScroll } from './motion.js?v=202612201620';

const { gsap } = window;

/* ---------------------------------------------------------------------------
   Cursor: punto verde + anillo. Crece sobre lo clickeable y muestra "Ver"
   sobre los elementos con data-cursor="view". Solo con mouse.
   ------------------------------------------------------------------------ */
export function initCursor() {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const el = document.querySelector('.cursor');
  if (!el || !fine || reduceMotion) return;

  document.documentElement.classList.add('has-cursor');
  const dot = el.querySelector('.cursor__dot');
  const ring = el.querySelector('.cursor__ring');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3.out' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3.out' });

  let shown = false;
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!shown) {
      gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
      shown = true;
    }
    el.classList.remove('is-hidden');
    dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
  }, { passive: true });

  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('a, button, [data-cursor]');
    el.classList.toggle('is-view', !!t && t.dataset.cursor === 'view');
    el.classList.toggle('is-hover', !!t && t.dataset.cursor !== 'view');
  });
  document.documentElement.addEventListener('pointerleave', () => el.classList.add('is-hidden'));
}

/* ---------------------------------------------------------------------------
   Modal "Ver cómo trabajamos"
   ------------------------------------------------------------------------ */
export function initVideoModal() {
  const modal = document.querySelector('[data-video-modal]');
  const body = modal?.querySelector('[data-video-body]');
  if (!modal || !body) return;

  const open = () => {
    if (video.src) {
      body.innerHTML = `<video controls autoplay playsinline preload="metadata" ${video.poster ? `poster="${video.poster}"` : ''} src="${video.src}"></video>`;
    } else {
      body.innerHTML = `<div class="modal__pending"><strong>Video en producción</strong><p>${video.pendiente}</p></div>`;
    }
    modal.showModal();
    stopScroll();
  };
  const close = () => modal.close();

  document.querySelectorAll('[data-video-open]').forEach((b) => b.addEventListener('click', open));
  modal.querySelector('[data-video-close]')?.addEventListener('click', close);
  // Clic afuera de la caja = cerrar
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  modal.addEventListener('close', () => {
    body.querySelector('video')?.pause();
    body.innerHTML = '';
    startScroll();
  });
}
