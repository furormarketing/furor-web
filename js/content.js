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
   · estado: 'activa' o 'pronto' (las "pronto" se muestran en el mapa con
     bandera punteada y sin WhatsApp propio).
   · ciudad + coordenadas (longitud, latitud) ubican la bandera en el mapa.
   ------------------------------------------------------------------------ */
export const sedes = [
  {
    id: 'tucuman',
    nombre: 'Tucumán',
    ciudad: 'San Miguel de Tucumán',
    coords: [-65.22, -26.82],
    estado: 'activa',
    whatsapp: '3814953316',
    instagram: 'furormarketing_',
  },
  {
    id: 'salta',
    nombre: 'Salta',
    ciudad: 'Salta',
    coords: [-65.41, -24.79],
    estado: 'activa',
    whatsapp: '3872260178',
    instagram: 'furormarketingsalta',
  },
  {
    id: 'sde',
    nombre: 'Santiago del Estero',
    ciudad: 'Santiago del Estero',
    coords: [-64.26, -27.8],
    estado: 'activa',
    whatsapp: '3858523537',
    instagram: 'furormarketingsde',
  },
  {
    id: 'cordoba',
    nombre: 'Córdoba',
    ciudad: 'Córdoba',
    coords: [-64.18, -31.42],
    estado: 'pronto',
    whatsapp: '',
    instagram: '',
  },
];

/** Textos de la sección Sedes */
export const sedesSeccion = {
  etiqueta: 'Sedes',
  titulo: 'Estamos donde está',
  acento: 'tu negocio',
  texto: 'Tres sedes en el NOA y pronto Córdoba. Escribile directo a la que te queda más cerca.',
  pronto: {
    etiqueta: 'Próximamente',
    texto: 'Estamos preparando la llegada a Córdoba. Si tu negocio está ahí, escribinos igual y te contamos.',
    boton: 'Escribinos igual',
  },
  mapaEtiqueta: 'Argentina · Norte y centro',
};

/* ---------------------------------------------------------------------------
   Navegación (el id tiene que coincidir con el id de cada sección)
   ------------------------------------------------------------------------ */
export const nav = {
  links: [
    { id: 'nosotros', label: 'Nosotros' },
    { id: 'servicios', label: 'Servicios' },
    { id: 'proceso', label: 'Proceso' },
    { id: 'sedes', label: 'Sedes' },
    { id: 'faq', label: 'FAQ' },
  ],
  cta: 'Hablar por WhatsApp',
};

/* ---------------------------------------------------------------------------
   Hero
   La portada del hero es un cuadro del video (assets/src/hero.png, sacado de
   video-src con la composición "Portada"). Para cambiarla, pisá
   assets/src/hero.png y corré `npm run images`. Acá solo va su texto alternativo.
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
  ctaSecundario: 'Ver cómo trabajamos',
  imagenAlt:
    'Cuadro del video «Cómo trabajamos»: el presentador animado de Furor, con chomba verde, pregunta «¿Tu publicidad te trae likes… o clientes?».',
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
  src: 'assets/video/como-trabajamos.mp4',
  poster: 'assets/video/como-trabajamos-poster.jpg',
  titulo: 'Cómo trabajamos en Furor',
  pendiente: 'Estamos terminando de editar este video. Mientras tanto, escribinos y te contamos todo por WhatsApp.',
};

/* ---------------------------------------------------------------------------
   Franja de confianza (marquee)
   Logos de clientes reales (de las carpetas de clientes de Furor). Solo
   clientes que estén de acuerdo en aparecer. Para sumar uno, agregá su logo
   en assets/img/clientes/ (PNG blanco con fondo transparente) y un item con
   `logo`, `nombre` (texto alternativo) y `alto` (0.4 a 1: iguala el peso
   visual; los logos alargados van más bajos):
     { nombre: 'Nombre del cliente', logo: 'assets/img/clientes/cliente.svg' }
   ------------------------------------------------------------------------ */
