# Imágenes de la landing: prompts listos

**Cómo cargar una imagen:** guardá la foto original (la mejor calidad que tengas) en `assets/src/` con el **nombre de destino** de la tabla (por ejemplo `assets/src/hero.jpg`) y corré `npm run images`. El script genera en `assets/img/` las versiones AVIF + WebP en varios anchos y un JPG de respaldo, cada una de menos de 250 KB.

## Estilo común (pegalo al final de cada prompt)

> Editorial realistic photography, warm natural light, 35–50mm lens, shallow depth of field, green and neutral tones in the scene, subtle film grain, authentic and slightly imperfect, no legible text, no third-party logos, no plastic AI sheen. Fictional Argentine people aged 25–40, casual-professional clothing, modern but believable office (not Silicon Valley).

Reglas: solo personas ficticias. Nunca personas reales ni famosos, y nunca presentar a una persona generada como si fuera un cliente real.

| # | Archivo destino (`assets/src/`) | Relación | Prompt |
|---|---|---|---|
| 1 | `hero.jpg` | 16:9 | A marketing specialist seen from behind at a three-quarter angle, sitting at a wooden desk in a small office with plants, looking at a large monitor with an abstract ad-campaign performance dashboard (line and bar charts, no readable text). A smartphone on the desk shows a messaging chat with green bubbles (no logos). |
| 2 | `servicio-meta-ads.jpg` | 4:3 | Close-up of hands on a keyboard; out-of-focus screen behind shows rising performance charts in green tones. |
| 3 | `servicio-contenido.jpg` | 4:5 | Content creator recording a vertical reel with a smartphone on a handheld gimbal inside a small local shop (café or clothing store), the shop owner smiling in soft focus. |
| 4 | `servicio-diseno.jpg` | 4:3 | Graphic designer working on social media post layouts on a tablet with a stylus, color swatches in greens and creams on the desk. |
| 5 | `servicio-setter.jpg` | 4:3 | Person with over-ear headphones replying to customer messages on a phone and laptop, focused and friendly, chat bubbles visible but unreadable. |
| 6 | `servicio-web.jpg` | 4:3 | Laptop on a desk showing a website under construction (wireframe blocks, no readable text), notebook with sketches beside it. |
| 7.1 | `paso-01-diagnostico.jpg` | 4:3 | Two people at a table reviewing printed charts and a laptop in a first meeting, notes and coffee. |
| 7.2 | `paso-02-oferta.jpg` | 4:3 | Whiteboard session: hands arranging sticky notes into a clear offer structure. |
| 7.3 | `paso-03-creativos.jpg` | 4:3 | Desk with phone mockups and printed ad drafts in green and cream tones, a designer choosing between them. |
| 7.4 | `paso-04-campana.jpg` | 4:3 | Monitor with an ad manager style interface (abstract, unreadable), cursor launching a campaign. |
| 7.5 | `paso-05-setter.jpg` | 4:3 | Setter answering WhatsApp-style chats on a phone, headphones on, soft window light. |
| 7.6 | `paso-06-seguimiento.jpg` | 4:3 | Close-up of a CRM-like board on a laptop with cards moving to a "won" column (no readable text). |
| 7.7 | `paso-07-optimizacion.jpg` | 4:3 | Analyst pointing at a graph on a screen during a short team review, green accent lighting. |
| 7.8 | `paso-08-escalar.jpg` | 4:3 | Small team celebrating quietly around a laptop, upward graph on screen, warm late-afternoon light. |
| 8.1 | `sede-tucuman.jpg` | 4:3 | San Miguel de Tucumán at golden hour: Plaza Independencia palms and the Casa de Gobierno, green hills (cerros) in the background. No recognizable people. |
| 8.2 | `sede-salta.jpg` | 4:3 | Salta city: colonial architecture with arcades and the cathedral, mountains behind, warm light. No recognizable people. |
| 8.3 | `sede-sde.jpg` | 4:3 | Santiago del Estero: the riverside promenade (costanera) by the Dulce river at sunset, city skyline. No recognizable people. |
| 9.1 | `bts-reunion.jpg` | 3:2 | Team meeting in a small office, laptops open, natural conversation, candid. |
| 9.2 | `bts-edicion.jpg` | 4:5 | Video editor at a desk with a timeline on screen (unreadable), headphones, dim room with window light. |
| 9.3 | `bts-producto.jpg` | 3:2 | Product photo session: softbox, a product on a table, photographer adjusting the light. |
| 9.4 | `bts-grabacion.jpg` | 4:5 | Recording a reel outdoors in a city street with a phone on a tripod, presenter mid-sentence. |
| 9.5 | `bts-oficina.jpg` | 3:2 | Wide shot of the office: plants, desks, monitors, warm late-afternoon light, nobody looking at the camera. |

> Nota: la foto del hero ya se generó una vez con Canva (ver el chat de la Fase 1). Si te gusta, descargala en alta y guardala como `assets/src/hero.jpg`.
