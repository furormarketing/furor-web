// =============================================================================
// ESCENAS · sincronizadas con los segundos de la voz (ver words.ts)
// Zona útil del tablero: x 80–1340, y 160–930 (a la derecha está el presentador)
// =============================================================================
import React from 'react';
import { interpolate, useCurrentFrame, Img, staticFile } from 'remotion';
import { C, FONT, f } from './theme';
import { Arrow, Circle, Draw, Icon, IconBadge, Pop, Underline, card, usePop, useProgress } from './ui';
import { PROVINCIAS, project } from './mapData';

const title: React.CSSProperties = { fontFamily: FONT, fontWeight: 700, color: C.ink, letterSpacing: '-0.02em', lineHeight: 1.02 };
const label: React.CSSProperties = { fontFamily: FONT, fontWeight: 600, color: C.ink };
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/* =========================================================================
   1 · GANCHO — ¿likes o clientes? (0 – 10.4 s)
   0–3.3 s: primer plano del presentador (texto en OverlayCU)
   ========================================================================= */
const Heart: React.FC<{ size: number }> = ({ size }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path d="M12 21s-7.5-4.6-9.5-9.3C1 8.2 3.3 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.7 0 6 3.7 4.5 7.2C19.5 16.4 12 21 12 21z" fill={C.g300} />
  </svg>
);

export const GANCHO = { likes: { x: 400, y: 450 }, clientes: { x: 1000, y: 450 } };
export const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const logo = interpolate(frame, [0, 10, 22, 30], [0, 1, 1, 0], clamp);
  return (
    <>
      {logo > 0 && (
        <Img src={staticFile('logo-furor.png')} style={{ position: 'absolute', left: 960 - 130, top: 540 - 130, width: 260, height: 260, opacity: logo, transform: `scale(${0.8 + 0.2 * logo})`, boxShadow: '0 30px 80px rgba(11,35,26,.25)' }} />
      )}
      <Pop at={3.4} x={GANCHO.likes.x} y={GANCHO.likes.y} w={480} h={420} style={{ ...card, padding: 44, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
        <div style={{ display: 'flex', gap: 18 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ transform: `translateY(${Math.sin((frame + i * 12) / 9) * 10}px)` }}>
              <Heart size={86} />
            </div>
          ))}
        </div>
        <div style={{ ...title, fontSize: 92, color: C.muted }}>Likes</div>
        <div style={{ ...label, fontSize: 30, color: C.muted }}>se ven lindos…</div>
      </Pop>
      <Draw d="M190 290 L610 570" from={5.2} to={5.7} color={C.ink} width={10} />
      <Pop at={5.3} x={400} y={730} from="up">
        <div style={{ ...title, fontSize: 42, color: C.ink, whiteSpace: 'nowrap' }}>…pero no pagan las cuentas</div>
      </Pop>

      <Pop at={6.8} x={GANCHO.clientes.x} y={GANCHO.clientes.y} w={500} h={420} style={{ ...card, padding: 40, display: 'flex', flexDirection: 'column', gap: 16, justifyContent: 'center' }}>
        {['Hola! Vi el anuncio', '¿Tienen turno esta semana?', 'Quiero comprar'].map((t, i) => (
          <Bubble key={i} at={7.0 + i * 0.4} text={t} />
        ))}
        <div style={{ ...title, fontSize: 80, color: C.g700, marginTop: 8, textAlign: 'center' }}>Clientes</div>
      </Pop>
      <Circle cx={1000} cy={460} rx={295} ry={232} from={9.0} to={9.6} color={C.g500} width={8} />
      <Pop at={8.99} x={1000} y={760} from="up">
        <div style={{ ...title, fontSize: 50, color: '#fff', background: C.g700, padding: '14px 30px', borderRadius: 999, whiteSpace: 'nowrap' }}>¡Clientes reales!</div>
      </Pop>
    </>
  );
};