export const marquee = {
  titulo: 'Negocios que ya confían en Furor',
  items: [
    { nombre: 'Derecho a Medida', logo: 'assets/img/clientes/derecho-a-medida.png', alto: 1.0 },
    { nombre: 'Wish Travel Tucumán', logo: 'assets/img/clientes/wish-travel.png', alto: 0.95 },
    { nombre: 'Herrajes Ya', logo: 'assets/img/clientes/herrajes-ya.png', alto: 0.84 },
    { nombre: 'Óptica Sol', logo: 'assets/img/clientes/optica-sol.png', alto: 0.95 },
    { nombre: 'Apple Max', logo: 'assets/img/clientes/apple-max.png', alto: 0.58 },
    { nombre: 'Rutas Folclóricas', logo: 'assets/img/clientes/rutas-folcloricas.png', alto: 0.65 },
    { nombre: 'Urbancred Equipamientos', logo: 'assets/img/clientes/urbancred.png', alto: 0.72 },
    { nombre: 'Pan Sagrado', logo: 'assets/img/clientes/pan-sagrado.png', alto: 0.7 },
    { nombre: 'Viajes TDH Salta', logo: 'assets/img/clientes/tdh-viajes.png', alto: 1.0 },
    { nombre: 'Leguina Informática', logo: 'assets/img/clientes/leguina-informatica.png', alto: 1.0 },
    { nombre: 'La Fabri\'k II', logo: 'assets/img/clientes/la-fabrik.png', alto: 0.9 },
    { nombre: 'MT Seguros Generales', logo: 'assets/img/clientes/mt-seguros.png', alto: 0.67 },
    { nombre: 'Picon Store', logo: 'assets/img/clientes/picon-store.png', alto: 0.45 },
    { nombre: 'Aires de Montaña', logo: 'assets/img/clientes/aires-de-montana.png', alto: 1.0 },
    { nombre: 'Kubrex Tucumán', logo: 'assets/img/clientes/kubrex.png', alto: 0.49 },
    { nombre: 'La Economía Mini Super', logo: 'assets/img/clientes/la-economia.png', alto: 0.77 },
    { nombre: 'Grupo Innova', logo: 'assets/img/clientes/grupo-innova.png', alto: 0.77 },
    { nombre: 'iPhone Xclusive Tucumán', logo: 'assets/img/clientes/iphone-xclusive.png', alto: 1.0 },
    { nombre: 'Alumat Aberturas de Aluminio', logo: 'assets/img/clientes/alumat.png', alto: 1.0 },
    { nombre: 'Calchaquí Música & Rock', logo: 'assets/img/clientes/calchaqui-rock.png', alto: 0.88 },
    { nombre: 'Start Phone', logo: 'assets/img/clientes/start-phone.png', alto: 0.94 },
    { nombre: 'El Pájaro 24 hs', logo: 'assets/img/clientes/el-pajaro.png', alto: 1.0 },
    { nombre: 'Bar Joao', logo: 'assets/img/clientes/bar-joao.png', alto: 0.83 },
    { nombre: 'Select Tucumán', logo: 'assets/img/clientes/select-tucuman.png', alto: 0.72 },
    { nombre: 'Vibra Estética', logo: 'assets/img/clientes/vibra-estetica.png', alto: 1.0 },
    { nombre: 'Silvina Jaime', logo: 'assets/img/clientes/silvina-jaime.png', alto: 1.0 },
    { nombre: 'Birminngham', logo: 'assets/img/clientes/birminngham.png', alto: 0.8 },
    { nombre: 'Kenka Calzados', logo: 'assets/img/clientes/kenka-calzados.png', alto: 0.86 },
    { nombre: 'Vendedor Feiberg', logo: 'assets/img/clientes/vendedor-feiberg.png', alto: 0.77 },
    { nombre: 'Yorokobi', logo: 'assets/img/clientes/yorokobi.png', alto: 0.42 },
    { nombre: 'DG Service de Carpinterías', logo: 'assets/img/clientes/dg-service.png', alto: 0.86 },
    { nombre: 'Lola Beauty', logo: 'assets/img/clientes/lola-beauty.png', alto: 0.79 },
    { nombre: 'Mr. Bags Tucumán', logo: 'assets/img/clientes/mr-bags.png', alto: 1.0 },
    { nombre: 'Wanfix', logo: 'assets/img/clientes/wanfix.png', alto: 0.59 },
    { nombre: 'Blair\'s Moda Store', logo: 'assets/img/clientes/blairs.png', alto: 0.57 },
    { nombre: 'Pasaje del Sabor', logo: 'assets/img/clientes/pasaje-del-sabor.png', alto: 1.0 },
    { nombre: 'PS Phone Store', logo: 'assets/img/clientes/ps-phone-store.png', alto: 0.79 },
    { nombre: 'Acuarela Fiestas Infantiles', logo: 'assets/img/clientes/acuarela.png', alto: 0.82 },
    { nombre: 'Estilos Pequeños', logo: 'assets/img/clientes/estilos-pequenos.png', alto: 1.0 },
    { nombre: 'Radio Belgrano Tucumán', logo: 'assets/img/clientes/radio-belgrano.png', alto: 0.57 },
    { nombre: 'LC Carnes', logo: 'assets/img/clientes/lc-carnes.png', alto: 1.0 },
    { nombre: 'Spazio Living', logo: 'assets/img/clientes/spazio-living.png', alto: 0.59 },
    { nombre: 'Tienda Giselle', logo: 'assets/img/clientes/tienda-giselle.png', alto: 1.0 },
    { nombre: 'Soft Instituto de Capacitación Profesional', logo: 'assets/img/clientes/soft-instituto.png', alto: 1.0 },
    { nombre: 'Gardenias Blanquería', logo: 'assets/img/clientes/gardenias.png', alto: 1.0 },
    { nombre: 'Credi Muebles', logo: 'assets/img/clientes/credi-muebles.png', alto: 0.77 },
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
    { valor: 100000, prefijo: '+', label: 'mensajes a WhatsApp generados' },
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
   El Sistema Furor (8 pasos, en este orden)
   `ilustracion`: dibujo propio del paso. Si cargás `imagen` (ruta en
   assets/img/), se muestra la foto en su lugar.
   ------------------------------------------------------------------------ */
export const sistema = {
  etiqueta: 'Cómo trabajamos',
  titulo: 'El Sistema',
  acento: 'Furor',
  texto: 'Ocho pasos, siempre en el mismo orden. Así sabés en qué etapa está tu negocio y qué viene después.',
  pasos: [
    {
      titulo: 'Diagnóstico',
      texto: 'Analizamos tu negocio, tu competencia y cómo vendés hoy para saber desde dónde arrancamos.',
      ilustracion: 'diagnostico',
    },
    {
      titulo: 'Oferta',
      texto: 'Definimos qué vas a ofrecer en los anuncios y por qué alguien debería escribirte a vos y no a otro.',
      ilustracion: 'oferta',
    },
    {
      titulo: 'Creativos',
      texto: 'Producimos los reels, las placas y los textos de los anuncios, pensados para tu público.',
      ilustracion: 'diseno',
    },
    {
      titulo: 'Campaña Meta Ads a WhatsApp',
      texto: 'Lanzamos las campañas en Facebook e Instagram para que te lleguen mensajes de personas interesadas.',
      ilustracion: 'meta',
    },
    {
      titulo: 'Atención y calificación por setter',
      texto: 'Un setter responde rápido, filtra a los curiosos y detecta a quienes están listos para comprar.',
      ilustracion: 'setter',
    },
    {
      titulo: 'Seguimiento hasta el cierre',
      texto: 'Seguimos cada conversación hasta que se concreta la venta o queda descartada, sin dejar consultas colgadas.',
      ilustracion: 'seguimiento',
    },
    {
      titulo: 'Optimización con datos',
      texto: 'Medimos costo por mensaje, calidad de las consultas y ventas, y ajustamos lo que no rinde.',
      ilustracion: 'optimizacion',
    },
    {
      titulo: 'Escalar',
      texto: 'Cuando los números cierran, subimos la inversión y sumamos canales para crecer con control.',
      ilustracion: 'escalar',
    },
  ],
};

/* ---------------------------------------------------------------------------
   Trabajos
   Cada pieza:
     tipo:        'reel' | 'placa' | 'resultado'
     rubro:       uno de `rubros` (es lo que usan los filtros)
     cliente:     nombre del cliente (con su permiso)
     descripcion: una línea corta
     archivo:     ruta del archivo. Reels: .mp4 (vertical, sin audio, < 4 MB).
                  Placas y resultados: imagen (.webp o .jpg, 4:5).
     poster:      (solo reels) imagen que se ve antes de reproducir
     pendiente:   true mientras no esté el material real
   IMPORTANTE (resultados): subí las capturas YA difuminadas (nombres,
   teléfonos, montos sensibles). Un desenfoque hecho con CSS no protege nada:
   el archivo original se puede descargar igual.
   ------------------------------------------------------------------------ */
export const rubros = ['Gastronomía', 'Automotor', 'Salud y estética', 'Tecnología', 'Industria', 'Indumentaria', 'Turismo'];

// Sección oculta por ahora (se sacó de index.html). Para volver a mostrarla,
// recuperar el bloque <section class="works"> del historial de git.
export const trabajos = {
  etiqueta: 'Trabajos',
  titulo: 'Lo que hacemos,',
  acento: 'en la práctica',
  texto: 'Reels, placas y resultados de campañas de nuestros clientes. Filtrá por rubro y tocá cualquier pieza para verla en grande.',
  items: [
    { tipo: 'reel', rubro: 'Gastronomía', cliente: '', descripcion: '', archivo: '', poster: '', pendiente: true },
    { tipo: 'placa', rubro: 'Indumentaria', cliente: '', descripcion: '', archivo: '', pendiente: true },
    { tipo: 'resultado', rubro: 'Automotor', cliente: '', descripcion: '', archivo: '', pendiente: true },
    { tipo: 'placa', rubro: 'Salud y estética', cliente: '', descripcion: '', archivo: '', pendiente: true },
    { tipo: 'reel', rubro: 'Turismo', cliente: '', descripcion: '', archivo: '', poster: '', pendiente: true },
    { tipo: 'resultado', rubro: 'Gastronomía', cliente: '', descripcion: '', archivo: '', pendiente: true },
    { tipo: 'placa', rubro: 'Tecnología', cliente: '', descripcion: '', archivo: '', pendiente: true },
    { tipo: 'reel', rubro: 'Industria', cliente: '', descripcion: '', archivo: '', poster: '', pendiente: true },
    { tipo: 'resultado', rubro: 'Salud y estética', cliente: '', descripcion: '', archivo: '', pendiente: true },
  ],
};

/* ---------------------------------------------------------------------------
   Para quién es / para quién no es
   ------------------------------------------------------------------------ */
export const paraQuien = {
  etiqueta: 'Antes de avanzar',
  titulo: '¿Es para',
  acento: 'tu negocio?',
  texto: 'Preferimos decirlo de entrada: no trabajamos con todos. Así sabés si tiene sentido arrancar.',
  si: {
    titulo: 'Es para vos si…',
    items: [
      'Tenés un negocio funcionando y querés más consultas por WhatsApp.',
      'Lo que vendés ya se vende: querés que lo conozca más gente.',
      'Podés responder rápido, o querés que un setter lo haga por vos.',
      'Vas a destinar un presupuesto a pauta, además de los honorarios.',
      'Querés ver números claros cada mes: mensajes, costo por mensaje y ventas.',
    ],
  },
  no: {
    titulo: 'No es para vos si…',
    items: [
      'Buscás resultados garantizados en una semana.',
      'Solo querés "subir posteos" sin un objetivo de ventas.',
      'No querés invertir en publicidad paga.',
      'Nadie va a responder los mensajes que lleguen.',
      'Esperás que los anuncios arreglen un producto que no se vende.',
    ],
  },
};

/* ---------------------------------------------------------------------------
   Preguntas frecuentes
   Preguntas y respuestas tomadas tal cual de la web anterior de Furor.
   Para sumar una: `{ pregunta: '…', respuesta: '…' }`. Si falta la
   respuesta, `pendiente: true` la muestra marcada como pendiente.
   ------------------------------------------------------------------------ */
export const faq = {
  etiqueta: 'Preguntas frecuentes',
  titulo: 'Lo que siempre',
  acento: 'nos preguntan',
  texto: '¿Te quedó otra duda? Escribinos por WhatsApp y te respondemos.',
  items: [
    { pregunta: '¿La inversión en publicidad está incluida?', respuesta: 'No. El presupuesto de los anuncios se paga directo a Meta con tu tarjeta, aparte de nuestros honorarios. Así tenés control total de lo que invertís y ves cada peso en tu cuenta publicitaria.' },
    { pregunta: '¿Cómo puedo pagar?', respuesta: 'Podés pagar de forma mensual, bimestral, trimestral, semestral o anual. Si sos cliente nuevo en Tucumán, también podés pagar con tarjeta en hasta 12 cuotas sin interés.' },
    { pregunta: '¿Cuál es la inversión mínima para trabajar con Furor?', respuesta: 'Nuestros servicios arrancan desde USD 500 por mes. Ese valor corresponde a nuestros honorarios; el presupuesto de los anuncios se paga aparte, directo a Meta.' },
    { pregunta: '¿Trabajan solo con negocios del NOA?', respuesta: 'No. Tenemos sedes en Tucumán, Salta y Santiago del Estero y trabajamos con negocios de todo el país: estrategia, campañas, contenido y desarrollo web.' },
  ],
};

/* ---------------------------------------------------------------------------
   Cupos del mes
   · mes: 'auto' usa el mes actual; o escribilo ('Enero').
   · Si `disponibles` es 0, el bloque pasa a "Lista de espera".
   · Con `pendiente: true` se muestra marcado como dato pendiente.
   · Sin números (total: 0) y sin pendiente: muestra "Agenda abierta", sin contador.
   · Reloj: cuenta hasta el cierre REAL de las reservas. Con mes: 'siguiente'
     se reservan los cupos del mes que viene y la reserva cierra el último día
     de este mes; al llegar a cero pasa solo al mes siguiente. Para una fecha
     fija: cierre: '2027-01-15T23:59' (y mes/anio de ese cupo).
   Nada de contadores falsos: poné los números reales.
   ------------------------------------------------------------------------ */
export const cupos = {
  mes: 'siguiente', // 'siguiente' = mes que viene · 'auto' = mes actual · o uno fijo: 'Enero'
  anio: 'auto',     // 'auto' = el año de ese mes, o fijo: 2027
  cierre: 'fin-de-mes', // hasta cuándo se reserva: 'fin-de-mes' o una fecha '2027-01-15T23:59'
  disponibles: 0, // cuando estén los números reales: disponibles y total
  total: 0,
  pendiente: false,
  texto: 'Ya estamos armando la agenda 2027. Tomamos pocos negocios nuevos por mes para atender bien a cada uno.',
  textoEspera: 'Este mes no quedan lugares. Escribinos y te sumamos a la lista de espera.',
};

/* ---------------------------------------------------------------------------
   CTA final
   ------------------------------------------------------------------------ */
export const cierre = {
  titulo: '¿Arrancamos?',
  texto: 'Ya tenés la propuesta. Escribinos por WhatsApp y coordinamos el primer paso.',
  boton: 'Quiero avanzar',
  sedesTitulo: 'O escribile directo a tu sede',
};

/* ---------------------------------------------------------------------------
   Footer y contacto
   ------------------------------------------------------------------------ */
export const contacto = {
  email: 'furoragencia@gmail.com',
  marca: 'Furor Marketing',
  bajada: 'Publicidad en Meta Ads que termina en conversaciones de WhatsApp. Tucumán, Salta y Santiago del Estero.',
};

/** Botón flotante de WhatsApp (aparece después del hero) */
export const flotante = {
  etiqueta: 'Hablar por WhatsApp',
  titulo: '¿A qué sede le escribís?',
};

/* ---------------------------------------------------------------------------
   Detrás de escena (galería horizontal)
   SOLO fotos reales del equipo trabajando. Nada de fotos generadas con IA
   acá: se presentarían como el equipo real de Furor.
   Para cargar una: `imagen: 'assets/img/equipo-1.webp'`, `pendiente: false`.
   `forma`: 'vertical' | 'horizontal' | 'cuadrada' (cambia el formato).
   ------------------------------------------------------------------------ */
// Sección oculta por ahora (se sacó de index.html). Para volver a mostrarla,
// recuperar el bloque <section class="backstage"> del historial de git.
export const detras = {
  etiqueta: 'Detrás de escena',
  titulo: 'Así se ve',
  acento: 'un día en Furor',
  texto: 'Grabaciones, reuniones, números y mucho WhatsApp. Esto es lo que pasa mientras tus anuncios están en el aire.',
  items: [
    { epigrafe: 'Armando la estrategia del mes', icono: 'users', forma: 'vertical', imagen: '', alt: '', pendiente: true },
    { epigrafe: 'Grabando contenido en el local de un cliente', icono: 'video', forma: 'horizontal', imagen: '', alt: '', pendiente: true },
    { epigrafe: 'Revisando números, campaña por campaña', icono: 'chart-column', forma: 'cuadrada', imagen: '', alt: '', pendiente: true },
    { epigrafe: 'Fotos de producto para las placas', icono: 'camera', forma: 'vertical', imagen: '', alt: '', pendiente: true },
    { epigrafe: 'Respondiendo consultas en tiempo real', icono: 'message-circle', forma: 'horizontal', imagen: '', alt: '', pendiente: true },
    { epigrafe: 'Cierre de mes con cada cliente', icono: 'clock', forma: 'cuadrada', imagen: '', alt: '', pendiente: true },
  ],
};

/* ---------------------------------------------------------------------------
   Testimonios
   SOLO testimonios reales y con permiso del cliente. Nada de estrellas,
   puntajes ni frases inventadas. Mientras no haya, se muestran marcados
   como "Testimonio pendiente".
   Para cargar uno:
   { nombre: 'Nombre Apellido', negocio: 'Nombre del negocio', rubro: 'Gastronomía',
     sede: 'tucuman', texto: 'Lo que dijo, textual.', foto: 'assets/img/testimonio-1.webp',
     pendiente: false }
   ------------------------------------------------------------------------ */
// Sección oculta por ahora (se sacó de index.html). Para volver a mostrarla,
// recuperar el bloque <section class="testimonials"> del historial de git.
export const testimonios = {
  etiqueta: 'Testimonios',
  titulo: 'Lo que dicen',
  acento: 'nuestros clientes',
  texto: 'Solo publicamos testimonios reales, con el permiso de cada cliente.',
  items: [
    { pendiente: true },
    { pendiente: true },
    { pendiente: true },
    { pendiente: true },
  ],
};
