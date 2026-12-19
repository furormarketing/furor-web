// =============================================================================
// PRESENTADOR · personaje vectorial ficticio con chomba (polo) de Furor
// - Respira, parpadea, cabecea y rebota con la energía de la voz
// - Brazo izquierdo (lado izq. de la imagen): señala lo que le pasan en `points`
// - Brazo derecho: gesticula (mano abierta) en `gestures` y saluda al final
// El logo de la chomba es el PNG original, solo escalado.
// =============================================================================
import React from 'react';
import { Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { useWindowedAudioData, visualizeAudioWaveform } from '@remotion/media-utils';
import { C, f, VOICE_OFFSET } from './theme';

export type Point = { from: number; to: number; x: number; y: number };
export type Span = { from: number; to: number };

const SKIN = '#D9A27E';
const SKIN_D = '#C48964';
const HAIR = '#251912';
const POLO = C.g700;
const POLO_D = C.g800;

// Posición y escala del personaje en pantalla (plano general)
export const CHAR = { x: 1395, y: 205, s: 0.97 };
// Hombros en coordenadas del SVG del personaje
const SL = { x: 104, y: 392 };
const SR = { x: 396, y: 392 };
const UPPER = 200;
const FORE = 190;

const angleTo = (x: number, y: number) => {
  const sx = CHAR.x + SL.x * CHAR.s;
  const sy = CHAR.y + SL.y * CHAR.s;
  return (Math.atan2(-(x - sx), y - sy) * 180) / Math.PI;
};

/** Peso 0→1→0 de un tramo con resortes de entrada y salida */
const useSpanWeight = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (from: number, to: number) => {
    const a = spring({ frame: frame - f(from), fps, config: { damping: 15, stiffness: 120 } });
    const b = spring({ frame: frame - f(to), fps, config: { damping: 18, stiffness: 110 } });
    return Math.max(0, a - b);
  };
};

/** Brazo de dos tramos: hombro → codo → mano. `open` = mano abierta */
const Arm: React.FC<{ sx: number; sy: number; shoulder: number; elbow: number; finger?: number; open?: number; side: 'l' | 'r' }> = ({ sx, sy, shoulder, elbow, finger = 0, open = 0, side }) => (
  <g transform={`rotate(${shoulder} ${sx} ${sy})`}>
    {/* manga de la chomba con puño en contraste */}
    <path d={`M${sx - 34} ${sy - 14} Q${sx} ${sy - 30} ${sx + 34} ${sy - 14} L${sx + 30} ${sy + 118} L${sx - 30} ${sy + 118} Z`} fill={POLO} />
    <rect x={sx - 31} y={sy + 104} width={62} height={14} rx={4} fill={C.g300} />
    <rect x={sx - 21} y={sy + 112} width={42} height={UPPER - 100} rx={21} fill={SKIN} />
    <g transform={`rotate(${elbow} ${sx} ${sy + UPPER})`}>
      <rect x={sx - 20} y={sy + UPPER - 22} width={40} height={FORE + 20} rx={20} fill={SKIN} />
      {/* mano */}
      <g transform={`translate(${sx} ${sy + UPPER + FORE + 8})`}>
        <ellipse cx={0} cy={0} rx={26} ry={30} fill={SKIN} />
        {/* pulgar */}
        <ellipse cx={side === 'l' ? 22 : -22} cy={-6} rx={9} ry={16} fill={SKIN_D} transform={`rotate(${side === 'l' ? -25 : 25})`} />
        {/* índice estirado (señalar) */}
        {finger > 0.02 && <rect x={-7} y={14} width={14} height={14 + 36 * finger} rx={7} fill={SKIN} />}
        {/* dedos abiertos (gesto / saludo) */}
        {open > 0.05 &&
          [-17, -6, 5, 16].map((dx, i) => (
            <rect key={i} x={dx - 6} y={14} width={12} height={10 + 26 * open} rx={6} fill={SKIN} />
          ))}
      </g>
    </g>
  </g>
);