const Bubble: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const p = usePop(at);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: p, transform: `translateX(${(1 - p) * -30}px)` }}>
      <div style={{ width: 46, height: 46, borderRadius: '50%', background: '#25D366', display: 'grid', placeItems: 'center', flex: 'none' }}>
        <Icon name="whatsapp" size={26} color="#fff" />
      </div>
      <div style={{ ...label, fontSize: 28, background: C.g100, padding: '12px 20px', borderRadius: '20px 20px 20px 6px' }}>{text}</div>
    </div>
  );
};

/* =========================================================================
   2 · HISTORIA — agosto 2024, sedes en el mapa, +300 negocios (10.4 – 24)
   ========================================================================= */
const MS = 0.344; // bbox de las 12 provincias (x -204…1366, y 26…1949)
const MAP_BOX = { left: 790 + 204 * MS, top: 175 - 26 * MS };
export const mapXY = (lon: number, lat: number) => {
  const [x, y] = project(lon, lat);
  return { x: MAP_BOX.left + x * MS, y: MAP_BOX.top + y * MS };
};
export const MAP_CENTER = mapXY(-65.0, -27.6);
const SEDES = [
  { n: 'Tucumán', ll: [-65.22, -26.82] as const, at: 15.52, side: -1 },
  { n: 'Salta', ll: [-65.41, -24.79] as const, at: 16.36, side: 1 },
  { n: 'Santiago del Estero', ll: [-64.26, -27.8] as const, at: 16.88, side: 1 },
];
export const SEDES_XY = SEDES.map((s) => ({ ...s, ...mapXY(s.ll[0], s.ll[1]) }));
export const CBA_XY = { ...mapXY(-64.18, -31.42), at: 19.0 };
const HIGHLIGHT = ['tucuman', 'salta', 'sde'];

