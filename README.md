# Furor Marketing · Landing v2 ("portal del cliente")

La página que se manda junto con la propuesta de honorarios. Es un sitio estático (HTML + CSS + JS sin frameworks), compatible con GitHub Pages.

> La landing anterior (un único `index.html`) sigue publicada en `main`. Esta versión vive en su propia rama hasta que se apruebe. La app interna de `/app` no se tocó.

## Estructura

```
index.html            Maquetado (las secciones, en orden)
css/base.css          Tokens (colores, tipografías, radios, sombras), reset y lienzo
css/components.css    Botones, badge, chips, navbar, menú mobile, modal, cursor
css/sections.css      Estilos por sección (hero, marquee, números, servicios…)
js/content.js         ← TODO EL CONTENIDO EDITABLE (textos, números, sedes, cupos…)
js/main.js            Arranque
js/modules/           render (content.js → HTML), motion (Lenis + ScrollTrigger),
                      nav, hero, sections (arma cada sección), illustrations,
                      reveal (entradas al scrollear), effects (marquee, contadores,
                      relieve de cards, fondo que cambia de color), process (Sistema
                      Furor con paso a paso fijo), works (filtros, reels, lightbox),
                      places (mapa de sedes), map-data (generado: provincias),
                      backstage (galería horizontal), testimonials (carrusel),
                      closing (para quién, FAQ, cupos, CTA final, footer),
                      floating (botón flotante de WhatsApp),
                      ui (cursor + modal)
js/vendor/            GSAP, ScrollTrigger y Lenis (copias locales)
assets/logo/          Logo original de Furor (no se modifica)
assets/fonts/         Montserrat y Instrument Serif Italic (copias locales)
assets/img/           Imágenes optimizadas (las genera `npm run images`)
assets/src/           Originales de las fotos (entrada del optimizador)
assets/IMAGE_PROMPTS.md  Prompts listos para generar cada imagen
tools/optimize-images.mjs   npm run images
tools/build-icons.mjs       npm run icons (sprite de íconos dentro de index.html)
tools/build-map.mjs         npm run map (trazos del mapa de sedes; datos en tools/data/)
tools/build-og.mjs          npm run og (imagen para compartir assets/img/og.jpg desde tools/og/og.html)
```

## Cambiar contenido
Abrí `js/content.js`. Cada bloque está comentado. Los números de WhatsApp van sin 0 ni 15; el `+54 9` y el mensaje precargado los arma la web.

## Cargar trabajos
En `js/content.js` → `trabajos.items`: completá `cliente`, `descripcion`, `archivo` (y `poster` para reels) y poné `pendiente: false`. Los reels van en `assets/video/` (MP4 liviano), placas y capturas en `assets/img/`.
**Las capturas de resultados de Meta Ads tienen que subirse YA difuminadas** (nombres, teléfonos, importes sensibles): un desenfoque por CSS no protege nada, la imagen original igual se descarga.

## Sedes, fotos del equipo y testimonios
- **Sedes:** `js/content.js` → `sedes`. Para abrir una sede nueva: agregala con sus coordenadas y `estado: 'pronto'`; cuando abra, `estado: 'activa'` y su WhatsApp/Instagram.
- **Detrás de escena:** solo fotos reales del equipo (ver `assets/IMAGE_PROMPTS.md`).
- **Testimonios:** solo reales y con permiso. El formato está comentado en `content.js` → `testimonios`.

## Preguntas frecuentes y cupos
- **FAQ:** `content.js` → `faq.items`. Completá `respuesta` y poné `pendiente: false`.
- **Cupos:** `content.js` → `cupos`. Poné los números reales (`disponibles`, `total`) y `pendiente: false`. Si `disponibles` es 0, se muestra "Lista de espera". `mes: 'auto'` y `anio: 'auto'` usan el mes y el año en curso (en enero de 2027 dice "Cupos · Enero 2027" solo). El © del footer y los "años trabajando" también se actualizan solos.

## Cambiar una foto
1. Guardá la foto original en `assets/src/` con el nombre de destino (ver `assets/IMAGE_PROMPTS.md`, por ejemplo `hero.jpg`).
2. `npm install` (una sola vez) y `npm run images`.

## Ver en local
```bash
python3 -m http.server 8080
```
y abrí http://localhost:8080

## Fases
1. ✅ Setup, tokens, tipografías, `content.js`, navbar y hero con animaciones
2. ✅ Marquee, números, servicios
3. ✅ Sistema Furor, trabajos
4. ✅ Sedes (mapa interactivo + Córdoba próximamente), detrás de escena, testimonios
5. ✅ Para quién es, FAQ, cupos, CTA final, footer, botón flotante
6. ✅ Pulido, responsive, performance, accesibilidad, imagen OG y deploy

## Imagen para compartir y dominio
- La imagen que aparece al mandar el link por WhatsApp es `assets/img/og.jpg`. Para cambiar el texto, editá `tools/og/og.html` y corré `npm run og`.
- Las URLs absolutas (canonical, `og:url`, `og:image`, JSON-LD) apuntan a `https://furormarketing.github.io/furor-web/landing/`. Si se conecta un dominio propio, cambialas en el `<head>` de `index.html`.

## Rendimiento (Lighthouse mobile, fase 6)
Performance 98 · Accesibilidad 100 · Buenas prácticas 100 · SEO 100 · LCP 1,1 s · CLS 0,009.
El titular del hero entra con CSS (no espera al JS) porque es el elemento LCP.

## Créditos
- Mapa de sedes: provincias de [Natural Earth](https://www.naturalearthdata.com/) (dominio público).
- Íconos: [Lucide](https://lucide.dev) (ISC) y [Simple Icons](https://simpleicons.org) (CC0).

## Publicación
La landing se publica en la carpeta `landing/` de la rama `main` → https://furormarketing.github.io/furor-web/landing/
La portada actual y la app (`app/`) no se tocan. Para actualizarla: copiar `index.html`, `css/`, `js/` y `assets/` (sin `assets/src`) a `main:landing/`.
