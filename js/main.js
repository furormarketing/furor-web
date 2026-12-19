/* =============================================================================
   FUROR · punto de entrada
   1) vuelca content.js en el HTML · 2) arranca el sistema de movimiento
   3) navbar · 4) hero · 5) cursor y modal
   ========================================================================== */
import { render } from './modules/render.js';
import { initMotion } from './modules/motion.js';
import { initNav } from './modules/nav.js';
import { initHero } from './modules/hero.js';
import { initCursor, initVideoModal } from './modules/ui.js';

render();

if (window.gsap && window.ScrollTrigger) {
  try {
    initMotion();
    initNav();
    initHero();
    initCursor();
    initVideoModal();
  } catch (err) {
    // Si algo falla, que el contenido quede visible igual
    document.documentElement.classList.remove('js');
    console.error(err);
  }
} else {
  document.documentElement.classList.remove('js');
  initVideoModal?.();
}