export const Historia: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = useProgress(10.6, 13.8);
  const count = Math.round(interpolate(frame, [f(20.7), f(22.2)], [0, 300], clamp));
  return (
    <>
      <Pop at={10.6} x={120} y={200} center={false} from="up">
        <div style={{ ...label, fontSize: 30, color: C.g500, letterSpacing: '.14em', textTransform: 'uppercase' }}>Nuestra historia</div>
      </Pop>
      <Pop at={11.1} x={120} y={260} center={false} from="up" style={{ ...card, padding: '30px 40px', display: 'flex', alignItems: 'center', gap: 28 }}>
        <IconBadge name="clock" size={104} />
        <div>
          <div style={{ ...title, fontSize: 64 }}>Agosto 2024</div>
          <div style={{ ...label, fontSize: 30, color: C.muted, marginTop: 6, maxWidth: 400 }}>Nace Furor en el norte argentino</div>
        </div>
      </Pop>
      <Pop at={20.4} x={120} y={560} center={false} from="up" style={{ ...card, padding: '34px 44px', background: C.g700 }}>
        <div style={{ ...title, fontSize: 150, color: '#fff' }}>+{count}</div>
        <div style={{ ...label, fontSize: 40, color: C.g100, marginTop: 4 }}>negocios activos</div>
      </Pop>

      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <g transform={`translate(${MAP_BOX.left} ${MAP_BOX.top}) scale(${MS})`}>
          {PROVINCIAS.map((p, i) => {
            const on = HIGHLIGHT.includes(p.id);
            const fillIn = interpolate(frame, [f(13.2 + i * 0.05), f(13.9 + i * 0.05)], [0, 1], clamp);
            const lit = interpolate(frame, [f(15.4), f(16)], [0, 1], clamp);
            const cba = p.id === 'cordoba' ? interpolate(frame, [f(18.9), f(19.5)], [0, 1], clamp) : 0;
            return (
              <g key={p.id}>
                <path d={p.d} fill={on && lit > 0 ? C.g700 : '#fff'} fillOpacity={fillIn * (on ? 0.25 + 0.75 * lit : 1)} />
                {cba > 0 && <path d={p.d} fill={C.g300} fillOpacity={0.35 * cba} />}
                <path d={p.d} pathLength={1} fill="none" stroke={C.g700} strokeWidth={6} strokeDasharray={1} strokeDashoffset={1 - draw} strokeLinejoin="round" />
              </g>
            );
          })}
        </g>
      </svg>
      <Pop at={13.6} x={1000} y={890} center={false}>
        <div style={{ ...label, fontSize: 24, color: C.muted, letterSpacing: '.12em', textTransform: 'uppercase' }}>Argentina · Norte y centro</div>
      </Pop>
      {SEDES_XY.map((s) => (
        <Pin key={s.n} x={s.x} y={s.y} at={s.at} name={s.n} side={s.side} />
      ))}
      <Pin x={CBA_XY.x} y={CBA_XY.y} at={CBA_XY.at} name="Córdoba · pronto" side={-1} soon />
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
   3 · FINALIDAD — publicidad → conversaciones → ventas (24 – 35)
   ========================================================================= */
export const NODES = [
  { x: 250, at: 26.64, icon: 'megaphone', t: 'Publicidad', s: 'Meta Ads' },
  { x: 710, at: 27.76, icon: 'whatsapp', t: 'Conversaciones', s: 'reales, por WhatsApp' },
  { x: 1170, at: 34.16, icon: 'trending-up', t: 'Ventas', s: 'el objetivo final' },
];
export const Finalidad: React.FC = () => (
  <>
    <Pop at={24.1} x={710} y={250} from="up">
      <div style={{ ...title, fontSize: 96, whiteSpace: 'nowrap' }}>
        Nuestra <span style={{ color: C.g700 }}>finalidad</span>
      </div>
    </Pop>
    <Underline x={505} y={300} w={420} from={25.2} to={25.8} />
    {NODES.map((n, i) => (
      <Pop key={n.t} at={n.at} x={n.x} y={570} w={380} style={{ ...card, padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, background: i === 2 ? C.g700 : '#fff' }}>
        <IconBadge name={n.icon} size={130} bg={i === 1 ? '#25D366' : i === 2 ? C.g500 : C.g100} color={i === 0 ? C.g700 : '#fff'} />
        <div style={{ ...title, fontSize: 44, color: i === 2 ? '#fff' : C.ink }}>{n.t}</div>
        <div style={{ ...label, fontSize: 28, color: i === 2 ? C.g100 : C.muted }}>{n.s}</div>
      </Pop>
    ))}
    <Arrow x1={445} y1={570} x2={510} y2={570} bend={-50} from={27.1} to={27.7} />
    {['¡Hola! ¿Precio?', 'Quiero comprar'].map((t, i) => (
      <Pop key={t} at={30.0 + i * 0.6} x={710} y={810 + i * 70} from="up">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, ...label, fontSize: 28, background: '#fff', padding: '10px 22px 10px 10px', borderRadius: 999, boxShadow: '0 10px 30px rgba(11,35,26,.12)', whiteSpace: 'nowrap' }}>
          <span style={{ width: 40, height: 40, borderRadius: '50%', background: '#25D366', display: 'grid', placeItems: 'center' }}>
            <Icon name="whatsapp" size={22} color="#fff" />
          </span>
          {t}
        </div>
      </Pop>
    ))}
    <Arrow x1={905} y1={570} x2={970} y2={570} bend={-50} from={33.2} to={34.0} />
    <Circle cx={1170} cy={570} rx={230} ry={230} from={34.3} to={34.9} color={C.g300} width={9} />
  </>
);

/* =========================================================================
   4 · EQUIPO — un mismo equipo se ocupa de todo (35 – 53)
   ========================================================================= */
