/* =============================================================================
   FUROR · punto de entrada
   1) vuelca content.js en el HTML · 2) arranca el sistema de movimiento
   3) navbar y hero · 4) reveals y efectos por sección · 5) cursor y modal
   ========================================================================== */
import { render } from './modules/render.js';
import { renderSections } from './modules/sections.js';
import { initMotion } from './modules/motion.js';
import { initNav } from './modules/nav.js';
import { initHero } from './modules/hero.js';
import { initReveal } from './modules/reveal.js';
import { initProcess } from './modules/process.js';
import { initWorks } from './modules/works.js';
import { initMarquee, initCounters, initTilt, initBackgrounds } from './modules/effects.js';
import { initCursor, initVideoModal } from './modules/ui.js';
import { renderPlaces, initPlaces } from './modules/places.js';
import { renderBackstage, initBackstage } from './modules/backstage.js';
import { renderTestimonials, initTestimonials } from './modules/testimonials.js';
import { renderClosing, initFaq, initSlots, initMagnetic } from './modules/closing.js';
import { initFloating } from './modules/floating.js';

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
    initCursor();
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
