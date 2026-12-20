/* =============================================================================
   NAVBAR · scroll spy con pill deslizante, compactado al bajar,
   reaparición al subir rápido y menú mobile a pantalla completa.
   ========================================================================== */
import { lenis, reduceMotion, stopScroll, startScroll, scrollToTarget } from './motion.js?v=202612201620';

const { gsap, ScrollTrigger } = window;

export function initNav() {
  const nav = document.querySelector('[data-nav]');
  if (!nav) return;
  initSpy(nav);
  initScrollState(nav);
  initMenu(nav);
}

/* ---------------------------------------------------------------------------
   Scroll spy + pill
   ------------------------------------------------------------------------ */
function initSpy(nav) {
  const pill = nav.querySelector('.nav__pill');
  const links = [...nav.querySelectorAll('[data-spy]')];
  let current = null;

  const move = (link) => {
    links.forEach((l) => l.removeAttribute('aria-current'));
    if (!link) {
      gsap.to(pill, { opacity: 0, duration: 0.3, ease: 'power2.out' });
      current = null;
      return;
    }
    link.setAttribute('aria-current', 'true');
    const props = { x: link.offsetLeft, width: link.offsetWidth, opacity: 1 };
    // Si la pill estaba oculta, aparece en su lugar sin deslizarse desde 0
    if (!current) gsap.set(pill, { x: props.x, width: props.width });
    gsap.to(pill, { ...props, duration: reduceMotion ? 0 : 0.65, ease: 'expo.out' });
    current = link;
  };

  links.forEach((link) => {
    const section = document.getElementById(link.dataset.spy);
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => {
        if (self.isActive) move(link);
        else if (current === link) move(null);
      },
    });
  });

  // Si cambia el ancho (fuentes, resize) se recoloca la pill
  window.addEventListener('resize', () => current && gsap.set(pill, { x: current.offsetLeft, width: current.offsetWidth }));
  document.fonts?.ready.then(() => current && gsap.set(pill, { x: current.offsetLeft, width: current.offsetWidth }));
}

/* ---------------------------------------------------------------------------
   Compactar al bajar · esconder al bajar mucho · reaparecer al subir rápido
   ------------------------------------------------------------------------ */
function initScrollState(nav) {
  let lastY = window.scrollY;
  let upDistance = 0;

  const update = (y, velocity) => {
    const delta = y - lastY;
    lastY = y;
    nav.classList.toggle('is-compact', y > 40);

    if (document.documentElement.classList.contains('menu-open') || nav.contains(document.activeElement)) {
      nav.classList.remove('is-hidden');
      return;
    }
    if (y < window.innerHeight * 0.6) {
      nav.classList.remove('is-hidden');
      upDistance = 0;
      return;
    }
    if (delta > 0) {
      upDistance = 0;
      nav.classList.add('is-hidden');
    } else if (delta < 0) {
      upDistance += -delta;
      // "Subir rápido": buena velocidad o un tramo corto pero decidido
      if (Math.abs(velocity) > 6 || upDistance > 90) nav.classList.remove('is-hidden');
    }
  };

  if (lenis) lenis.on('scroll', (l) => update(l.scroll, l.velocity));
  else window.addEventListener('scroll', () => update(window.scrollY, 0), { passive: true });
  update(window.scrollY, 0);

  // Si se navega con teclado dentro de la navbar, que se vea
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
}

/* ---------------------------------------------------------------------------
   Menú mobile
   ------------------------------------------------------------------------ */
function initMenu(nav) {
  const burger = nav.querySelector('.nav__burger');
  const menu = document.getElementById('menu-mobile');
  const canvas = document.querySelector('.canvas');
  if (!burger || !menu) return;
  let open = false;
  let tl;

  const setOpen = (value, { focusBurger = true } = {}) => {
    if (value === open) return;
    open = value;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.documentElement.classList.toggle('menu-open', open);
    canvas?.toggleAttribute('inert', open);

    if (open) {
      menu.hidden = false;
      stopScroll();
      const items = menu.querySelectorAll('.menu__item a');
      const cta = menu.querySelector('.menu__cta');
      tl?.kill();
      if (reduceMotion) {
        gsap.set(menu, { autoAlpha: 1 });
      } else {
        tl = gsap.timeline()
          .fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'expo.inOut' })
          .fromTo(items, { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06 }, '-=0.25')
          .fromTo(cta, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 }, '-=0.6');
      }
      items[0]?.focus({ preventScroll: true });
    } else {
      startScroll();
      const done = () => { menu.hidden = true; };
      tl?.kill();
      if (reduceMotion) done();
      else gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.55, ease: 'expo.inOut', onComplete: done });
      if (focusBurger) burger.focus({ preventScroll: true });
    }
  };

  burger.addEventListener('click', () => setOpen(!open));

  // Clic en un link: cierra y baja a la sección
  menu.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    const target = document.querySelector(a.getAttribute('href'));
    setOpen(false, { focusBurger: false });
    if (target) setTimeout(() => scrollToTarget(target), 250);
  });

  // Esc cierra; Tab queda atrapado entre el botón y el menú
  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') setOpen(false);
    if (e.key === 'Tab') {
      const focusables = [burger, ...menu.querySelectorAll('a')];
      const i = focusables.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); focusables.at(-1).focus(); }
      else if (!e.shiftKey && i === focusables.length - 1) { e.preventDefault(); focusables[0].focus(); }
    }
  });

  // Si se agranda la ventana a desktop, se cierra solo
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (m) => m.matches && setOpen(false, { focusBurger: false }));
}