export const HUB = { x: 720, y: 520 };
const SAT = [
  { at: 37.92, sub: 39.36, icon: 'meta', t: 'Meta Ads', s: 'Facebook e Instagram' },
  { at: 41.0, sub: 42.16, icon: 'clapperboard', t: 'Contenido y reels', s: 'con guion para vender' },
  { at: 44.16, sub: 45.36, icon: 'palette', t: 'Diseño gráfico', s: 'tu marca, profesional' },
  { at: 47.2, sub: 47.76, icon: 'code-xml', t: 'Sitios web', s: 'rápidos y claros' },
  { at: 48.6, sub: 49.28, icon: 'headset', t: 'Setter', s: 'atiende cada consulta' },
].map((s, i) => {
  const a = (-90 + i * 72) * (Math.PI / 180);
  return { ...s, x: HUB.x + Math.cos(a) * 410, y: HUB.y + Math.sin(a) * 270 };
});
export const EQUIPO_SAT = SAT;
export const Equipo: React.FC = () => (
  <>
    {SAT.map((s) => (
      <Draw key={`l${s.t}`} d={`M${HUB.x} ${HUB.y} L${s.x} ${s.y}`} from={s.at - 0.3} to={s.at + 0.2} color={C.g300} width={6} dash />
    ))}
    <Pop at={35.96} x={HUB.x} y={HUB.y} w={300} h={300} style={{ borderRadius: '50%', background: C.g700, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, boxShadow: '0 30px 70px rgba(11,35,26,.3)' }}>
      <Icon name="users" size={80} color="#fff" />
      <div style={{ ...title, fontSize: 40, color: '#fff', textAlign: 'center' }}>Un mismo<br />equipo</div>
    </Pop>
    {SAT.map((s) => (
      <Pop key={s.t} at={s.at} x={s.x} y={s.y} style={{ ...card, borderRadius: 999, padding: '14px 32px 14px 14px', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
        <IconBadge name={s.icon} size={76} />
        <div>
          <div style={{ ...label, fontSize: 32 }}>{s.t}</div>
          <SubLine at={s.sub} text={s.s} />
        </div>
      </Pop>
    ))}
    <Pop at={50.95} x={HUB.x} y={HUB.y + 340}>
      <div style={{ transform: 'rotate(-5deg)', ...title, fontSize: 40, color: C.g700, background: C.g100, border: `5px solid ${C.g700}`, borderRadius: 20, padding: '14px 26px', whiteSpace: 'nowrap', boxShadow: '0 20px 50px rgba(11,35,26,.25)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
          <Icon name="check" size={40} color={C.g700} />
          ¡Nada se pierde entre proveedores!
        </span>
      </div>
    </Pop>
  </>
);
const SubLine: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const p = usePop(at);
  return <div style={{ ...label, fontSize: 22, fontWeight: 500, color: C.muted, opacity: p, maxHeight: 30 * p, overflow: 'hidden' }}>{text}</div>;
};

/* =========================================================================
   5 · SISTEMA FUROR — 8 pasos, con detalle de cada uno (53 – 103.8)
   Arriba: la fila de 8 pasos. Abajo: la tarjeta del paso actual.
   ========================================================================= */
export const STEPS = [
  { at: 58.76, icon: 'search', t: 'Diagnóstico', d: 'Analizamos tu negocio, tu competencia y cómo vendés hoy.', tags: ['Tu negocio', 'Competencia', 'Cómo vendés'] },
  { at: 64.16, icon: 'sparkles', t: 'Oferta', d: 'Definimos por qué alguien debería escribirte a vos, y no a otro.', tags: ['Propuesta', 'Diferencial'] },
  { at: 69.39, icon: 'clapperboard', t: 'Creativos', d: 'Producimos los reels, las placas y los textos de los anuncios.', tags: ['Reels', 'Placas', 'Textos'] },
  { at: 74.76, icon: 'meta', t: 'Campaña a WhatsApp', d: 'Lanzamos la campaña para que te lleguen mensajes de personas interesadas.', tags: ['Facebook', 'Instagram', 'WhatsApp'] },
  { at: 79.64, icon: 'headset', t: 'Setter', d: 'Responde rápido, filtra a los curiosos y detecta a quienes están listos para comprar.', tags: ['Responde', 'Filtra', 'Detecta'] },
  { at: 86.08, icon: 'message-circle', t: 'Seguimiento', d: 'Seguimos cada conversación hasta el cierre. Ninguna consulta queda colgada.', tags: ['Hasta el cierre'] },
  { at: 91.24, icon: 'chart-column', t: 'Optimización', d: 'Medimos costo por mensaje, calidad de las consultas y ventas. Ajustamos lo que no rinde.', tags: ['Costo por mensaje', 'Calidad', 'Ventas'] },
  { at: 97.68, icon: 'trending-up', t: 'Escalar', d: 'Cuando los números cierran: más inversión y más canales, con control.', tags: ['Más inversión', 'Más canales'] },
].map((s, i) => ({ ...s, x: 170 + i * 150, y: 400 }));
export const STEP_CARD = { x: 700, y: 690 };

export const Sistema: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30 - 1;
  const current = STEPS.reduce((acc, s, i) => (t >= s.at ? i : acc), -1);
  const st = STEPS[current];
  const cardIn = st ? interpolate(frame, [f(st.at), f(st.at) + 12], [0, 1], clamp) : 0;
  return (
    <>
      <Pop at={54.7} x={120} y={175} center={false} from="up">
        <div style={{ ...title, fontSize: 84, whiteSpace: 'nowrap' }}>
          El Sistema <span style={{ color: C.g700 }}>Furor</span>
        </div>
      </Pop>
      <Pop at={56.16} x={122} y={278} center={false} from="up">
        <div style={{ ...label, fontSize: 34, color: C.muted }}>8 pasos · siempre en el mismo orden</div>
      </Pop>
      <Draw d={`M${STEPS[0].x} ${STEPS[0].y} L${STEPS[7].x} ${STEPS[7].y}`} from={56.3} to={58.4} color={C.g300} width={8} dash />
      {STEPS.map((s, i) => {
        const done = i < current;
        const on = i === current;
        return (
          <Pop key={s.t} at={56.4 + i * 0.22} x={s.x} y={s.y}>
            <div style={{ position: 'relative', transform: `scale(${on ? 1.15 : 1})` }}>
              <div
                style={{
                  width: 104,
                  height: 104,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  background: on ? C.g700 : done ? C.g100 : '#fff',
                  border: `5px solid ${on || done ? C.g700 : 'rgba(27,77,62,.25)'}`,
                  boxShadow: on ? '0 18px 40px rgba(11,35,26,.3)' : '0 6px 16px rgba(11,35,26,.08)',
                }}
              >
                <Icon name={done ? 'check' : s.icon} size={46} color={on ? '#fff' : done ? C.g700 : 'rgba(14,19,17,.45)'} />
              </div>
              <div style={{ position: 'absolute', top: -10, left: -10, width: 42, height: 42, borderRadius: '50%', background: on || done ? C.g500 : '#fff', color: on || done ? '#fff' : C.muted, border: `3px solid ${on || done ? C.g500 : 'rgba(27,77,62,.25)'}`, display: 'grid', placeItems: 'center', ...label, fontSize: 21 }}>
                {i + 1}
              </div>
            </div>
          </Pop>
        );
      })}
      {st && (
        <div
          key={current}
          style={{
            position: 'absolute',
            left: 120,
            top: 520,
            width: 1160,
            height: 340,
            ...card,
            padding: '40px 48px',
            display: 'flex',
            gap: 44,
            alignItems: 'center',
            fontFamily: FONT,
            opacity: cardIn,
            transform: `translateX(${(1 - cardIn) * 80}px)`,
          }}
        >
          <div style={{ width: 210, height: 210, borderRadius: 40, background: C.g700, display: 'grid', placeItems: 'center', flex: 'none', position: 'relative' }}>
            <Icon name={st.icon} size={110} color="#fff" />
            <div style={{ position: 'absolute', top: -18, right: -18, width: 70, height: 70, borderRadius: '50%', background: C.g300, color: C.g950, display: 'grid', placeItems: 'center', ...title, fontSize: 36 }}>{current + 1}</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ ...label, fontSize: 24, color: C.g500, letterSpacing: '.14em', textTransform: 'uppercase' }}>Paso {current + 1} de 8</div>
            <div style={{ ...title, fontSize: 64, marginTop: 8 }}>{st.t}</div>
            <div style={{ ...label, fontWeight: 500, fontSize: 32, color: C.muted, marginTop: 14, lineHeight: 1.3 }}>{st.d}</div>
            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              {st.tags.map((tg, k) => {
                const p = interpolate(frame, [f(st.at + 1.2 + k * 0.5), f(st.at + 1.5 + k * 0.5)], [0, 1], clamp);
                return (
                  <div key={tg} style={{ ...label, fontSize: 24, color: C.g700, background: C.g100, padding: '8px 18px', borderRadius: 999, opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>
                    {tg}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

/* =========================================================================
   6 · PARA QUIÉN ES — "no trabajamos con todos" (103.8 – 117.9)
   103.8–107.5: primer plano (texto en OverlayCU)
   ========================================================================= */
const SI = [
  { at: 108.72, t: 'Tenés un negocio funcionando' },
  { at: 110.04, t: 'Lo que vendés ya se vende' },
  { at: 111.92, t: 'Querés números claros cada mes' },
];
export const PQ_Y = { si: [322, 392, 462], no: 812 };
export const ParaQuien: React.FC = () => (
  <>
    <Pop at={107.58} x={120} y={190} center={false} from="up" style={{ ...card, width: 1180, padding: '30px 40px', background: C.g700 }}>
      <div style={{ ...title, fontSize: 52, color: '#fff' }}>Es para vos si…</div>
      <div style={{ display: 'grid', gap: 14, marginTop: 22 }}>
        {SI.map((s) => (
          <Row key={s.t} at={s.at} text={s.t} ok />
        ))}
      </div>
    </Pop>
    <Pop at={114.32} x={120} y={680} center={false} from="up" style={{ ...card, width: 1180, padding: '30px 40px' }}>
      <div style={{ ...title, fontSize: 52 }}>No es para vos si…</div>
      <div style={{ marginTop: 22 }}>
        <Row at={115.72} text="Buscás resultados garantizados en una semana" />
      </div>
    </Pop>
  </>
);
const Row: React.FC<{ at: number; text: string; ok?: boolean }> = ({ at, text, ok }) => {
  const p = usePop(at);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
      <div style={{ width: 56, height: 56, borderRadius: '50%', background: ok ? C.g300 : C.ink, display: 'grid', placeItems: 'center', flex: 'none' }}>
        <Icon name={ok ? 'check' : 'x'} size={34} color={ok ? C.g950 : '#fff'} />
      </div>
      <div style={{ ...label, fontSize: 40, color: ok ? '#fff' : C.ink }}>{text}</div>
    </div>
  );
};

/* =========================================================================
   7 · CONFIANZA — sin promesas mágicas (117.9 – 126.1)
   ========================================================================= */
const CHECKS = [
  { at: 119.44, t: 'Objetivos claros', extra: 'goal' },
  { at: 120.56, t: 'Números mostrados como son', extra: 'bars' },
  { at: 122.4, t: 'Sabés en qué etapa estás y qué sigue', extra: 'steps' },
];
export const CONFIANZA_Y = [440, 620, 800];
export const Confianza: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30 - 1;
  return (
    <>
      <Pop at={117.92} x={120} y={200} center={false} from="up">
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <IconBadge name="sparkles" size={120} />
          <div style={{ ...title, fontSize: 84, whiteSpace: 'nowrap' }}>Sin promesas mágicas</div>
        </div>
      </Pop>
      <Draw d="M128 212 L232 316" from={118.6} to={118.9} color={C.ink} width={9} />
      <Draw d="M232 212 L128 316" from={118.9} to={119.2} color={C.ink} width={9} />
      {CHECKS.map((c, i) => (
        <Pop key={c.t} at={c.at} x={120} y={CONFIANZA_Y[i] - 70} center={false} from="up" style={{ ...card, width: 1140, height: 140, padding: '0 36px', display: 'flex', alignItems: 'center', gap: 28 }}>
          <div style={{ width: 76, height: 76, borderRadius: '50%', background: C.g700, display: 'grid', placeItems: 'center', flex: 'none' }}>
            <Icon name="check" size={44} color="#fff" />
          </div>
          <div style={{ ...label, fontSize: 42, flex: 1 }}>{c.t}</div>
          {c.extra === 'bars' && (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 90 }}>
              {[0.35, 0.55, 0.5, 0.8, 1].map((h, k) => {
                const g = interpolate(frame, [f(c.at + 0.2 + k * 0.12), f(c.at + 0.6 + k * 0.12)], [0, 1], clamp);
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
   8 · CIERRE — ¿Arrancamos? (126.1 – fin)
   126.1–127.2: primer plano (texto en OverlayCU)
   ========================================================================= */
export const CTA_BTN = { x: 700, y: 480 };
export const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin((frame - f(127.2)) / 6) * 0.025;
  return (
    <>
      <Pop at={127.15} x={700} y={260}>
        <div style={{ ...title, fontSize: 130, color: '#fff', whiteSpace: 'nowrap' }}>¿Arrancamos?</div>
      </Pop>
      <Pop at={127.2} x={CTA_BTN.x} y={CTA_BTN.y}>
        <div style={{ transform: `scale(${pulse})`, display: 'flex', alignItems: 'center', gap: 22, background: '#fff', borderRadius: 999, padding: '22px 44px 22px 22px', boxShadow: '0 30px 80px rgba(0,0,0,.35)' }}>
          <div style={{ width: 92, height: 92, borderRadius: '50%', background: '#25D366', display: 'grid', placeItems: 'center' }}>
            <Icon name="whatsapp" size={54} color="#fff" />
          </div>
          <div style={{ ...title, fontSize: 52, whiteSpace: 'nowrap' }}>Escribinos por WhatsApp</div>
        </div>
      </Pop>
      {[
        { at: 128.44, t: 'Contanos de tu negocio' },
        { at: 129.68, t: 'Armamos juntos el plan para hacerlo crecer' },
      ].map((r, i) => (
        <Pop key={r.t} at={r.at} x={700} y={650 + i * 80} from="up">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, ...label, fontSize: 38, color: C.g100, whiteSpace: 'nowrap' }}>
            <span style={{ width: 44, height: 44, borderRadius: '50%', background: C.g500, display: 'grid', placeItems: 'center', ...title, fontSize: 24, color: '#fff' }}>{i + 1}</span>
            {r.t}
          </div>
        </Pop>
      ))}
      <Pop at={131.2} x={700} y={880} from="up">
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <Img src={staticFile('logo-furor.png')} style={{ width: 84, height: 84 }} />
          <div style={{ ...label, fontSize: 30, color: C.g300, whiteSpace: 'nowrap' }}>Tucumán · Salta · Santiago del Estero · pronto Córdoba</div>
        </div>
      </Pop>
    </>
  );
};

/* =========================================================================
   TEXTOS DE LOS PRIMEROS PLANOS (no se mueven con la cámara)
   ========================================================================= */
const CU_TEXT = [
  { from: 0.12, to: 3.3, lines: [{ at: 0.3, t: '¿Tu publicidad', c: C.ink }, { at: 1.2, t: 'te trae likes…', c: C.muted }, { at: 1.76, t: '…o clientes?', c: C.g700 }] },
  { from: 53.0, to: 54.7, lines: [{ at: 53.1, t: 'Trabajamos', c: C.ink }, { at: 53.8, t: 'con un método', c: C.g700 }] },
  { from: 103.8, to: 107.5, lines: [{ at: 103.9, t: 'Te lo decimos', c: C.ink }, { at: 104.6, t: 'de frente:', c: C.ink }, { at: 105.76, t: 'no trabajamos', c: C.g700 }, { at: 106.3, t: 'con todos.', c: C.g700 }] },
  { from: 126.1, to: 127.2, lines: [{ at: 126.26, t: '¿Arrancamos?', c: '#fff' }] },
];
export const OverlayCU: React.FC<{ left?: number }> = ({ left = 110 }) => {
  const frame = useCurrentFrame();
  const t = frame / 30 - 1;
  const blk = CU_TEXT.find((b) => t >= b.from && t < b.to);
  if (!blk) return null;
  return (
    <div style={{ position: 'absolute', left, top: 0, height: 1080, width: 860, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>
      {blk.lines.map((l) => (
        <CULine key={l.t} at={l.at} text={l.t} color={l.c} big={blk.lines.length === 1} />
      ))}
    </div>
  );
};
const CULine: React.FC<{ at: number; text: string; color: string; big?: boolean }> = ({ at, text, color, big }) => {
  const p = usePop(at, 12);
  return <div style={{ ...title, fontSize: big ? 140 : 92, color, opacity: p, transform: `translateY(${(1 - p) * 50}px)`, whiteSpace: 'nowrap' }}>{text}</div>;
};
