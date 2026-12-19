// =============================================================================
// ESCENAS · cada una sincronizada con los segundos de la voz (ver words.ts)
// Zona útil del tablero: x 80–1340, y 160–930 (a la derecha está el presentador)
// =============================================================================
import React from 'react';
import { interpolate, useCurrentFrame, Img, staticFile } from 'remotion';
import { C, FONT, f } from './theme';
import { Arrow, Circle, Draw, Icon, IconBadge, Pop, Underline, card, usePop, useProgress } from './ui';
import { MAP, PROVINCIAS, project } from './mapData';

const title: React.CSSProperties = { fontFamily: FONT, fontWeight: 700, color: C.ink, letterSpacing: '-0.02em', lineHeight: 1.02 };
const label: React.CSSProperties = { fontFamily: FONT, fontWeight: 600, color: C.ink };

/* =========================================================================
   1 · GANCHO — ¿likes o clientes?
   ========================================================================= */
const Heart: React.FC<{ size: number }> = ({ size }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path d="M12 21s-7.5-4.6-9.5-9.3C1 8.2 3.3 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.7 0 6 3.7 4.5 7.2C19.5 16.4 12 21 12 21z" fill={C.g300} />
  </svg>
);

export const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const strike = useProgress(2.6, 3.1);
  const logo = interpolate(frame, [0, 14, 30, 44], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <>
      {/* Entrada: logo original al centro */}
      {logo > 0 && (
        <Img src={staticFile('logo-furor.png')} style={{ position: 'absolute', left: 700 - 130, top: 500 - 130, width: 260, height: 260, opacity: logo, transform: `scale(${0.8 + 0.2 * logo})`, boxShadow: '0 30px 80px rgba(11,35,26,.25)' }} />
      )}
      <Pop at={0.05} x={700} y={175} from="up">
        <div style={{ ...title, fontSize: 64, whiteSpace: 'nowrap' }}>¿Tu publicidad te trae…</div>
      </Pop>
      {/* Tarjeta "likes" */}
      <Pop at={1.2} x={400} y={470} w={480} h={420} style={{ ...card, padding: 44, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
        <div style={{ display: 'flex', gap: 18 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ transform: `translateY(${Math.sin((frame + i * 12) / 9) * 10}px)` }}>
              <Heart size={86} />
            </div>
          ))}
        </div>
        <div style={{ ...title, fontSize: 92, color: C.muted }}>Likes</div>
        <div style={{ ...label, fontSize: 30, color: C.muted }}>se ven lindos, no pagan</div>
      </Pop>
      {/* tachado sobre "likes" */}
      {strike > 0 && <Draw d="M190 330 L610 610" from={2.6} to={3.1} color={C.ink} width={10} />}

      {/* Tarjeta "clientes" */}
      <Pop at={2.2} x={1000} y={470} w={500} h={420} style={{ ...card, padding: 40, display: 'flex', flexDirection: 'column', gap: 16, justifyContent: 'center' }}>
        {[
          { t: 'Hola! Vi el anuncio', me: false, at: 2.4 },
          { t: '¿Tienen turno esta semana?', me: false, at: 2.75 },
          { t: 'Quiero comprar', me: false, at: 3.1 },
        ].map((m, i) => (
          <Bubble key={i} at={m.at} text={m.t} />
        ))}
        <div style={{ ...title, fontSize: 80, color: C.g700, marginTop: 8, textAlign: 'center' }}>Clientes</div>
      </Pop>
      <Circle cx={1000} cy={480} rx={295} ry={232} from={3.1} to={3.7} color={C.g500} width={8} />

      {/* Remate */}
      <Pop at={3.8} x={700} y={800} from="up">
        <div style={{ ...title, fontSize: 64, whiteSpace: 'nowrap' }}>
          En Furor trabajamos para <span style={{ color: C.g700 }}>lo segundo.</span>
        </div>
      </Pop>
      <Underline x={872} y={838} w={290} from={5.2} to={5.8} />
    </>
  );
};

