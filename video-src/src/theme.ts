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
  { id: 'historia', start: 6.1 },
  { id: 'finalidad', start: 19.9 },
  { id: 'equipo', start: 28.9 },
  { id: 'sistema', start: 41.1 },
  { id: 'confianza', start: 66.5 },
  { id: 'cierre', start: 75.0 },
] as const;

export const TOTAL_FRAMES = f(80.25) + 90; // cola final con el logo

export const FONT = 'Montserrat, sans-serif';
