/* =============================================================================
   FUROR · punto de entrada
   1) vuelca content.js en el HTML · 2) arranca el sistema de movimiento
   3) navbar y hero · 4) reveals y efectos por sección · 5) cursor y modal
   ========================================================================== */
import { render } from './modules/render.js?v=202612201620';
import { renderSections } from './modules/sections.js?v=202612201620';
import { initMotion } from './modules/motion.js?v=202612201620';
import { initNav } from './modules/nav.js?v=202612201620';
import { initHero } from './modules/hero.js?v=202612201620';
import { initReveal } from './modules/reveal.js?v=202612201620';
import { initProcess } from './modules/process.js?v=202612201620';
import { initWorks } from './modules/works.js?v=202612201620';
import { initMarquee, initCounters, initTilt, initBackgrounds } from './modules/effects.js?v=202612201620';
import { initVideoModal } from './modules/ui.js?v=202612201620';
import { renderPlaces, initPlaces } from './modules/places.js?v=202612201620';
import { renderBackstage, initBackstage } from './modules/backstage.js?v=202612201620';
import { renderTestimonials, initTestimonials } from './modules/testimonials.js?v=202612201620';
import { renderClosing, initFaq, initSlots, initMagnetic } from './modules/closing.js?v=202612201620';
import { initFloating } from './modules/floating.js?v=202612201620';

render();
renderSections();
renderPlaces();
renderBackstage();
renderTestimonials();
renderClosing();

if (window.gsap && window.ScrollTrigger) {
  try {
    initMotion();
    initProcess(); // primero: cambian la altura de su sección (sticky)
    initBackstage();
    initNav();
    initHero();
    initReveal();
    initBackgrounds();
    initMarquee();
    initCounters();
    initTilt();
    initWorks();
    initPlaces();
    initTestimonials();
    initMagnetic();
    initVideoModal();
    // Recalcular posiciones cuando terminan de cargar fuentes e imágenes
    document.fonts?.ready.then(() => window.ScrollTrigger.refresh());
    window.addEventListener('load', () => window.ScrollTrigger.refresh());
  } catch (err) {
    // Si algo falla, que el contenido quede visible igual
    document.documentElement.classList.remove('js');
    console.error(err);
  }
} else {
  document.documentElement.classList.remove('js');
  initVideoModal();
  initPlaces();
  initTestimonials();
}

// Sin dependencia de GSAP: funcionan siempre
initFaq();
initSlots();
initFloating();
