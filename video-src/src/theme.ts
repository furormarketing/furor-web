// =============================================================================
// Paleta y tiempos del video (misma paleta que la landing)
// =============================================================================
export const C = {
  g950: '#0B231A',
  g900: '#0F2E22',
  g800: '#14382A',
  g700: '#1B4D3E',
  g500: '#2E7D5B',
  g300: '#8FC1A4',
  g100: '#E6F0EA',
  cream: '#F4F3EE',
  ink: '#0E1311',
  muted: '#5B625E',
  white: '#FFFFFF',
};

export const FPS = 30;
/** La voz arranca 1 s después del comienzo (entrada del logo) */
export const VOICE_OFFSET = 1;
/** Segundo de la voz → frame absoluto del video */
export const f = (sec: number) => Math.round((sec + VOICE_OFFSET) * FPS);

/** Escenas: [id, segundo de voz en que empieza] */
export const SCENES = [
  { id: 'gancho', start: -1 },
  { id: 'historia', start: 10.42 },
  { id: 'finalidad', start: 24.02 },
  { id: 'equipo', start: 35.08 },
  { id: 'sistema', start: 52.98 },
  { id: 'paraquien', start: 103.8 },
  { id: 'confianza', start: 117.86 },
  { id: 'cierre', start: 126.12 },
] as const;

export const TOTAL_FRAMES = f(133.12) + 80; // cola final con el logo

export const FONT = 'Montserrat, sans-serif';
