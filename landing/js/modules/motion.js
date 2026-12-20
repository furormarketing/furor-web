/* =============================================================================
   MOTION · sistema global de movimiento
   Lenis (smooth scroll) + ScrollTrigger, barra de progreso y scroll a anclas.
   ========================================================================== */
const { gsap, ScrollTrigger } = window;

export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export let lenis = null;

export function initMotion() {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'expo.out', duration: 0.9 });

  // Smooth scroll (desactivado si el usuario pide menos movimiento)
  if (!reduceMotion && window.Lenis) {
    // smoothWheel: false → la rueda usa el scroll nativo del navegador, que no se traba
    // aunque la página esté ocupada. Lenis queda para los saltos a anclas y para frenar el scroll.
    lenis = new window.Lenis({ smoothWheel: false, anchors: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Barra de progreso de lectura
  const bar = document.querySelector('.progress__bar');
  if (bar) {
    gsap.to(bar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: reduceMotion ? true : 0.3 },
    });
  }

  // Anclas internas con scroll suave
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const target = id === '#top' ? document.body : document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    scrollToTarget(target);
    // Accesibilidad: el foco acompaña al scroll
    if (target !== document.body) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
    history.replaceState(null, '', id === '#top' ? location.pathname : id);
  });
}

export function scrollToTarget(target) {
  const toTop = target === document.body;
  if (lenis) return lenis.scrollTo(toTop ? 0 : target, { duration: 1 });
  const behavior = reduceMotion ? 'auto' : 'smooth';
  if (toTop) window.scrollTo({ top: 0, behavior });
  else target.scrollIntoView({ behavior });
}

export const stopScroll = () => (lenis ? lenis.stop() : (document.documentElement.style.overflow = 'hidden'));
export const startScroll = () => (lenis ? lenis.start() : (document.documentElement.style.overflow = ''));
