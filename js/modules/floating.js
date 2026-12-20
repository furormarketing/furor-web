/* =============================================================================
   BOTÓN FLOTANTE DE WHATSAPP
   - Aparece cuando el hero sale de pantalla y se esconde en el CTA final
     (ahí ya están los botones grandes): así nunca tapa lo importante.
   - Al tocarlo abre un mini menú con las sedes activas.
   ========================================================================== */
import { sedes } from '../content.js?v=202612201620';
import { waLink } from './render.js?v=202612201620';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function initFloating() {
  const root = document.querySelector('[data-wa-float]');
  const btn = root?.querySelector('[data-wa-toggle]');
  const menu = root?.querySelector('[data-wa-menu]');
  const list = root?.querySelector('[data-wa-menu-list]');
  if (!root || !btn || !menu) return;

  list.innerHTML = sedes.filter((s) => s.estado !== 'pronto' && s.whatsapp).map((s) => `
    <li><a class="wa-float__item" href="${waLink(s.id)}" target="_blank" rel="noopener">
      <svg class="wa-float__flag" viewBox="0 0 30 20" aria-hidden="true"><use href="#flag-ar"/></svg>
      <span>${esc(s.nombre)}</span>
      <svg class="wa-float__arrow" aria-hidden="true"><use href="#i-arrow-up-right"/></svg>
    </a></li>`).join('');

  /* ---- Abrir / cerrar ---- */
  const setOpen = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    root.classList.toggle('is-open', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add('is-visible'));
      menu.querySelector('a')?.focus({ preventScroll: true });
    } else {
      menu.classList.remove('is-visible');
      setTimeout(() => { if (!root.classList.contains('is-open')) menu.hidden = true; }, 250);
    }
  };
  btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('is-open')) { setOpen(false); btn.focus(); }
  });
  document.addEventListener('pointerdown', (e) => {
    if (root.classList.contains('is-open') && !root.contains(e.target)) setOpen(false);
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });

  /* ---- Visibilidad: después del hero y antes del cierre ---- */
  const hero = document.querySelector('.hero');
  const finale = document.querySelector('#contacto');
  let pastHero = false;
  let inFinale = false;
  let goingUp = true;

  // ¿El botón cae encima del contenido? (pantallas sin margen libre a la derecha)
  // En ese caso se comporta como la navbar: se esconde al bajar leyendo y
  // vuelve al subir. Así nunca tapa texto mientras se lee.
  const CONTAINER = 1200;
  const overlaps = () => {
    const gutter = Math.min(Math.max(window.innerWidth * 0.04, 20), 48);
    const contentRight = (window.innerWidth + Math.min(window.innerWidth - gutter * 2, CONTAINER)) / 2;
    return window.innerWidth - 16 - 56 - 8 < contentRight;
  };
  let smart = overlaps();
  window.addEventListener('resize', () => { smart = overlaps(); update(); });
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) < 8) return;
    const up = y < lastY;
    lastY = y;
    if (up !== goingUp) { goingUp = up; update(); }
  }, { passive: true });

  const update = () => {
    const show = pastHero && !inFinale && (!smart || goingUp || root.classList.contains('is-open'));
    root.classList.toggle('is-shown', show);
    root.inert = !show;
    if (!show && root.classList.contains('is-open')) setOpen(false);
  };
  if (hero) new IntersectionObserver(([en]) => { pastHero = !en.isIntersecting; update(); }).observe(hero);
  else pastHero = true;
  // Se esconde recién cuando el cierre ocupa la mitad de abajo de la pantalla
  if (finale) new IntersectionObserver(([en]) => { inFinale = en.isIntersecting; update(); }, { rootMargin: '0px 0px -45% 0px' }).observe(finale);
  update();
}
