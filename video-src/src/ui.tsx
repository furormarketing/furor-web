// =============================================================================
// Piezas reutilizables: íconos, trazos que se dibujan, pops, marcador
// =============================================================================
import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { ICONS } from './icons';
import { C, FONT, f } from './theme';

/** Frame absoluto actual (las escenas no usan Sequence para mantener los tiempos de la voz) */
export const useFrame = () => useCurrentFrame();

/** 0→1 con rebote suave a partir del segundo de voz `sec` */
export const usePop = (sec: number, damping = 13) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - f(sec), fps, config: { damping, stiffness: 150, mass: 0.8 } });
};

/** 0→1 lineal con easing entre dos segundos de voz */
export const useProgress = (from: number, to: number) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [f(from), f(to)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
};

export const Icon: React.FC<{ name: string; size: number; color?: string; style?: React.CSSProperties }> = ({ name, size, color = C.ink, style }) => {
  const ic = ICONS[name];
  if (!ic) return null;
  const stroke = ic.attrs.includes('stroke=');
  return (
    <svg
      viewBox={ic.vb}
      width={size}
      height={size}
      style={{ color, display: 'block', ...style }}
      fill={stroke ? 'none' : 'currentColor'}
      stroke={stroke ? 'currentColor' : undefined}
      strokeWidth={stroke ? 1.8 : undefined}
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: ic.body }}
    />
  );
};

/** Trazo de marcador que se dibuja (path en coordenadas de pantalla 1920×1080) */
export const Draw: React.FC<{ d: string; from: number; to: number; color?: string; width?: number; dash?: boolean; opacity?: number }> = ({ d, from, to, color = C.g700, width = 7, dash, opacity = 1 }) => {
  const p = useProgress(from, to);
  if (p <= 0) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
      {dash ? (
        <>
          <defs>
            <mask id={`m${from}`}>
              <path d={d} pathLength={1} fill="none" stroke="#fff" strokeWidth={width + 6} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" />
            </mask>
          </defs>
          <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray="14 14" strokeLinecap="round" mask={`url(#m${from})`} opacity={opacity} />
        </>
      ) : (
        <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />
      )}
    </svg>
  );
};

/** Flecha dibujada a mano de (x1,y1) a (x2,y2), con curva */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; bend?: number; from: number; to: number; color?: string; width?: number }> = ({ x1, y1, x2, y2, bend = -60, from, to, color = C.g700, width = 7 }) => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + bend;
  const ang = Math.atan2(y2 - my, x2 - mx);
  const h = 26;
  const a1 = `${x2 - h * Math.cos(ang - 0.5)} ${y2 - h * Math.sin(ang - 0.5)}`;
  const a2 = `${x2 - h * Math.cos(ang + 0.5)} ${y2 - h * Math.sin(ang + 0.5)}`;
  const span = to - from;
  return (
    <>
      <Draw d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} from={from} to={from + span * 0.8} color={color} width={width} />
      <Draw d={`M${a1} L${x2} ${y2} L${a2}`} from={from + span * 0.8} to={to} color={color} width={width} />
    </>
  );
};

/** Círculo de marcador alrededor de un punto (algo irregular, como hecho a mano) */
export const Circle: React.FC<{ cx: number; cy: number; rx: number; ry: number; from: number; to: number; color?: string; width?: number }> = ({ cx, cy, rx, ry, from, to, color = C.g500, width = 6 }) => {
  const d = `M${cx - rx * 0.2} ${cy - ry}
    C${cx + rx * 0.6} ${cy - ry * 1.08}, ${cx + rx * 1.05} ${cy - ry * 0.5}, ${cx + rx} ${cy + ry * 0.05}
    C${cx + rx * 0.95} ${cy + ry * 0.7}, ${cx + rx * 0.3} ${cy + ry * 1.04}, ${cx - rx * 0.25} ${cy + ry}
    C${cx - rx * 0.85} ${cy + ry * 0.9}, ${cx - rx * 1.05} ${cy + ry * 0.3}, ${cx - rx * 0.98} ${cy - ry * 0.15}
    C${cx - rx * 0.9} ${cy - ry * 0.75}, ${cx - rx * 0.35} ${cy - ry * 1.12}, ${cx + rx * 0.25} ${cy - ry * 1.02}`;
  return <Draw d={d} from={from} to={to} color={color} width={width} />;
};

/** Subrayado de marcador */
export const Underline: React.FC<{ x: number; y: number; w: number; from: number; to: number; color?: string; width?: number }> = ({ x, y, w, from, to, color = C.g300, width = 12 }) => (
  <Draw d={`M${x} ${y + 4} Q${x + w * 0.5} ${y - 6} ${x + w} ${y + 2}`} from={from} to={to} color={color} width={width} />
);

/** Caja posicionada absoluta que entra con pop (escala + subida + opacidad) */
export const Pop: React.FC<{ at: number; x: number; y: number; w?: number; h?: number; center?: boolean; children: React.ReactNode; style?: React.CSSProperties; from?: 'up' | 'scale' }> = ({ at, x, y, w, h, center = true, children, style, from = 'scale' }) => {
  const p = usePop(at);
  if (p <= 0.001) return null;
  const tr = from === 'up' ? `translateY(${(1 - p) * 40}px)` : `scale(${0.6 + 0.4 * p})`;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `${center ? 'translate(-50%, -50%) ' : ''}${tr}`,
        opacity: Math.min(1, p * 1.4),
        fontFamily: FONT,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Texto que se escribe letra por letra */
export const Typed: React.FC<{ text: string; from: number; cps?: number }> = ({ text, from, cps = 34 }) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.floor(((frame - f(from)) / 30) * cps));
  return <>{text.slice(0, n)}</>;
};

/** Tarjeta blanca con sombra suave */
export const card: React.CSSProperties = {
  background: C.white,
  borderRadius: 32,
  boxShadow: '0 2px 4px rgba(11,35,26,.06), 0 24px 60px rgba(11,35,26,.12)',
};

/** Ficha circular con ícono */
export const IconBadge: React.FC<{ name: string; size?: number; bg?: string; color?: string }> = ({ name, size = 120, bg = C.g100, color = C.g700 }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: bg, display: 'grid', placeItems: 'center' }}>
    <Icon name={name} size={size * 0.48} color={color} />
  </div>
);
