/* =============================================================================
   MICRO-ILUSTRACIONES de las cards de servicios
   Dibujos hechos con HTML/CSS/SVG (sin fotos de stock). No muestran números
   ni datos: son esquemas de la interfaz de cada servicio.
   Estilos en css/sections.css (bloque "ILUSTRACIONES").
   ========================================================================== */
const ic = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const lines = (n, cls = '') => Array.from({ length: n }, (_, i) => `<span class="sk ${cls}" style="--w:${[92, 70, 82, 58, 76][i % 5]}%"></span>`).join('');

export const illustrations = {
  /* Panel de campaña: curva que sube + mensajes que entran */
  meta: () => `
    <div class="illu illu--meta">
      <div class="illu-panel">
        <div class="illu-panel__bar">
          <span class="dot"></span><span class="dot"></span><span class="dot"></span>
          <span class="sk sk--pill" style="--w:34%"></span>
        </div>
        <div class="illu-panel__kpis">
          <div class="kpi"><span class="sk sk--light" style="--w:60%"></span><span class="kpi__bar" style="--h:58%"></span></div>
          <div class="kpi"><span class="sk sk--light" style="--w:48%"></span><span class="kpi__bar" style="--h:74%"></span></div>
          <div class="kpi"><span class="sk sk--light" style="--w:54%"></span><span class="kpi__bar" style="--h:88%"></span></div>
        </div>
        <svg class="illu-chart" viewBox="0 0 400 140" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="g-meta" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#8FC1A4" stop-opacity=".55"/>
              <stop offset="1" stop-color="#8FC1A4" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <path class="illu-chart__area" d="M0 120 C 40 112, 70 118, 100 100 S 160 96, 190 80 S 250 70, 280 52 S 350 34, 400 14 L 400 140 L 0 140 Z" fill="url(#g-meta)"/>
          <path class="illu-chart__line" d="M0 120 C 40 112, 70 118, 100 100 S 160 96, 190 80 S 250 70, 280 52 S 350 34, 400 14" fill="none"/>
        </svg>
      </div>
      <div class="illu-toast illu-toast--1">${ic('whatsapp')}<span><b>Nuevo mensaje</b><span class="sk sk--light" style="--w:80%"></span></span></div>
      <div class="illu-toast illu-toast--2">${ic('whatsapp')}<span><b>Nuevo mensaje</b><span class="sk sk--light" style="--w:64%"></span></span></div>
    </div>`,

  /* Celular grabando / reproduciendo un reel */
  contenido: () => `
    <div class="illu illu--contenido">
      <div class="illu-phone">
        <div class="illu-phone__screen">
          <span class="illu-phone__play">${ic('play')}</span>
          <div class="illu-phone__side"><i></i><i></i><i></i></div>
          <div class="illu-phone__caption">${lines(2, 'sk--white')}</div>
          <span class="illu-phone__progress"></span>
        </div>
      </div>
      <span class="illu-rec"><i></i>REC</span>
    </div>`,

  /* Placas apiladas + paleta */
  diseno: () => `
    <div class="illu illu--diseno">
      <div class="illu-post illu-post--3"></div>
      <div class="illu-post illu-post--2"></div>
      <div class="illu-post illu-post--1">
        <span class="illu-post__shape"></span>
        ${lines(2, 'sk--white')}
        <span class="sk sk--pill sk--white" style="--w:40%"></span>
      </div>
      <div class="illu-swatches"><i></i><i></i><i></i><i></i></div>
    </div>`,

  /* Conversación con el setter */
  setter: () => `
    <div class="illu illu--setter">
      <div class="bubble bubble--in">${lines(2)}</div>
      <div class="bubble bubble--out">${lines(1, 'sk--dark')}<span class="ticks">${ic('check')}${ic('check')}</span></div>
      <div class="bubble bubble--in bubble--typing"><i></i><i></i><i></i></div>
    </div>`,

  /* Navegador con una landing en construcción */
  web: () => `
    <div class="illu illu--web">
      <div class="illu-browser">
        <div class="illu-browser__bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span class="illu-browser__url"></span></div>
        <div class="illu-browser__body">
          <div class="illu-browser__hero">
            <span class="sk sk--dark" style="--w:70%"></span>
            <span class="sk" style="--w:52%"></span>
            <span class="illu-browser__cta"></span>
          </div>
          <div class="illu-browser__grid"><i></i><i></i><i></i></div>
        </div>
      </div>
      <span class="illu-cursor"></span>
    </div>`,

  /* ---- Pasos del Sistema Furor ---- */

  /* Diagnóstico: checklist + lupa */
  diagnostico: () => `
    <div class="illu illu--diag">
      <div class="illu-sheet">
        <span class="sk sk--dark sk--title" style="--w:46%"></span>
        ${[1, 1, 1, 0].map((ok) => `<div class="illu-check${ok ? ' is-ok' : ''}"><span class="illu-check__box">${ok ? ic('check') : ''}</span><span class="sk" style="--w:${ok ? 72 : 54}%"></span></div>`).join('')}
      </div>
      <span class="illu-lens">${ic('search')}</span>
    </div>`,

  /* Oferta: tarjeta de oferta clara */
  oferta: () => `
    <div class="illu illu--oferta">
      <div class="illu-offer">
        <span class="illu-offer__badge"></span>
        <span class="sk sk--dark sk--title" style="--w:70%"></span>
        <span class="sk" style="--w:52%"></span>
        <ul>${[78, 64, 70].map((w) => `<li>${ic('check')}<span class="sk" style="--w:${w}%"></span></li>`).join('')}</ul>
        <span class="illu-offer__cta"></span>
      </div>
    </div>`,

  /* Seguimiento: tablero hasta "cerrado" */
  seguimiento: () => `
    <div class="illu illu--kanban">
      ${[2, 2, 1].map((n, col) => `
        <div class="illu-col${col === 2 ? ' illu-col--won' : ''}">
          <span class="sk ${col === 2 ? 'sk--green' : 'sk--dark'}" style="--w:50%"></span>
          ${Array.from({ length: n }, (_, i) => `<div class="illu-ticket${col === 1 && i === 0 ? ' is-moving' : ''}">${col === 2 ? `<span class="illu-ticket__ok">${ic('check')}</span>` : ''}<span class="sk" style="--w:${[80, 60][i]}%"></span><span class="sk" style="--w:${[50, 70][i]}%"></span></div>`).join('')}
        </div>`).join('')}
    </div>`,

  /* Optimización: comparación A/B */
  optimizacion: () => `
    <div class="illu illu--opt">
      <div class="illu-ab">
        ${[['A', [46, 38, 52]], ['B', [64, 72, 86]]].map(([k, bars]) => `
          <div class="illu-ab__group${k === 'B' ? ' is-best' : ''}">
            <div class="illu-ab__bars">${bars.map((h) => `<i style="--h:${h}%"></i>`).join('')}</div>
            <span class="illu-ab__key">${k}</span>
          </div>`).join('')}
      </div>
      <span class="illu-chip">${ic('trending-up')}<span class="sk sk--dark" style="--w:46px"></span></span>
    </div>`,

  /* Escalar: barras que crecen */
  escalar: () => `
    <div class="illu illu--scale">
      <div class="illu-steps">${[22, 34, 48, 66, 88].map((h, i) => `<i style="--h:${h}%;--d:${i * 0.12}s"></i>`).join('')}</div>
      <svg class="illu-arrow" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="M6 86 C 60 80, 110 60, 192 10" fill="none"/></svg>
    </div>`,

  /* Búsqueda con el anuncio primero */
  google: () => `
    <div class="illu illu--google">
      <div class="illu-search">${ic('search')}<span class="sk sk--dark" style="--w:58%"></span></div>
      <div class="illu-result illu-result--ad"><span class="illu-result__tag"></span>${lines(2)}</div>
      <div class="illu-result">${lines(2)}</div>
    </div>`,
};
