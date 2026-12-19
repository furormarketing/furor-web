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
   Franja de confianza (marquee)
   Hoy muestra rubros. Cuando tengas permiso de clientes para mostrar su logo,
   agregá items con `logo` (ruta a un PNG/SVG en assets/img/clientes/) y
   `nombre` (se usa como texto alternativo):
     { nombre: 'Nombre del cliente', logo: 'assets/img/clientes/cliente.svg' }
   ------------------------------------------------------------------------ */
export const marquee = {
  titulo: 'Negocios que ya confían en Furor',
  items: [
    { nombre: 'Gastronomía', icono: 'utensils' },
    { nombre: 'Automotor', icono: 'car' },
    { nombre: 'Salud y estética', icono: 'sparkles' },
    { nombre: 'Tecnología', icono: 'cpu' },
    { nombre: 'Industria', icono: 'factory' },
    { nombre: 'Indumentaria', icono: 'shirt' },
    { nombre: 'Turismo', icono: 'plane' },
  ],
};

/* ---------------------------------------------------------------------------
   Nosotros + números
   `pendiente: true` = falta el dato real (se muestra como "Dato pendiente").
   `auto: 'anios'` = se calcula solo a partir de `desde`.
   ------------------------------------------------------------------------ */
export const nosotros = {
  etiqueta: 'Nosotros',
  titulo: 'Publicidad que se mide en',
  acento: 'conversaciones reales',
  texto:
    'Somos Furor, una agencia con equipo en Tucumán, Salta y Santiago del Estero. Armamos las campañas, producimos el contenido y acompañamos la atención por WhatsApp hasta la venta. Trabajamos con objetivos claros y te mostramos los números como son.',
};

export const numeros = {
  desde: '2024-08-01', // inicio de Furor
  items: [
    { valor: 300, prefijo: '+', label: 'negocios activos' },
    { valor: null, prefijo: '+', label: 'mensajes a WhatsApp generados', pendiente: true },
    { valor: 3, label: 'sedes en el NOA' },
    { auto: 'anios', label: 'años trabajando', nota: 'desde agosto de 2024' },
  ],
};

/* ---------------------------------------------------------------------------
   Servicios (grilla bento)
   `tamano`: 'xl' (la destacada), 'md' (con ilustración), 'sm' (compacta).
   `ilustracion`: dibujo propio de la card (meta, contenido, diseno, setter,
   web, google). Si cargás `imagen` (ruta en assets/img/), se muestra la foto
   en lugar del dibujo.
   ------------------------------------------------------------------------ */
export const servicios = {
  etiqueta: 'Qué hacemos',
  titulo: 'Todo lo que necesitás para',
  acento: 'vender por WhatsApp',
  texto: 'Un mismo equipo se ocupa de la campaña, de las piezas y de la atención. Así nada se pierde entre proveedores.',
  items: [
    {
      id: 'meta',
      tamano: 'xl',
      icono: 'meta',
      titulo: 'Meta Ads a WhatsApp',
      texto:
        'Campañas en Facebook e Instagram pensadas para que te escriban personas con intención real de comprar. Segmentación, presupuesto y pruebas constantes.',
      ilustracion: 'meta',
    },
    {
      id: 'setter',
      tamano: 'sm',
      icono: 'headset',
      titulo: 'Atención y seguimiento por setter',
      texto: 'Respondemos, calificamos y seguimos cada consulta para que ningún mensaje se enfríe.',
      ilustracion: 'setter',
    },
    {
      id: 'google',
      tamano: 'sm',
      icono: 'google',
      titulo: 'Google Ads',
      texto: 'Aparecé cuando tu cliente ya está buscando lo que vendés.',
      ilustracion: 'google',
    },
    {
      id: 'contenido',
      tamano: 'md',
      icono: 'clapperboard',
      titulo: 'Contenido y reels',
      texto: 'Grabamos y editamos reels y piezas para tus redes y tus anuncios, con guion pensado para vender.',
      ilustracion: 'contenido',
    },
    {
      id: 'diseno',
      tamano: 'md',
      icono: 'palette',
      titulo: 'Diseño gráfico',
      texto: 'Placas, carruseles e identidad visual coherente para que tu marca se vea profesional en cada pieza.',
      ilustracion: 'diseno',
    },
    {
      id: 'web',
      tamano: 'md',
      icono: 'code-xml',
      titulo: 'Desarrollo web',
      texto: 'Landings y sitios rápidos y claros, listos para convertir visitas en consultas.',
      ilustracion: 'web',
    },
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
