// =============================================================================
// VIDEO "Cómo trabajamos" · Furor Marketing (1920×1080, 30 fps)
// Voz: public/voz.mp3 (arranca en el segundo 1). Escenas en scenes.tsx.
// =============================================================================
import React from 'react';
import { AbsoluteFill, Html5Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/fonts';
import { Captions, Header, Paper, ProgressBar, Wipes, useSceneVisible } from './Board';
import { Character, Point } from './Character';
import { C, f, TOTAL_FRAMES } from './theme';
import { CONFIANZA_Y, CTA_BTN, Cierre, Confianza, EQUIPO_SAT, Equipo, Finalidad, Gancho, Historia, SISTEMA_STEPS, Sistema, mapXY } from './scenes';

loadFont({ family: 'Montserrat', url: staticFile('montserrat-latin-var.woff2'), weight: '400 700' });

/* Hacia dónde señala el presentador (segundos de voz → punto en pantalla) */
const POINTS: Point[] = [
  { from: 1.3, to: 2.1, x: 400, y: 470 },
  { from: 2.3, to: 3.6, x: 1000, y: 470 },
  { from: 6.6, to: 9.0, x: 420, y: 330 },
  { from: 11.4, to: 12.3, ...mapXY(-65.22, -26.82) },
  { from: 12.4, to: 13.0, ...mapXY(-65.41, -24.79) },
  { from: 13.1, to: 14.4, ...mapXY(-64.26, -27.8) },
  { from: 14.6, to: 16.1, ...mapXY(-64.18, -31.42) },
  { from: 16.6, to: 19.4, x: 330, y: 700 },
  { from: 22.3, to: 23.2, x: 250, y: 590 },
  { from: 23.6, to: 25.6, x: 710, y: 590 },
  { from: 28.0, to: 28.9, x: 1170, y: 590 },
  ...EQUIPO_SAT.map((s, i, arr) => ({ from: s.at, to: (arr[i + 1]?.at ?? s.at + 1.4) - 0.05, x: s.x, y: s.y })),
  { from: 39.2, to: 40.9, x: 720, y: 860 },
  { from: 41.4, to: 43.2, x: 500, y: 240 },
  ...SISTEMA_STEPS.map((s, i, arr) => ({ from: s.at, to: Math.min(s.at + 1.7, (arr[i + 1]?.at ?? s.at + 1.2) - 0.05), x: s.x, y: s.y })),
  { from: 66.8, to: 68.0, x: 600, y: 240 },
  { from: 68.4, to: 69.4, x: 600, y: CONFIANZA_Y[0] },
  { from: 69.6, to: 71.2, x: 600, y: CONFIANZA_Y[1] },
  { from: 71.5, to: 74.6, x: 600, y: CONFIANZA_Y[2] },
  { from: 76.5, to: 79.0, x: CTA_BTN.x, y: CTA_BTN.y },
];

const Scene: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => {
  const visible = useSceneVisible(id);
  if (!visible) return null;
  return <AbsoluteFill>{children}</AbsoluteFill>;
};

export const FurorVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const dark = interpolate(frame, [f(75.0) - 1, f(75.0)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <Paper dark={dark} />
      <Header dark={dark} />
      <Scene id="gancho"><Gancho /></Scene>
      <Scene id="historia"><Historia /></Scene>
      <Scene id="finalidad"><Finalidad /></Scene>
      <Scene id="equipo"><Equipo /></Scene>
      <Scene id="sistema"><Sistema /></Scene>
      <Scene id="confianza"><Confianza /></Scene>
      <Scene id="cierre"><Cierre /></Scene>
      <Wipes />
      <Character points={POINTS} waveFrom={f(79.6)} />
      <Captions dark={dark} />
      <ProgressBar />
      <Sequence from={f(0)} durationInFrames={TOTAL_FRAMES - f(0)}>
        <Html5Audio src={staticFile('voz.mp3')} />
      </Sequence>
    </AbsoluteFill>
  );
};