const Bubble: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const p = usePop(at);
  // sin emojis (se dibujan distinto en cada sistema): se limpian
  const clean = text.replace(/[^\p{L}\p{N}\s!¿?¡.,]/gu, '').trim();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: p, transform: `translateX(${(1 - p) * -30}px)` }}>
      <div style={{ width: 46, height: 46, borderRadius: '50%', background: '#25D366', display: 'grid', placeItems: 'center', flex: 'none' }}>
        <Icon name="whatsapp" size={26} color="#fff" />
      </div>
      <div style={{ ...label, fontSize: 28, background: C.g100, padding: '12px 20px', borderRadius: '20px 20px 20px 6px' }}>{clean}</div>
    </div>
  );
};

/* =========================================================================
   2 · HISTORIA — nace en agosto 2024, sedes en el mapa, +300 negocios
   ========================================================================= */
// Encuadre: bbox de las 12 provincias (x -204…1366, y 26…1949) escalado a ~540 px de ancho
const MS = 0.344;
const MAP_BOX = { left: 790 + 204 * MS, top: 175 - 26 * MS };
void MAP;
export const mapXY = (lon: number, lat: number) => {
  const [x, y] = project(lon, lat);
  return { x: MAP_BOX.left + x * MS, y: MAP_BOX.top + y * MS };
};
const SEDES = [
  { n: 'Tucumán', ll: [-65.22, -26.82] as const, at: 11.5, side: -1 },
  { n: 'Salta', ll: [-65.41, -24.79] as const, at: 12.45, side: 1 },
  { n: 'Santiago del Estero', ll: [-64.26, -27.8] as const, at: 13.1, side: 1 },
];
const CBA = { n: 'Córdoba', ll: [-64.18, -31.42] as const, at: 14.6 };
const HIGHLIGHT = ['tucuman', 'salta', 'sde'];

