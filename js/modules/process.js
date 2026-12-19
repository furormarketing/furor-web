/* =============================================================================
   EL SISTEMA FUROR · pasos que avanzan con el scroll
   Desktop (≥1024 px): la sección es alta y su contenido queda fijo (sticky).
   El avance del scroll define el paso activo: número 01→08, línea de
   progreso que se llena y crossfade del dibujo.
   Mobile: timeline vertical; cada paso entra con reveal y la línea se llena.
   ========================================================================== */
import { reduceMotion, lenis } from './motion.js';

const { gsap, ScrollTrigger } = window;
const pad = (n) => String(n).padStart(2, '0');

export function initProcess() {
  const section = document.querySelector('.process');
  if (!section) return;
  const steps = [...section.querySelectorAll('.step')];
  const slides = [...section.querySelectorAll('[data-slide]')];
  const num = section.querySelector('[data-process-num]');
  const fill = section.querySelector('[data-process-fill]');
  const total = steps.length;
  let current = 0;

  const setActive = (i, direction = 1) => {
    if (i === current) return;
    const prev = current;
    current = i;
    steps.forEach((s, k) => {
      s.classList.toggle('is-active', k === i);
      s.classList.toggle('is-done', k < i);
    });
    // Crossfade del dibujo
    slides[prev]?.classList.remove('is-active');
    slides[i]?.classList.add('is-active');
    // Número: el viejo sale y el nuevo entra desde abajo (o arriba si se vuelve)
    if (reduceMotion) { num.textContent = pad(i + 1); return; }
    gsap.timeline()
      .to(num, { yPercent: -100 * direction, opacity: 0, duration: 0.25, ease: 'power2.in' })
      .add(() => { num.textContent = pad(i + 1); })
      .fromTo(num, { yPercent: 100 * direction, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.55, ease: 'expo.out' });
  };

  const mm = gsap.matchMedia();

  // Desktop: sticky + paso según el progreso
  mm.add('(min-width: 1024px)', () => {
    section.classList.add('is-sticky');
    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const p = self.progress;
        gsap.set(fill, { scaleY: p });
        setActive(Math.min(total - 1, Math.floor(p * total)), self.direction);
      },
    });
    // Clic en un paso: baja hasta ese tramo del scroll
    const onClick = (e) => {
      const li = e.target.closest('.step');
      if (!li) return;
      const i = Number(li.dataset.step);
      const y = st.start + ((i + 0.5) / total) * (st.end - st.start);
      if (lenis) lenis.scrollTo(y, { duration: 1.2 });
      else window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    section.addEventListener('click', onClick);
    return () => {
      section.classList.remove('is-sticky');
      section.removeEventListener('click', onClick);
      gsap.set(fill, { clearProps: 'transform' });
    };
  });

  // Mobile / tablet: timeline vertical con reveal por paso
  mm.add('(max-width: 1023px)', () => {
    steps.forEach((s) => s.classList.add('is-active'));
    if (reduceMotion) { gsap.set(fill, { scaleY: 1 }); return; }
    gsap.fromTo(fill, { scaleY: 0 }, {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: { trigger: section.querySelector('.process__steps'), start: 'top 70%', end: 'bottom 70%', scrub: 0.4 },
    });
    steps.forEach((s) => {
      gsap.fromTo(s, { opacity: 0, y: 40, filter: 'blur(6px)' }, {
        opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out', clearProps: 'filter',
        scrollTrigger: { trigger: s, start: 'top 85%', once: true },
      });
    });
    return () => { steps.forEach((s, k) => s.classList.toggle('is-active', k === current)); };
  });
}
