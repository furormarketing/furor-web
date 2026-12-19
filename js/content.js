/* =============================================================================
   FUROR MARKETING · CONTENIDO EDITABLE
   -----------------------------------------------------------------------------
   Todo lo que se actualiza seguido vive acá: textos, números, sedes, cupos,
   casos, testimonios y preguntas frecuentes. El maquetado lee este archivo,
   así que para cambiar un dato NO hace falta tocar index.html ni el CSS.

   Reglas:
   · Nada de datos inventados. Lo que todavía no está confirmado va con
     `pendiente: true` y la web lo muestra marcado como pendiente.
   · Los números de WhatsApp van SIN 0 y SIN 15 (ej.: 3814953316). El prefijo
     +54 9 lo agrega la web sola.
   ========================================================================== */

/* ---------------------------------------------------------------------------
   WhatsApp: mensaje precargado que llega al chat
   ------------------------------------------------------------------------ */
export const whatsapp = {
  mensaje: 'Hola! Vengo de la web de Furor, recibí la propuesta y quiero avanzar',
  // Sede que usan los botones generales ("Hablar por WhatsApp")
  sedePorDefecto: 'tucuman',
};

/* ---------------------------------------------------------------------------
   Sedes
   ------------------------------------------------------------------------ */
export const sedes = [
  {
    id: 'tucuman',
    nombre: 'Tucumán',
    whatsapp: '3814953316',
    instagram: 'furormarketing_',
  },
  {
    id: 'salta',
    nombre: 'Salta',
    whatsapp: '3872260178',
    instagram: 'furormarketingsalta',
  },
  {
    id: 'sde',
    nombre: 'Santiago del Estero',
    whatsapp: '3858523537',
    instagram: 'furormarketingsde',
  },
];

/* ---------------------------------------------------------------------------
   Navegación (el id tiene que coincidir con el id de cada sección)
   ------------------------------------------------------------------------ */
export const nav = {
  links: [
    { id: 'nosotros', label: 'Nosotros' },
    { id: 'servicios', label: 'Servicios' },
    { id: 'proceso', label: 'Proceso' },
    { id: 'trabajos', label: 'Trabajos' },
    { id: 'sedes', label: 'Sedes' },
    { id: 'testimonios', label: 'Testimonios' },
    { id: 'faq', label: 'FAQ' },
  ],
  cta: 'Hablar por WhatsApp',
};

/* ---------------------------------------------------------------------------
   Hero
   La foto del hero se reemplaza pisando los archivos assets/img/hero-*.webp
   (mismos nombres). Acá solo va su texto alternativo.
   ------------------------------------------------------------------------ */
export const hero = {
  badge: '+300 negocios activos en el NOA',
  titulo: 'La agencia que convierte tu publicidad en',
  // La segunda línea va en serif itálica verde. `icono` marca dónde va el
  // cuadradito con el logo de WhatsApp.
  acento: ['mensajes', { icono: 'whatsapp' }, '& ventas'],
  subtitulo:
    'Campañas de Meta Ads a WhatsApp, contenido y diseño para negocios que quieren escalar en serio. Tucumán · Salta · Santiago del Estero.',
  ctaPrimario: 'Hablar por WhatsApp',
  ctaSecundario: 'Ver nuestros trabajos',
  imagenAlt:
    'Integrante del equipo de Furor revisando un panel de métricas de campañas en la oficina, con el celular al lado.',
  botonVideo: 'Ver cómo trabajamos',
  // Plataformas que flotan sobre la curva (id = ícono del sprite)
  plataformas: [
    { id: 'meta', label: 'Meta' },
    { id: 'instagram', label: 'Instagram' },
    { id: 'whatsapp', label: 'WhatsApp' },
    { id: 'google', label: 'Google Ads' },
    { id: 'tiktok', label: 'TikTok' },
  ],
};

/* ---------------------------------------------------------------------------
   Video "Ver cómo trabajamos"
   Cuando esté el video, poné la ruta en `src` (ej.: 'assets/video/como-trabajamos.mp4')
   y opcionalmente un `poster`. Mientras `src` esté vacío, el modal muestra un
   aviso de "video en producción".
   ------------------------------------------------------------------------ */
export const video = {
  src: '',
  poster: '',
  titulo: 'Cómo trabajamos en Furor',
  pendiente: 'Estamos terminando de editar este video. Mientras tanto, escribinos y te contamos todo por WhatsApp.',
};

/* ---------------------------------------------------------------------------
   Números (Fase 2). `pendiente: true` = falta el dato real.
   ------------------------------------------------------------------------ */
export const numeros = {
  desde: '2024-08-01', // inicio de Furor: los años se calculan solos
  items: [
    { valor: 300, prefijo: '+', sufijo: '', label: 'negocios activos' },
    { valor: 0, prefijo: '+', sufijo: '', label: 'mensajes a WhatsApp generados', pendiente: true },
    { valor: 3, prefijo: '', sufijo: '', label: 'sedes en el NOA' },
    { auto: 'anios', label: 'años trabajando' },
  ],
};

/* ---------------------------------------------------------------------------
   Cupos (Fase 5). Si `disponibles` es 0, el bloque pasa a "Lista de espera".
   ------------------------------------------------------------------------ */
export const cupos = {
  mes: 'Enero',
  disponibles: 0,
  total: 0,
  pendiente: true,
};

/* ---------------------------------------------------------------------------
   Footer y contacto
   ------------------------------------------------------------------------ */
export const contacto = {
  email: 'furoragencia@gmail.com',
  marca: 'Furor Marketing',
};

/* ---------------------------------------------------------------------------
   Secciones de fases siguientes (servicios, proceso, trabajos, testimonios,
   FAQ, etc.) se agregan acá a medida que se construyen.
   ------------------------------------------------------------------------ */
