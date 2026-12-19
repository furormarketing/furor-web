/* =============================================================================
   HERO · entrada animada, curva con chips flotantes y efectos de scroll
   Orden de entrada: badge → titular palabra por palabra → subtítulo → CTAs →
   curva que se dibuja + chips → foto que sube con clip-path.
   ========================================================================== */
import { splitWords } from './render.js';
import { reduceMotion } from './motion.js';

const { gsap, ScrollTrigger } = window;

// Posición de cada chip sobre la curva (0 = punta izquierda, 1 = derecha).
// El centro queda libre para que no tape el titular.
const CHIP_STOPS = [0.1, 0.22, 0.36, 0.8, 0.92];
// Cuánto se mueve cada chip con el mouse (efecto de profundidad)
const CHIP_DEPTH = [18, 10, 14, 22, 8];

export function initHero() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const q = (s) => hero.querySelector(s);
  const qa = (s) => [...hero.querySelectorAll(s)];
  const badge = q('[data-hero-badge]');
  const title = q('.hero__title');
  const sub = q('.hero__sub');
  const ctas = q('.hero__ctas');
  const chips = qa('.hero__chip');
  const curve = q('[data-curve]');
  const media = q('[data-hero-media]');
  const img = media?.querySelector('img');
  const picture = media?.querySelector('picture');

  const desktop = window.matchMedia('(min-width: 768px)');

  /* -------- Chips sobre la curva -------- */
  const placeChips = () => {
    if (!desktop.matches || !curve) {
      chips.forEach((c) => { c.style.removeProperty('--x'); c.style.removeProperty('--y'); });
      return;
    }
    const svg = curve.ownerSVGElement;
    const box = svg.getBoundingClientRect();
    const list = chips[0]?.parentElement.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    const len = curve.getTotalLength();
    chips.forEach((chip, i) => {
      const p = curve.getPointAtLength(len * CHIP_STOPS[i % CHIP_STOPS.length]);
      // Que ningún chip quede cortado contra el borde del lienzo
      const half = chip.offsetWidth / 2 + 16;
      const raw = box.left + (p.x / vb.width) * box.width - list.left;
      const x = Math.min(Math.max(raw, half - list.left + 8), window.innerWidth - list.left - half - 8);
      const y = box.top + (p.y / vb.height) * box.height - list.top;
      chip.style.setProperty('--x', `${x.toFixed(1)}px`);
      chip.style.setProperty('--y', `${y.toFixed(1)}px`);
    });
  };
  placeChips();
  window.addEventListener('resize', placeChips);
  document.fonts?.ready.then(placeChips);

  /* -------- Sin movimiento: todo visible y listo -------- */
  if (reduceMotion) {
    document.documentElement.classList.add('anim-ready');
    gsap.set([badge, title, ctas, chips, curve], { clearProps: 'opacity' });
    gsap.set(media, { clipPath: 'none' });
    return;
  }

  /* -------- Entrada -------- */
  const words = [...title.querySelectorAll('.hero__line')].flatMap(splitWords);
  gsap.set(title, { opacity: 1 });
  curve.setAttribute('pathLength', '1');
  gsap.set(curve, { strokeDasharray: 1, strokeDashoffset: 1, opacity: 1 });

  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.05 });
  document.documentElement.classList.add('anim-ready');

  tl.fromTo(badge, { y: 16, opacity: 0, filter: 'blur(6px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.9 })
    .fromTo(words,
      { yPercent: 60, opacity: 0, filter: 'blur(10px)' },
      { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, stagger: 0.055 },
      0.15)
    // (el subtítulo entra con CSS, ver sections.css: así pinta antes y mejora el LCP)
    .fromTo(ctas, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 }, 0.7)
    .addLabel('orbit', '-=0.6')
    .to(curve, { strokeDashoffset: 0, duration: 1.8, ease: 'power3.inOut' }, 'orbit')
    .fromTo(chips, { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.12 }, 'orbit+=0.45')
    .fromTo(chips.map((c) => c.firstElementChild),
      { scale: 0.6, y: 10 },
      { scale: 1, y: 0, duration: 1, stagger: 0.12, ease: 'back.out(1.8)' },
      'orbit+=0.45')
    .fromTo(media,
      { clipPath: 'inset(100% 0% 0% 0% round 24px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.5, ease: 'expo.inOut', onComplete: () => gsap.set(media, { clipPath: 'none' }) },
      'orbit-=0.2')
    .fromTo(img, { scale: 1.08 }, { scale: 1, duration: 2, ease: 'expo.out' }, '<0.3');

  /* -------- Chips: flotan en loop y reaccionan al mouse -------- */
  // (solo sobre la curva; en mobile los chips quedan alineados en fila)
  gsap.matchMedia().add('(min-width: 768px)', () => {
    chips.forEach((chip, i) => {
      gsap.fromTo(chip.querySelector('.chip'), { y: i % 2 ? -6 : 6 }, {
        y: i % 2 ? 6 : -6,
        duration: 2.4 + i * 0.45,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay: 2.2 + i * 0.1,
      });
    });
  });

  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (fine.matches) {
    const movers = chips.map((chip, i) => ({
      x: gsap.quickTo(chip.firstElementChild, 'x', { duration: 1.2, ease: 'power3.out' }),
      y: gsap.quickTo(chip.firstElementChild, 'y', { duration: 1.2, ease: 'power3.out' }),
      d: CHIP_DEPTH[i % CHIP_DEPTH.length],
    }));
    hero.addEventListener('pointermove', (e) => {
      if (!desktop.matches) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      movers.forEach((m) => { m.x(nx * m.d * 2); m.y(ny * m.d * 2); });
    });
    hero.addEventListener('pointerleave', () => movers.forEach((m) => { m.x(0); m.y(0); }));
  }

  /* -------- Scroll: la foto se agranda ("zoom out del lienzo") + parallax -------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const wrap = media.parentElement;
    // Escala inicial = ancho del contenedor normal / ancho disponible
    const startScale = () => {
      const inner = wrap.clientWidth - parseFloat(getComputedStyle(wrap).paddingLeft) * 2;
      const gutter = Math.min(48, Math.max(20, window.innerWidth * 0.04));
      const target = Math.min(1360, window.innerWidth - gutter * 2);
      return Math.min(1, target / inner);
    };
    gsap.fromTo(media, { scale: startScale }, {
      scale: 1,
      ease: 'none',
      immediateRender: true,
      scrollTrigger: {
        trigger: wrap,
        start: 'top 85%',
        end: 'top 12%',
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });
  });

  gsap.fromTo(picture, { yPercent: -4 }, {
    yPercent: 4,
    ease: 'none',
    scrollTrigger: { trigger: media, start: 'top bottom', end: 'bottom top', scrub: true },
  });

  // Recalcular chips cuando ScrollTrigger reacomoda el layout
  ScrollTrigger.addEventListener('refresh', placeChips);
}
