// =============================================================================
// Fondo tipo pizarra, encabezado, subtítulos, barra de progreso y cortinas
// =============================================================================
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { C, FONT, f, TOTAL_FRAMES, SCENES } from './theme';
import { WORDS } from './words';

export const Paper: React.FC<{ dark: number }> = ({ dark }) => (
  <AbsoluteFill style={{ background: C.cream }}>
    {/* cuadrícula suave de pizarra */}
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <pattern id="grid" width={48} height={48} patternUnits="userSpaceOnUse">
          <path d="M48 0H0V48" fill="none" stroke={C.g700} strokeOpacity={0.06} strokeWidth={1.5} />
        </pattern>
        <radialGradient id="vig" cx="40%" cy="45%" r="75%">
          <stop offset="60%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor={C.g950} stopOpacity={0.12} />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#grid)" />
      <rect width={1920} height={1080} fill="url(#vig)" />
    </svg>
    {/* fondo oscuro del cierre */}
    <AbsoluteFill
      style={{
        background: `radial-gradient(1100px 700px at 35% 40%, ${C.g700} 0%, ${C.g950} 75%)`,
        opacity: dark,
      }}
    />
  </AbsoluteFill>
);

export const Header: React.FC<{ dark: number }> = ({ dark }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [10, 34], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: 'absolute', left: 72, top: 56, display: 'flex', alignItems: 'center', gap: 22, opacity: p * (1 - dark), transform: `translateY(${(1 - p) * -20}px)` }}>
      <Img src={staticFile('logo-furor.png')} style={{ width: 72, height: 72 }} />
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 28, color: C.g700, letterSpacing: '.12em', textTransform: 'uppercase' }}>Cómo trabajamos</div>
    </div>
  );
};

/* ---- Subtítulos: frase actual con la palabra que suena resaltada ---- */
type Phrase = { words: typeof WORDS; start: number; end: number };
const PHRASES: Phrase[] = (() => {
  const out: Phrase[] = [];
  let cur: typeof WORDS = [];
  WORDS.forEach((w, i) => {
    cur.push(w);
    const t = w[0];
    const strong = /[.?:]$/.test(t);
    const comma = /,$/.test(t) && cur.length >= 4;
    if (strong || comma || cur.length >= 8 || i === WORDS.length - 1) {
      out.push({ words: cur, start: cur[0][1], end: w[2] });
      cur = [];
    }
  });
  return out;
})();

export const Captions: React.FC<{ dark: number }> = ({ dark }) => {
  const frame = useCurrentFrame();
  const t = frame / 30 - 1;
  const ph = PHRASES.find((p, i) => t >= p.start - 0.05 && t < (PHRASES[i + 1]?.start ?? p.end + 0.6) - 0.05);
  if (!ph || t > ph.end + 0.5) return null;
  return (
    <div style={{ position: 'absolute', left: 80, width: 1260, bottom: 44, display: 'flex', justifyContent: 'center' }}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 40,
          lineHeight: 1.25,
          padding: '14px 30px',
          borderRadius: 999,
          background: dark > 0.5 ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.88)',
          boxShadow: dark > 0.5 ? 'none' : '0 10px 30px rgba(11,35,26,.1)',
          textAlign: 'center',
        }}
      >
        {ph.words.map((w, i) => {
          const on = t >= w[1];
          return (
            <span key={i} style={{ color: dark > 0.5 ? (on ? '#fff' : 'rgba(255,255,255,.35)') : on ? C.ink : 'rgba(14,19,17,.28)' }}>
              {w[0]}{' '}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, bottom: 0, height: 8, width: `${(frame / TOTAL_FRAMES) * 100}%`, background: C.g500 }} />
  );
};

/* ---- Cortina verde entre escenas (barre de derecha a izquierda) ---- */
export const Wipes: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {SCENES.slice(1).map((s) => {
        const b = f(s.start);
        if (frame < b - 10 || frame > b + 10) return null;
        const x = interpolate(frame, [b - 10, b, b + 10], [1920, -200, -2600], { easing: Easing.inOut(Easing.cubic) });
        return (
          <div key={s.id} style={{ position: 'absolute', top: 0, left: x, width: 2400, height: 1080, display: 'flex' }}>
            <div style={{ width: 140, background: C.g300 }} />
            <div style={{ flex: 1, background: C.g700 }} />
          </div>
        );
      })}
    </>
  );
};

/** Visible solo durante la escena `id` (con fade corto en los bordes) */
export const useSceneVisible = (id: string) => {
  const frame = useCurrentFrame();
  const i = SCENES.findIndex((s) => s.id === id);
  const a = i === 0 ? 0 : f(SCENES[i].start);
  const b = i === SCENES.length - 1 ? TOTAL_FRAMES + 1 : f(SCENES[i + 1].start);
  return frame >= a && frame < b;
};
