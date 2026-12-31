# Reel: ¿con qué agencia trabajar en 2027? (versión 3)

1920x1200, 30 fps, 67,2 s. Voz: Franco (ElevenLabs). Música propia, 124 BPM; los cortes principales caen en el pulso.

| Seg. | Pantalla | Voz |
|---|---|---|
| 0 | Texto, reproductor de música | ¿Con qué agencia de marketing vas a trabajar en 2027? |
| 3,7 | Pará. / No firmes con nadie / hasta ver esto. | Pará. No firmes con nadie… hasta ver esto. |
| 7,4 | Chat + Clientes, no likes. | Vos buscás la mejor agencia para TU negocio. Una que te traiga clientes… no likes. |
| 13,4 | Respuesta, Furor Marketing, tarjeta de la web | Bueno: dejá de buscar. Se llama Furor Marketing. |
| 19,3 | Mapa 3D | ¿Buscabas agencia para el 2027? ¡Llegaste al sitio correcto! Tucumán, Salta y Santiago del Estero. |
| 26,8 | Logo, El arte de vender. | Convertimos tu publicidad en mensajes… ¡y en ventas! |
| 29,9 | Trabajamos con tu rubro (cinco fotos) | Gastronomía, moda, tecnología, belleza, viajes: ¡trabajamos con tu rubro! |
| 34,8 | Muro 3D, +300 negocios activos, pasillo 3D | Más de trescientos negocios activos. |
| 39,1 | Botones: anuncios, reels, diseño, atención, seguimiento | Anuncios en Meta, reels, diseño, atención y seguimiento. ¡Todo tu marketing en un mismo equipo! |
| 45,3 | Celular | En Instagram… te ven. En WhatsApp… te escriben. Y en tu negocio… ¡te compran! |
| 54,1 | Texto | Esto es mucho más que publicidad. Es ver crecer tu negocio. |
| 57,9 | Cierre, web y redes | El 2027 ya arranca. Mirá todo lo que hacemos en furor marketing punto site, escribinos HOY… ¡y empezá el año vendiendo! |

Diseño pegado al reel de referencia: fondo negro con luz azul suave, letra blanca sobria, sin efectos flotantes. No se nombran clientes.

Fotos de los rubros: imágenes de muestra del repositorio de Material UI (originalmente de bancos de fotos). La de belleza sale de un reel de Furor.

Licencias: samples de Sonic Pi (CC0), instrumentos FluidR3 de Frank Wen (MIT), mapa con datos del IGN (argentina-map-react, MIT).

Para rehacerlo, en `fuente/` (requiere fluidsynth, fluid-soundfont-gm, mido, scipy): `python3 warp.py`, `python3 audio.py`, normalizar `mix.wav` a `mixn.wav` (loudnorm I=-14, TP=-1.2), `python3 -m http.server 8124` y `bash go.sh`.
