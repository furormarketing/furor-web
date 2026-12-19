/* =============================================================================
   EFECTOS · marquee, contadores, relieve de cards y fondo que cambia de color
   ========================================================================== */
import { reduceMotion } from './motion.js';

const { gsap, ScrollTrigger } = window;

/* ---------------------------------------------------------------------------
   Marquee infinito: va más lento con el mouse encima
   ------------------------------------------------------------------------ */
export function initMarquee() {
  document.querySelectorAll('[data-marquee]').forEach((viewport) => {
    const track = viewport.querySelector('[data-marquee-track]');
    if (!track || reduceMotion) return;
    // Recorre exactamente un grupo (la mitad del track) y vuelve a empezar
    const tween = gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    const speed = (v) => gsap.to(tween, { timeScale: v, duration: 0.8, ease: 'power2.out', overwrite: true });
    viewport.addEventListener('pointerenter', () => speed(0.25));
    viewport.addEventListener('pointerleave', () => speed(1));
    // Fuera de pantalla no gasta CPU
    ScrollTrigger.create({ trigger: viewport, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? tween.play() : tween.pause()) });
  });
}

/* ---------------------------------------------------------------------------
   Contadores: suben de 0 al valor cuando entran en pantalla
   ------------------------------------------------------------------------ */
export function initCounters() {
  if (reduceMotion) return;
  document.querySelectorAll('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    if (!Number.isFinite(end)) return;
    const state = { v: 0 };
    const fmt = (v) => Math.round(v).toLocaleString('es-AR');
    el.textContent = fmt(0);
    gsap.to(state, {
      v: end,
      duration: 2.2,
      ease: 'expo.out',
      onUpdate: () => { el.textContent = fmt(state.v); },
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });
}

/* ---------------------------------------------------------------------------
   Cards con relieve: tilt 3D (máx. 6°), elevación y brillo que sigue al cursor
   ------------------------------------------------------------------------ */
export function initTilt() {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!fine || reduceMotion) return;
  const MAX = 6;
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    let raf = 0;
    card.addEventListener('pointermove', (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        card.style.setProperty('--ry', `${((px - 0.5) * 2 * MAX).toFixed(2)}deg`);
        card.style.setProperty('--rx', `${((0.5 - py) * 2 * MAX).toFixed(2)}deg`);
      });
    });
    card.addEventListener('pointerenter', () => card.classList.add('is-tilting'));
    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(raf);
      card.classList.remove('is-tilting');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
}

/* ---------------------------------------------------------------------------
   Fondo del lienzo que se interpola al scrollear (sin cortes planos)
   Uso: <section data-bg="#0F2E22"> → el lienzo pasa a ese color al entrar
   y vuelve al crema al salir.
   ------------------------------------------------------------------------ */
export function initBackgrounds() {
  const canvas = document.querySelector('.canvas');
  if (!canvas) return;
  const base = getComputedStyle(document.documentElement).getPropertyValue('--cream').trim() || '#F4F3EE';
  // Paso intermedio verde (si no, la mezcla directa crema → verde se ve gris)
  const MID = '#A7C4B2';
  const scrub = reduceMotion ? true : 0.5;

  document.querySelectorAll('[data-bg]').forEach((section) => {
    const color = section.dataset.bg;
    // --canvas-bg: color del lienzo · --dark (0 → 1) lo usan los textos que quedan visibles durante el cambio
    gsap.timeline({ scrollTrigger: { trigger: section, start: section.dataset.bgStart || 'top 85%', end: section.dataset.bgEnd || 'top 25%', scrub } })
      .fromTo(canvas, { '--canvas-bg': base, '--dark': 0 }, { '--canvas-bg': MID, '--dark': 0.5, ease: 'none', immediateRender: false })
      .to(canvas, { '--canvas-bg': color, '--dark': 1, ease: 'none' });
    gsap.timeline({ scrollTrigger: { trigger: section, start: 'bottom 70%', end: 'bottom 25%', scrub } })
      .fromTo(canvas, { '--canvas-bg': color, '--dark': 1 }, { '--canvas-bg': MID, '--dark': 0.5, ease: 'none', immediateRender: false })
      .to(canvas, { '--canvas-bg': base, '--dark': 0, ease: 'none' });
  });
}