export const Character: React.FC<{ points: Point[]; gestures: Span[]; nods: number[]; waveFrom: number }> = ({ points, gestures, nods, waveFrom }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const weight = useSpanWeight();

  /* ---- Energía de la voz (boca, rebote, cejas) ---- */
  const { audioData, dataOffsetInSeconds } = useWindowedAudioData({
    src: staticFile('voz.mp3'),
    frame: frame - VOICE_OFFSET * fps,
    fps,
    windowInSeconds: 10,
  });
  let open = 0;
  if (audioData && frame >= VOICE_OFFSET * fps) {
    const wave = visualizeAudioWaveform({ fps, frame: frame - VOICE_OFFSET * fps, audioData, numberOfSamples: 16, windowInSeconds: 1 / fps, dataOffsetInSeconds });
    const amp = wave.reduce((a, v) => a + Math.abs(v), 0) / wave.length;
    open = Math.min(1, amp * 5);
  }

  /* ---- Entrada, respiración, balanceo, parpadeo ---- */
  const enter = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 90 } });
  const breathe = Math.sin(frame / 22) * 3;
  const sway = Math.sin(frame / 40) * 2.2;
  const blinkCycle = frame % 104;
  const blink = blinkCycle < 5 ? Math.abs(Math.cos((blinkCycle / 5) * Math.PI)) : 1;

  /* ---- Cabeceos de énfasis (asentir en palabras clave) ---- */
  let nod = 0;
  for (const n of nods) {
    const d = frame - f(n);
    if (d >= 0 && d < 16) nod += Math.sin((d / 16) * Math.PI) * 7;
  }
  const bounce = -open * 6 - nod * 0.6;

  /* ---- Brazo que señala ---- */
  const REST_L = 10;
  let aL = REST_L;
  let point = 0;
  for (const p of points) {
    const w = weight(p.from, p.to);
    if (w > 0.001) {
      aL = aL + (angleTo(p.x, p.y) - aL) * w;
      point = Math.max(point, w);
    }
  }
  const elbowL = 14 * (1 - point); // relajado: codo apenas doblado; señalando: recto

  /* ---- Brazo que gesticula / saluda ---- */
  let g = 0;
  for (const s of gestures) g = Math.max(g, weight(s.from, s.to));
  const wv = spring({ frame: frame - waveFrom, fps, config: { damping: 14, stiffness: 100 } });
  const beat = Math.sin(frame / 5) * 6 * open; // la mano acompaña el ritmo al hablar
  let aR = -10 - 14 * g; // hombro: un poco hacia afuera
  let eR = -10 + (112 + beat) * g; // codo: antebrazo cruza adelante con la mano abierta
  // Saludo final: brazo arriba y mano que se mueve
  aR = aR + (-120 - aR) * wv;
  eR = eR + (-25 + Math.sin((frame - waveFrom) / 4.2) * 22 - eR) * wv;
  const openR = Math.max(g, wv);

  const look = -point * 5;
  const brow = -open * 6 - (point > 0.5 ? 3 : 0) - nod * 0.4;

  return (
    <div style={{ position: 'absolute', left: CHAR.x, top: CHAR.y, width: 500 * CHAR.s, height: 900 * CHAR.s, transform: `translateY(${(1 - enter) * 700}px)` }}>
      <svg viewBox="0 0 500 900" width="100%" height="100%" style={{ overflow: 'visible' }}>
        <g transform={`translate(0 ${breathe * 0.4 + bounce})`}>
          {/* ===== Torso: chomba verde de Furor ===== */}
          <path d="M118 372 Q250 340 382 372 Q416 386 418 440 L414 900 L86 900 L82 440 Q84 386 118 372Z" fill={POLO} />
          <path d="M332 364 Q398 382 416 440 L414 900 L362 900 Q372 640 332 364Z" fill="#000" opacity={0.12} />
          {/* tapeta con botones */}
          <rect x={238} y={352} width={24} height={128} rx={6} fill={POLO_D} />
          {[384, 418, 452].map((y) => (
            <circle key={y} cx={250} cy={y} r={5.5} fill={C.g100} />
          ))}
          {/* cuello de la chomba (dos solapas) */}
          <path d="M196 340 Q222 352 250 356 L232 404 Q206 384 186 362 Z" fill={POLO_D} />
          <path d="M304 340 Q278 352 250 356 L268 404 Q294 384 314 362 Z" fill={POLO_D} />
          <path d="M196 340 Q222 352 250 356 Q278 352 304 340" fill="none" stroke={C.g300} strokeWidth={4} />
          {/* logo original de Furor en el pecho (solo escalado) */}
          <foreignObject x={296} y={448} width={76} height={76}>
            <Img src={staticFile('logo-furor.png')} style={{ width: 76, height: 76, display: 'block' }} />
          </foreignObject>

          {/* ===== Cabeza ===== */}
          <g transform={`rotate(${sway + look * 0.4} 250 340) translate(0 ${nod * 0.8})`}>
            <rect x={222} y={290} width={56} height={62} rx={20} fill={SKIN_D} />
            <ellipse cx={163} cy={218} rx={17} ry={26} fill={SKIN_D} />
            <ellipse cx={337} cy={218} rx={17} ry={26} fill={SKIN_D} />
            <ellipse cx={250} cy={210} rx={88} ry={104} fill={SKIN} />
            <path d="M160 214 Q150 104 246 92 Q350 88 342 214 Q336 168 318 150 Q282 170 228 156 Q196 150 178 170 Q166 186 160 214Z" fill={HAIR} />
            <path d="M190 120 Q236 70 300 96 Q262 98 236 118Z" fill={HAIR} />
            <path d="M172 236 Q178 316 250 318 Q322 316 328 236 Q318 290 250 292 Q182 290 172 236Z" fill={HAIR} opacity={0.22} />
            {/* cejas: suben con la energía de la voz */}
            <g transform={`translate(${look} ${brow})`}>
              <rect x={194} y={174} width={42} height={9} rx={4.5} fill={HAIR} transform="rotate(-8 215 178)" />
              <rect x={264} y={174} width={42} height={9} rx={4.5} fill={HAIR} transform="rotate(8 285 178)" />
            </g>
            <g transform={`translate(0 ${212 * (1 - blink)}) scale(1 ${blink})`}>
              <ellipse cx={215} cy={212} rx={14} ry={10.5} fill="#fff" />
              <ellipse cx={285} cy={212} rx={14} ry={10.5} fill="#fff" />
              <circle cx={215 + look} cy={213} r={7} fill={C.ink} />
              <circle cx={285 + look} cy={213} r={7} fill={C.ink} />
              <circle cx={217 + look} cy={210} r={2} fill="#fff" />
              <circle cx={287 + look} cy={210} r={2} fill="#fff" />
            </g>
            <path d="M250 222 Q244 248 252 254" fill="none" stroke={SKIN_D} strokeWidth={5} strokeLinecap="round" />
            {/* mejillas */}
            <ellipse cx={196} cy={252} rx={16} ry={9} fill="#E58F6F" opacity={0.25} />
            <ellipse cx={304} cy={252} rx={16} ry={9} fill="#E58F6F" opacity={0.25} />
            {/* boca: sonrisa amplia; se abre con la voz */}
            <g transform="translate(250 272)">
              {open > 0.08 ? (
                <>
                  <path d={`M-30 -2 Q0 ${10 + open * 28} 30 -2 Q0 4 -30 -2Z`} fill="#5A2620" />
                  <path d="M-24 0 Q0 4 24 0 L22 6 Q0 9 -22 6Z" fill="#fff" />
                </>
              ) : (
                <path d="M-28 -4 Q0 18 28 -4" fill="none" stroke="#5A2620" strokeWidth={5.5} strokeLinecap="round" />
              )}
            </g>
          </g>

          {/* ===== Brazos (delante del torso, los dos visibles) ===== */}
          <Arm side="r" sx={SR.x} sy={SR.y} shoulder={aR} elbow={eR} open={openR} />
          <Arm side="l" sx={SL.x} sy={SL.y} shoulder={aL} elbow={elbowL} finger={point} />
        </g>
      </svg>
    </div>
  );
};
