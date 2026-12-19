// =============================================================================
// VIDEO "Cómo trabajamos" · Furor Marketing (1920×1080, 30 fps)
// Voz: public/voz.mp3 (arranca en el segundo 1). Escenas en scenes.tsx.
// La cámara alterna planos: general, primer plano del presentador y zooms.
// =============================================================================
import React from 'react';
import { AbsoluteFill, Easing, Html5Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/fonts';
import { Captions, Header, Paper, ProgressBar, Wipes, useSceneVisible } from './Board';
import { Character, Point, Span } from './Character';
import { C, f, TOTAL_FRAMES } from './theme';
import {
  CBA_XY, CONFIANZA_Y, CTA_BTN, Cierre, Confianza, EQUIPO_SAT, Equipo, Finalidad, GANCHO, Gancho, HUB, Historia,
  MAP_CENTER, NODES, OverlayCU, PQ_Y, ParaQuien, SEDES_XY, STEPS, STEP_CARD, Sistema,
} from './scenes';

loadFont({ family: 'Montserrat', url: staticFile('montserrat-latin-var.woff2'), weight: '400 700' });

/* ---------------------------------------------------------------------------
   CÁMARA · [segundo de voz, zoom, foco x, foco y, corte|suave, primer plano]
   --------------------------------------------------------------------------- */
type K = [number, number, number, number, 'cut' | 'ease', number];
const CU = (t: number): K => [t, 2, 1440, 540, 'cut', 1];
const WIDE = (t: number, mode: 'cut' | 'ease' = 'cut'): K => [t, 1, 960, 540, mode, 0];
const CAM: K[] = [
  WIDE(-1),
  CU(0),
  WIDE(3.3),
  [8.9, 1.12, 900, 560, 'ease', 0],
  WIDE(10.4),
  [15.3, 1.45, MAP_CENTER.x, MAP_CENTER.y, 'ease', 0],
  WIDE(20.3, 'ease'),
  WIDE(24.0),
  [29.9, 1.3, 710, 600, 'ease', 0],
  [33.0, 1.3, 1100, 580, 'ease', 0],
  [35.06, 1.5, HUB.x, HUB.y + 10, 'cut', 0],
  WIDE(37.6, 'ease'),
  [50.9, 1.2, 760, 700, 'ease', 0],
  CU(52.97),
  WIDE(54.7),
  ...STEPS.flatMap((s): K[] => [WIDE(s.at), [s.at + 1.3, 1.15, STEP_CARD.x, STEP_CARD.y + 100, 'ease', 0]]),
  CU(103.79),
  WIDE(107.5),
  [114.3, 1.15, 900, 600, 'ease', 0],
  WIDE(117.85),
  [121.0, 1.12, 700, 600, 'ease', 0],
  CU(126.1),
  WIDE(127.15),
];
const EASE_S = 0.9;
const clampFocus = (z: number, x: number, y: number) => ({
  x: Math.min(1920 - 960 / z, Math.max(960 / z, x)),
  y: Math.min(1080 - 540 / z, Math.max(540 / z, y)),
});
type Cam = { z: number; x: number; y: number; cu: number };
const camAt = (t: number): Cam => {
  let st: Cam = { z: 1, x: 960, y: 540, cu: 0 };
  for (let i = 0; i < CAM.length; i++) {
    const [kt, z, x, y, mode, cu] = CAM[i];
    if (kt > t) break;
    const target = { z, ...clampFocus(z, x, y), cu };
    if (mode === 'cut') {
      st = target;
    } else {
      // estado de partida = el que había al llegar a este keyframe
      const from = st;
      const end = Math.min(t, CAM[i + 1] ? CAM[i + 1][0] : Infinity);
      const p = Easing.inOut(Easing.cubic)(Math.min(1, (end - kt) / EASE_S));
      st = { z: from.z + (target.z - from.z) * p, x: from.x + (target.x - from.x) * p, y: from.y + (target.y - from.y) * p, cu: from.cu + (target.cu - from.cu) * p };
    }
  }
  return st;
};

const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const t = frame / 30 - 1;
  const c = camAt(t);
  // deriva muy leve para que el plano "respire"
  const z = c.z * (1 + 0.006 * Math.sin(frame / 70));
  const tx = 960 - c.x * z;
  const ty = 540 - c.y * z;
  return (
    <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: '0 0' }}>
      {children}
    </AbsoluteFill>
  );
};
/* El encabezado se oculta cuando la cámara se acerca (evita que se pise con los títulos) */
const HeaderCam: React.FC<{ dark: number }> = ({ dark }) => {
  const frame = useCurrentFrame();
  const c = camAt(frame / 30 - 1);
  const o = Math.max(0, 1 - (c.z - 1) / 0.08) * (1 - c.cu) + c.cu;
  return <AbsoluteFill style={{ opacity: o }}><Header dark={dark} /></AbsoluteFill>;
};
const BoardFade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const c = camAt(frame / 30 - 1);
  return <AbsoluteFill style={{ opacity: 1 - c.cu }}>{children}</AbsoluteFill>;
};

