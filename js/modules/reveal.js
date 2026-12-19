/* =============================================================================
   REVEAL · sistema global de entradas al hacer scroll
   - [data-split]         títulos: las palabras suben desde abajo de una máscara
   - [data-reveal]        elemento suelto: opacity + y 40 + blur 6 → 0
   - [data-reveal-group]  sus hijos entran escalonados (stagger 0.08)
   ========================================================================== */
import { splitWords } from './render.js';
import { reduceMotion } from './motion.js';

const { gsap } = window;

export function initReveal(root = document) {
  if (reduceMotion) return;

  root.querySelectorAll('[data-split]').forEach((el) => {
    const words = splitWords(el, { mask: true });
    gsap.set(el, { opacity: 1 });
    gsap.fromTo(words, { yPercent: 110 }, {
      yPercent: 0,
      duration: 1.1,
      stagger: 0.06,
      ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });

  const from = { opacity: 0, y: 40, filter: 'blur(6px)' };
  const to = { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out', clearProps: 'filter' };

  root.querySelectorAll('[data-reveal]').forEach((el) => {
    gsap.fromTo(el, from, { ...to, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  root.querySelectorAll('[data-reveal-group]').forEach((group) => {
    gsap.fromTo([...group.children], from, {
      ...to,
      stagger: 0.08,
      scrollTrigger: { trigger: group, start: 'top 85%', once: true },
    });
  });
}
