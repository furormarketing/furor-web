# Video "Cómo trabajamos" (Remotion)

Video explicativo de Furor (2:16, 1920×1080) con presentador vectorial (chomba de Furor, dos brazos: uno señala y otro gesticula), pizarra animada, cámara con distintos planos (primer plano, general y zooms) y voz con IA (ElevenLabs, voz "Franco", español argentino, tono enérgico).

- Guion y marcas de tiempo por palabra: `src/words.ts`
- Escenas: `src/scenes.tsx` · Presentador: `src/Character.tsx` · Fondo/subtítulos: `src/Board.tsx`
- Voz: `public/voz.mp3`

```bash
npm install
npx remotion studio          # vista previa
npx remotion render ComoTrabajamos out/como-trabajamos-1080.mp4 --crf=20
```

Versión web (la que usa la landing en `assets/video/`):
```bash
ffmpeg -i out/como-trabajamos-1080.mp4 -vf scale=1280:-2 -c:v libx264 -crf 24 -preset slow -c:a aac -b:a 128k -movflags +faststart ../assets/video/como-trabajamos.mp4
```
Si cambia el texto de la voz, hay que generar de nuevo `voz.mp3` y actualizar `words.ts` con la transcripción.