/* ---------------------------------------------------------------------------
   PRESENTADOR · a dónde señala, cuándo gesticula y cuándo asiente
   --------------------------------------------------------------------------- */
const POINTS: Point[] = [
  { from: 3.4, to: 5.0, ...GANCHO.likes },
  { from: 6.8, to: 8.9, ...GANCHO.clientes },
  { from: 9.0, to: 10.2, x: 1000, y: 760 },
  { from: 11.1, to: 12.6, x: 330, y: 330 },
  ...SEDES_XY.map((s, i, arr) => ({ from: s.at, to: (arr[i + 1]?.at ?? s.at + 1.4) - 0.05, x: s.x, y: s.y })),
  { from: CBA_XY.at, to: 20.2, x: CBA_XY.x, y: CBA_XY.y },
  { from: 20.7, to: 23.4, x: 330, y: 700 },
  { from: 26.64, to: 27.6, x: NODES[0].x, y: 570 },
  { from: 27.76, to: 29.9, x: NODES[1].x, y: 570 },
  { from: 30.0, to: 32.8, x: 710, y: 840 },
  { from: 34.16, to: 35.0, x: NODES[2].x, y: 570 },
  { from: 35.96, to: 37.7, x: HUB.x, y: HUB.y },
  ...EQUIPO_SAT.map((s, i, arr) => ({ from: s.at, to: (arr[i + 1]?.at ?? 50.7) - 0.05, x: s.x + 150, y: s.y })),
  { from: 50.95, to: 52.6, x: HUB.x, y: HUB.y + 340 },
  ...STEPS.flatMap((s, i) => {
    const next = STEPS[i + 1]?.at ?? 103.7;
    return [
      { from: s.at, to: s.at + 1.1, x: s.x, y: s.y },
      { from: s.at + 1.5, to: Math.min(s.at + 3.4, next - 0.3), x: 1190, y: 575 },
    ];
  }),
  { from: 108.72, to: 109.9, x: 400, y: PQ_Y.si[0] },
  { from: 110.04, to: 111.7, x: 400, y: PQ_Y.si[1] },
  { from: 111.92, to: 113.8, x: 400, y: PQ_Y.si[2] },
  { from: 115.72, to: 117.6, x: 400, y: PQ_Y.no },
  { from: 119.44, to: 120.4, x: 600, y: CONFIANZA_Y[0] },
  { from: 120.56, to: 122.2, x: 600, y: CONFIANZA_Y[1] },
  { from: 122.4, to: 125.6, x: 600, y: CONFIANZA_Y[2] },
  { from: 127.3, to: 131.0, x: CTA_BTN.x, y: CTA_BTN.y },
];
const GESTURES: Span[] = [
  [3.4, 5.2], [12.8, 14.5], [24.1, 26.2], [35.2, 37.7], [53.0, 54.6], [60.3, 63.9], [65.6, 69.2], [70.9, 74.6],
  [76.7, 79.5], [80.9, 85.9], [87.4, 91.1], [92.0, 97.5], [100.9, 103.7], [103.9, 107.4], [117.9, 119.3], [126.2, 127.1],
].map(([from, to]) => ({ from, to }));
const NODS = [2.64, 6.0, 8.99, 11.12, 19.52, 20.72, 25.24, 34.16, 37.4, 50.95, 55.36, 56.16, 99.84, 106.72, 114.32, 118.16, 126.26, 132.32];

const Scene: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => {
  const visible = useSceneVisible(id);
  if (!visible) return null;
  return <AbsoluteFill>{children}</AbsoluteFill>;
};

export const FurorVideo: React.FC<{ clean?: boolean }> = ({ clean = false }) => {
  const frame = useCurrentFrame();
  const dark = interpolate(frame, [f(126.1) - 1, f(126.1)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <Camera>
        <Paper dark={dark} />
        <BoardFade>
          <Scene id="gancho"><Gancho /></Scene>
          <Scene id="historia"><Historia /></Scene>
          <Scene id="finalidad"><Finalidad /></Scene>
          <Scene id="equipo"><Equipo /></Scene>
          <Scene id="sistema"><Sistema /></Scene>
          <Scene id="paraquien"><ParaQuien /></Scene>
          <Scene id="confianza"><Confianza /></Scene>
          <Scene id="cierre"><Cierre /></Scene>
        </BoardFade>
        <Character points={POINTS} gestures={GESTURES} nods={NODS} waveFrom={f(132.2)} />
      </Camera>
      {/* Portada (clean): sin encabezado ni subtítulos, texto más adentro por el recorte de la web */}
      <OverlayCU left={clean ? 230 : 110} />
      {!clean && <HeaderCam dark={dark} />}
      <Wipes />
      {!clean && <Captions dark={dark} />}
      {!clean && <ProgressBar />}
      <Sequence from={f(0)} durationInFrames={TOTAL_FRAMES - f(0)}>
        <Html5Audio src={staticFile('voz.mp3')} />
      </Sequence>
    </AbsoluteFill>
  );
};