export const Historia: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = useProgress(6.2, 9.8);
  const count = Math.round(interpolate(frame, [f(16.8), f(18.2)], [0, 300], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  return (
    <>
      {/* Línea de tiempo */}
      <Pop at={6.4} x={120} y={200} center={false} from="up">
        <div style={{ ...label, fontSize: 30, color: C.g500, letterSpacing: '.14em', textTransform: 'uppercase' }}>Nuestra historia</div>
      </Pop>
      <Pop at={7.0} x={120} y={260} center={false} from="up" style={{ ...card, padding: '30px 40px', display: 'flex', alignItems: 'center', gap: 28 }}>
        <IconBadge name="clock" size={104} />
        <div>
          <div style={{ ...title, fontSize: 64 }}>Agosto 2024</div>
          <div style={{ ...label, fontSize: 30, color: C.muted, marginTop: 6, maxWidth: 400 }}>Nace Furor en el norte argentino</div>
        </div>
      </Pop>

      {/* Contador +300 */}
      <Pop at={16.5} x={120} y={560} center={false} from="up" style={{ ...card, padding: '34px 44px', background: C.g700 }}>
        <div style={{ ...title, fontSize: 150, color: '#fff' }}>+{count}</div>
        <div style={{ ...label, fontSize: 40, color: C.g100, marginTop: 4 }}>negocios activos</div>
      </Pop>

      {/* Mapa */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <g transform={`translate(${MAP_BOX.left} ${MAP_BOX.top}) scale(${MS})`}>
          {PROVINCIAS.map((p, i) => {
            const on = HIGHLIGHT.includes(p.id);
            const fillIn = interpolate(frame, [f(9.2 + i * 0.05), f(9.9 + i * 0.05)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            const lit = interpolate(frame, [f(11.4), f(12)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            const cba = p.id === 'cordoba' ? interpolate(frame, [f(14.6), f(15.2)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
            return (
              <g key={p.id}>
                <path d={p.d} fill={on ? (lit > 0 ? C.g700 : '#fff') : '#fff'} fillOpacity={fillIn * (on ? 0.25 + 0.75 * lit : 1)} />
                {cba > 0 && <path d={p.d} fill={C.g300} fillOpacity={0.35 * cba} />}
                <path d={p.d} pathLength={1} fill="none" stroke={C.g700} strokeWidth={2.4 / MS * 0.9} strokeDasharray={1} strokeDashoffset={1 - draw} strokeLinejoin="round" />
              </g>
            );
          })}
        </g>
      </svg>
      <Pop at={9.6} x={1000} y={890} center={false}>
        <div style={{ ...label, fontSize: 24, color: C.muted, letterSpacing: '.12em', textTransform: 'uppercase' }}>Argentina · Norte y centro</div>
      </Pop>
      {SEDES.map((s) => (
        <Pin key={s.n} {...mapXY(s.ll[0], s.ll[1])} at={s.at} name={s.n} side={s.side} />
      ))}
      <Pin {...mapXY(CBA.ll[0], CBA.ll[1])} at={CBA.at} name="Córdoba · pronto" side={-1} soon />
    </>
  );
};

const Pin: React.FC<{ x: number; y: number; at: number; name: string; side: number; soon?: boolean }> = ({ x, y, at, name, side, soon }) => {
  const p = usePop(at, 10);
  const frame = useCurrentFrame();
  if (p <= 0.001) return null;
  const pulse = ((frame - f(at)) % 45) / 45;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: '50%', border: `4px solid ${soon ? C.g300 : C.g500}`, opacity: (1 - pulse) * 0.8, transform: `scale(${0.3 + pulse})` }} />
      <div style={{ position: 'absolute', left: x - 14, top: y - 14, width: 28, height: 28, borderRadius: '50%', background: soon ? '#fff' : C.g700, border: `5px ${soon ? 'dashed' : 'solid'} ${soon ? C.g500 : '#fff'}`, boxShadow: '0 4px 12px rgba(0,0,0,.25)', transform: `translateY(${(1 - p) * -60}px)` }} />
      <div
        style={{
          position: 'absolute',
          top: y - 26,
          [side < 0 ? 'right' : 'left']: side < 0 ? 1920 - x + 26 : x + 26,
          ...label,
          fontSize: 28,
          padding: '8px 18px',
          borderRadius: 999,
          background: soon ? '#fff' : C.g900,
          color: soon ? C.g700 : '#fff',
          border: soon ? `3px dashed ${C.g500}` : 'none',
          whiteSpace: 'nowrap',
          opacity: p,
          transform: `scale(${0.7 + 0.3 * p})`,
        }}
      >
        {name}
      </div>
    </>
  );
};

/* =========================================================================
   3 · FINALIDAD — publicidad → conversaciones por WhatsApp → ventas
   ========================================================================= */
const NODES = [
  { x: 250, at: 22.3, icon: 'megaphone', t: 'Publicidad', s: 'Meta Ads' },
  { x: 710, at: 23.6, icon: 'whatsapp', t: 'Conversaciones', s: 'reales, por WhatsApp' },
  { x: 1170, at: 28.0, icon: 'trending-up', t: 'Ventas', s: 'el objetivo final' },
];
export const Finalidad: React.FC = () => (
  <>
    <Pop at={20.1} x={710} y={250} from="up">
      <div style={{ ...title, fontSize: 96, whiteSpace: 'nowrap' }}>
        Nuestra <span style={{ color: C.g700 }}>finalidad</span>
      </div>
    </Pop>
    <Underline x={505} y={300} w={420} from={21.1} to={21.7} />
    {NODES.map((n, i) => (
      <Pop key={n.t} at={n.at} x={n.x} y={590} w={380} style={{ ...card, padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, background: i === 2 ? C.g700 : '#fff' }}>
        <IconBadge name={n.icon} size={130} bg={i === 1 ? '#25D366' : i === 2 ? C.g500 : C.g100} color={i === 0 ? C.g700 : '#fff'} />
        <div style={{ ...title, fontSize: 44, color: i === 2 ? '#fff' : C.ink }}>{n.t}</div>
        <div style={{ ...label, fontSize: 28, color: i === 2 ? C.g100 : C.muted }}>{n.s}</div>
      </Pop>
    ))}
    <Arrow x1={445} y1={590} x2={510} y2={590} bend={-50} from={22.9} to={23.5} />
    <Arrow x1={905} y1={590} x2={970} y2={590} bend={-50} from={26.4} to={27.3} />
    <Circle cx={1170} cy={590} rx={230} ry={230} from={28.3} to={28.8} color={C.g300} width={9} />
  </>
);

/* =========================================================================
   4 · EQUIPO — un mismo equipo se ocupa de todo
   ========================================================================= */
const HUB = { x: 720, y: 530 };
const SAT = [
  { at: 32.0, icon: 'meta', t: 'Meta Ads' },
  { at: 33.8, icon: 'clapperboard', t: 'Contenido y reels' },
  { at: 35.3, icon: 'palette', t: 'Diseño' },
  { at: 36.2, icon: 'code-xml', t: 'Web' },
  { at: 37.1, icon: 'headset', t: 'Atención de consultas' },
].map((s, i) => {
  const a = (-90 + i * 72) * (Math.PI / 180);
  return { ...s, x: HUB.x + Math.cos(a) * 400, y: HUB.y + Math.sin(a) * 270 };
});
export const EQUIPO_SAT = SAT;
export const Equipo: React.FC = () => (
  <>
    {SAT.map((s) => (
      <Draw key={`l${s.t}`} d={`M${HUB.x} ${HUB.y} L${s.x} ${s.y}`} from={s.at - 0.3} to={s.at + 0.2} color={C.g300} width={6} dash />
    ))}
    <Pop at={29.8} x={HUB.x} y={HUB.y} w={300} h={300} style={{ borderRadius: '50%', background: C.g700, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, boxShadow: '0 30px 70px rgba(11,35,26,.3)' }}>
      <Icon name="users" size={80} color="#fff" />
      <div style={{ ...title, fontSize: 40, color: '#fff', textAlign: 'center' }}>Un mismo<br />equipo</div>
    </Pop>
    {SAT.map((s) => (
      <Pop key={s.t} at={s.at} x={s.x} y={s.y} style={{ ...card, borderRadius: 999, padding: '16px 30px 16px 16px', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
        <IconBadge name={s.icon} size={76} />
        <div style={{ ...label, fontSize: 34 }}>{s.t}</div>
      </Pop>
    ))}
    <Pop at={39.1} x={HUB.x} y={HUB.y + 345} style={{ pointerEvents: 'none' }}>
      <div style={{ transform: 'translateY(0px) rotate(-6deg)', ...title, fontSize: 40, color: C.g700, background: C.g100, border: `5px solid ${C.g700}`, borderRadius: 20, padding: '14px 26px', whiteSpace: 'nowrap', boxShadow: '0 20px 50px rgba(11,35,26,.25)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}><Icon name="check" size={40} color={C.g700} />Nada se pierde entre proveedores</span>
      </div>
    </Pop>
  </>
);

/* =========================================================================
   5 · SISTEMA FUROR — 8 pasos
   ========================================================================= */
const STEPS = [
  { at: 47.2, icon: 'search', t: 'Diagnóstico' },
  { at: 50.0, icon: 'sparkles', t: 'Oferta' },
  { at: 51.4, icon: 'clapperboard', t: 'Creativos' },
  { at: 52.6, icon: 'meta', t: 'Campaña a WhatsApp' },
  { at: 54.9, icon: 'headset', t: 'Setter califica' },
  { at: 58.7, icon: 'message-circle', t: 'Seguimiento al cierre' },
  { at: 61.3, icon: 'chart-column', t: 'Optimización' },
  { at: 65.5, icon: 'trending-up', t: 'Escalar' },
].map((s, i) => ({ ...s, x: 230 + (i % 4) * 300, y: i < 4 ? 470 : 760 }));
export const SISTEMA_STEPS = STEPS;

export const Sistema: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30 - 1;
  const current = STEPS.reduce((acc, s, i) => (t >= s.at ? i : acc), -1);
  // recorrido: fila 1 de izquierda a derecha, baja, fila 2 de izquierda a derecha
  const path = `M${STEPS[0].x} ${STEPS[0].y} L${STEPS[3].x} ${STEPS[3].y} Q${STEPS[3].x + 160} ${STEPS[3].y} ${STEPS[3].x + 160} ${(STEPS[3].y + STEPS[4].y) / 2} Q${STEPS[3].x + 160} ${STEPS[4].y - 145} ${STEPS[3].x} ${STEPS[4].y - 145} L${STEPS[4].x} ${STEPS[4].y - 145} Q${STEPS[4].x - 150} ${STEPS[4].y - 145} ${STEPS[4].x - 150} ${STEPS[4].y - 70} Q${STEPS[4].x - 150} ${STEPS[4].y} ${STEPS[4].x} ${STEPS[4].y} L${STEPS[7].x} ${STEPS[7].y}`;
  return (
    <>
      <Pop at={41.3} x={120} y={190} center={false} from="up">
        <div style={{ ...title, fontSize: 88, whiteSpace: 'nowrap' }}>
          El Sistema <span style={{ color: C.g700 }}>Furor</span>
        </div>
      </Pop>
      <Pop at={43.4} x={122} y={300} center={false} from="up">
        <div style={{ ...label, fontSize: 36, color: C.muted }}>8 pasos · siempre en el mismo orden</div>
      </Pop>
      <Draw d={path} from={43.6} to={46.2} color={C.g300} width={8} dash />
      {STEPS.map((s, i) => {
        const done = i < current;
        const on = i === current;
        return (
          <Pop key={s.t} at={44 + i * 0.22} x={s.x} y={s.y} w={250}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `scale(${on ? 1.1 : 1})`, transition: 'none' }}>
              <div
                style={{
                  width: 118,
                  height: 118,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  background: on ? C.g700 : done ? C.g100 : '#fff',
                  border: `5px solid ${on || done ? C.g700 : 'rgba(27,77,62,.25)'}`,
                  boxShadow: on ? '0 18px 40px rgba(11,35,26,.3)' : '0 6px 16px rgba(11,35,26,.08)',
                  position: 'relative',
                }}
              >
                <Icon name={done ? 'check' : s.icon} size={54} color={on ? '#fff' : done ? C.g700 : 'rgba(14,19,17,.45)'} />
                <div style={{ position: 'absolute', top: -10, left: -10, width: 44, height: 44, borderRadius: '50%', background: on || done ? C.g500 : '#fff', color: on || done ? '#fff' : C.muted, border: `3px solid ${on || done ? C.g500 : 'rgba(27,77,62,.25)'}`, display: 'grid', placeItems: 'center', ...label, fontSize: 22 }}>
                  {i + 1}
                </div>
              </div>
              <div style={{ ...label, fontSize: 28, textAlign: 'center', color: on || done ? C.ink : 'rgba(14,19,17,.45)', lineHeight: 1.15 }}>{s.t}</div>
            </div>
          </Pop>
        );
      })}
    </>
  );
};

/* =========================================================================
   6 · CONFIANZA — sin promesas mágicas
   ========================================================================= */
const CHECKS = [
  { at: 68.3, t: 'Objetivos claros', extra: 'goal' },
  { at: 69.5, t: 'Números mostrados como son', extra: 'bars' },
  { at: 71.4, t: 'Sabés en qué etapa estás y qué sigue', extra: 'steps' },
];
export const CONFIANZA_Y = [440, 620, 800];
export const Confianza: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30 - 1;
  return (
    <>
      <Pop at={66.7} x={120} y={200} center={false} from="up">
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <div style={{ position: 'relative' }}>
            <IconBadge name="sparkles" size={120} />
          </div>
          <div style={{ ...title, fontSize: 84, whiteSpace: 'nowrap' }}>Sin promesas mágicas</div>
        </div>
      </Pop>
      {/* se tacha la varita mágica, no el título */}
      <Draw d="M128 212 L232 316" from={67.5} to={67.8} color={C.ink} width={9} />
      <Draw d="M232 212 L128 316" from={67.8} to={68.1} color={C.ink} width={9} />
      {CHECKS.map((c, i) => (
        <Pop key={c.t} at={c.at} x={120} y={CONFIANZA_Y[i] - 70} center={false} from="up" style={{ ...card, width: 1140, height: 140, padding: '0 36px', display: 'flex', alignItems: 'center', gap: 28 }}>
          <div style={{ width: 76, height: 76, borderRadius: '50%', background: C.g700, display: 'grid', placeItems: 'center', flex: 'none' }}>
            <Icon name="check" size={44} color="#fff" />
          </div>
          <div style={{ ...label, fontSize: 42, flex: 1 }}>{c.t}</div>
          {c.extra === 'bars' && (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 90 }}>
              {[0.35, 0.55, 0.5, 0.8, 1].map((h, k) => {
                const g = interpolate(frame, [f(c.at + 0.2 + k * 0.12), f(c.at + 0.6 + k * 0.12)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                return <div key={k} style={{ width: 24, height: 90 * h * g, borderRadius: 6, background: k === 4 ? C.g500 : C.g300 }} />;
              })}
            </div>
          )}
          {c.extra === 'steps' && (
            <div style={{ display: 'flex', gap: 8 }}>
              {Array.from({ length: 8 }).map((_, k) => {
                const lit = t >= c.at + 0.3 + k * 0.18 && k < 5;
                return <div key={k} style={{ width: 26, height: 26, borderRadius: '50%', background: lit ? (k === 4 ? C.g500 : C.g700) : C.g100 }} />;
              })}
            </div>
          )}
          {c.extra === 'goal' && <Icon name="map-pin" size={64} color={C.g500} />}
        </Pop>
      ))}
    </>
  );
};

/* =========================================================================
   7 · CIERRE — ¿Arrancamos?
   ========================================================================= */
export const CTA_BTN = { x: 700, y: 610 };
export const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin((frame - f(76.4)) / 6) * 0.025;
  return (
    <>
      <Pop at={75.15} x={700} y={360}>
        <div style={{ ...title, fontSize: 170, color: '#fff', whiteSpace: 'nowrap' }}>¿Arrancamos?</div>
      </Pop>
      <Pop at={76.4} x={CTA_BTN.x} y={CTA_BTN.y}>
        <div style={{ transform: `scale(${pulse})`, display: 'flex', alignItems: 'center', gap: 22, background: '#fff', borderRadius: 999, padding: '22px 44px 22px 22px', boxShadow: '0 30px 80px rgba(0,0,0,.35)' }}>
          <div style={{ width: 92, height: 92, borderRadius: '50%', background: '#25D366', display: 'grid', placeItems: 'center' }}>
            <Icon name="whatsapp" size={54} color="#fff" />
          </div>
          <div style={{ ...title, fontSize: 52, whiteSpace: 'nowrap' }}>Escribinos por WhatsApp</div>
        </div>
      </Pop>
      <Pop at={77.9} x={700} y={770} from="up">
        <div style={{ ...label, fontSize: 40, color: C.g100, whiteSpace: 'nowrap' }}>y armamos juntos el plan para tu negocio</div>
      </Pop>
      <Pop at={80.3} x={700} y={880} from="up">
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <Img src={staticFile('logo-furor.png')} style={{ width: 84, height: 84 }} />
          <div style={{ ...label, fontSize: 30, color: C.g300, whiteSpace: 'nowrap' }}>Tucumán · Salta · Santiago del Estero · pronto Córdoba</div>
        </div>
      </Pop>
    </>
  );
};
