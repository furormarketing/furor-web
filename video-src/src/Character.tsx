// =============================================================================
// PRESENTADOR · personaje vectorial ficticio con remera de Furor
// - Respira, parpadea, mueve la boca con la voz (amplitud del audio)
// - Señala con el brazo derecho los puntos que le pasan en `points`
// - Saluda con el otro brazo al final
// El logo de la remera es el PNG original, solo escalado.
// =============================================================================
import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { useWindowedAudioData, visualizeAudioWaveform } from '@remotion/media-utils';
import { C, f, VOICE_OFFSET } from './theme';

export type Point = { from: number; to: number; x: number; y: number };

const SKIN = '#D9A27E';
const SKIN_D = '#C48964';
const HAIR = '#251912';

// Posición y escala del personaje en pantalla
export const CHAR = { x: 1395, y: 205, s: 0.97 };
// Hombro del brazo que señala, en coordenadas del SVG del personaje
const SHOULDER = { x: 108, y: 392 };

const angleTo = (x: number, y: number) => {
  const sx = CHAR.x + SHOULDER.x * CHAR.s;
  const sy = CHAR.y + SHOULDER.y * CHAR.s;
  return (Math.atan2(-(x - sx), y - sy) * 180) / Math.PI;
};

export const Character: React.FC<{ points: Point[]; waveFrom: number; dark?: number }> = ({ points, waveFrom }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  /* ---- Boca: amplitud de la voz ---- */
  const { audioData, dataOffsetInSeconds } = useWindowedAudioData({
    src: staticFile('voz.mp3'),
    frame: frame - VOICE_OFFSET * fps,
    fps,
    windowInSeconds: 10,
  });
  let open = 0;
  if (audioData && frame >= VOICE_OFFSET * fps) {
    const wave = visualizeAudioWaveform({
      fps,
      frame: frame - VOICE_OFFSET * fps,
      audioData,
      numberOfSamples: 16,
      windowInSeconds: 1 / fps,
      dataOffsetInSeconds,
    });
    const amp = wave.reduce((a, v) => a + Math.abs(v), 0) / wave.length;
    open = Math.min(1, amp * 5.5);
  }

  /* ---- Entrada desde abajo ---- */
  const enter = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 90 } });

  /* ---- Respiración, balanceo, parpadeo ---- */
  const breathe = Math.sin(frame / 22) * 3;
  const sway = Math.sin(frame / 47) * 1.6;
  const blinkCycle = frame % 118;
  const blink = blinkCycle < 5 ? Math.abs(Math.cos((blinkCycle / 5) * Math.PI)) : 1;

  /* ---- Brazo que señala ---- */
  const REST = 6;
  let angle = REST;
  let point = 0;
  for (const p of points) {
    const a = spring({ frame: frame - f(p.from), fps, config: { damping: 15, stiffness: 120 } });
    const b = spring({ frame: frame - f(p.to), fps, config: { damping: 18, stiffness: 110 } });
    const w = Math.max(0, a - b);
    if (w > 0.001) {
      angle = angle + (angleTo(p.x, p.y) - angle) * w;
      point = Math.max(point, w);
    }
  }
  // Mientras señala, la mirada va hacia el tablero
  const look = -point * 5;

  /* ---- Saludo final con el otro brazo ---- */
  const wv = spring({ frame: frame - waveFrom, fps, config: { damping: 14, stiffness: 100 } });
  const waveAngle = -wv * 118 + (wv > 0.5 ? Math.sin((frame - waveFrom) / 4.5) * 14 * wv : 0);

  const brow = interpolate(open, [0, 1], [0, -5]) + (point > 0.5 ? -3 : 0);

  return (
    <div
      style={{
        position: 'absolute',
        left: CHAR.x,
        top: CHAR.y,
        width: 500 * CHAR.s,
        height: 900 * CHAR.s,
        transform: `translateY(${(1 - enter) * 700}px)`,
      }}
    >
      {/* sombra en el piso */}
      <svg viewBox="0 0 500 900" width="100%" height="100%" style={{ overflow: 'visible' }}>
        <g transform={`translate(0 ${breathe * 0.4})`}>
          {/* ===== Brazo que saluda (lado derecho de la imagen) ===== */}
          <g transform={`rotate(${waveAngle} 392 392)`}>
            <rect x={364} y={380} width={58} height={130} rx={26} fill={C.g800} />
            <rect x={372} y={490} width={44} height={250} rx={22} fill={SKIN} />
            <ellipse cx={394} cy={752} rx={30} ry={34} fill={SKIN} />
            {/* dedos abiertos al saludar */}
            {wv > 0.3 &&
              [-18, -6, 6, 18].map((dx, i) => (
                <rect key={i} x={394 + dx - 6} y={772} width={12} height={32} rx={6} fill={SKIN} />
              ))}
          </g>

          {/* ===== Torso: remera verde de Furor ===== */}
          <path d="M120 372 Q250 338 380 372 Q418 386 420 440 L414 900 L86 900 L80 440 Q82 386 120 372Z" fill={C.g700} />
          {/* sombra lateral de la remera */}
          <path d="M330 362 Q400 380 418 440 L414 900 L360 900 Q372 640 330 362Z" fill="#000" opacity={0.12} />
          {/* cuello de la remera */}
          <path d="M205 350 Q250 392 295 350" fill="none" stroke={C.g900} strokeWidth={14} strokeLinecap="round" />
          {/* logo original de Furor, solo escalado */}
          <foreignObject x={198} y={440} width={104} height={104}>
            <Img src={staticFile('logo-furor.png')} style={{ width: 104, height: 104, display: 'block' }} />
          </foreignObject>

          {/* ===== Cabeza ===== */}
          <g transform={`rotate(${sway + look * 0.4} 250 340)`}>
            <rect x={222} y={292} width={56} height={70} rx={20} fill={SKIN_D} />
            {/* orejas */}
            <ellipse cx={163} cy={218} rx={17} ry={26} fill={SKIN_D} />
            <ellipse cx={337} cy={218} rx={17} ry={26} fill={SKIN_D} />
            {/* cara */}
            <ellipse cx={250} cy={210} rx={88} ry={104} fill={SKIN} />
            {/* pelo */}
            <path d="M160 214 Q150 104 246 92 Q350 88 342 214 Q336 168 318 150 Q282 170 228 156 Q196 150 178 170 Q166 186 160 214Z" fill={HAIR} />
            <path d="M190 120 Q236 70 300 96 Q262 98 236 118Z" fill={HAIR} />
            {/* barba corta */}
            <path d="M172 236 Q178 316 250 318 Q322 316 328 236 Q318 290 250 292 Q182 290 172 236Z" fill={HAIR} opacity={0.22} />
            {/* cejas */}
            <g transform={`translate(${look} ${brow})`}>
              <rect x={194} y={176} width={42} height={9} rx={4.5} fill={HAIR} transform="rotate(-6 215 180)" />
              <rect x={264} y={176} width={42} height={9} rx={4.5} fill={HAIR} transform="rotate(6 285 180)" />
            </g>
            {/* ojos */}
            <g transform={`translate(0 ${212 * (1 - blink)}) scale(1 ${blink})`}>
              <ellipse cx={215} cy={212} rx={14} ry={10} fill="#fff" />
              <ellipse cx={285} cy={212} rx={14} ry={10} fill="#fff" />
              <circle cx={215 + look} cy={213} r={7} fill={C.ink} />
              <circle cx={285 + look} cy={213} r={7} fill={C.ink} />
              <circle cx={217 + look} cy={210} r={2} fill="#fff" />
              <circle cx={287 + look} cy={210} r={2} fill="#fff" />
            </g>
            {/* nariz */}
            <path d="M250 222 Q244 248 252 254" fill="none" stroke={SKIN_D} strokeWidth={5} strokeLinecap="round" />
            {/* boca: sonrisa + apertura según la voz */}
            <g transform="translate(250 274)">
              {open > 0.08 ? (
                <>
                  <path d={`M-24 0 Q0 ${6 + open * 26} 24 0 Q0 -4 -24 0Z`} fill="#5A2620" />
                  <path d="M-18 1 Q0 -2 18 1 L16 5 Q0 3 -16 5Z" fill="#fff" />
                </>
              ) : (
                <path d="M-22 -2 Q0 12 22 -2" fill="none" stroke="#5A2620" strokeWidth={5} strokeLinecap="round" />
              )}
            </g>
          </g>

          {/* ===== Brazo que señala (lado izquierdo de la imagen) ===== */}
          <g transform={`rotate(${angle} ${SHOULDER.x} ${SHOULDER.y})`}>
            <rect x={SHOULDER.x - 29} y={SHOULDER.y - 12} width={58} height={130} rx={26} fill={C.g800} />
            <rect x={SHOULDER.x - 22} y={SHOULDER.y + 100} width={44} height={250} rx={22} fill={SKIN} />
            <ellipse cx={SHOULDER.x} cy={SHOULDER.y + 362} rx={28} ry={32} fill={SKIN} />
            {/* dedo índice: se estira al señalar */}
            <rect x={SHOULDER.x - 7} y={SHOULDER.y + 370} width={14} height={18 + 34 * point} rx={7} fill={SKIN} />
          </g>
        </g>
      </svg>
    </div>
  );
};
