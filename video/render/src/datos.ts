import palabrasJson from './palabras.json';
import escenasJson from './escenas.json';

export const FPS = 30;
export const COLA_S = 0.8; // silencio final tras la última palabra
export const DURACION_S = palabrasJson.duracion_s + COLA_S;
export const TOTAL_FRAMES = Math.ceil(DURACION_S * FPS);

export type Palabra = {word: string; start: number; end: number; fragmento: number};
export const PALABRAS = palabrasJson.palabras as Palabra[];

export type Escena = {archivo: string; inicio: number; fin: number; frase: string};
export const ESCENAS = escenasJson.escenas as Escena[];

// Un solo número en pantalla a la vez, ligado a su fragmento de voz.
export const NUMEROS: Record<number, {texto: string; etiqueta: string; tono: 'oro' | 'rojo' | 'verde'}> = {
  0: {texto: '−10%', etiqueta: 'descuento', tono: 'rojo'},
  1: {texto: '+33%', etiqueta: 'ventas más', tono: 'oro'},
  2: {texto: '$100', etiqueta: 'vendes a', tono: 'oro'},
  3: {texto: '$60', etiqueta: 'te cuesta', tono: 'rojo'},
  4: {texto: '$40', etiqueta: 'te quedan', tono: 'verde'},
  5: {texto: '$90', etiqueta: 'cobras', tono: 'oro'},
  6: {texto: '$30', etiqueta: 'te quedan', tono: 'rojo'},
  7: {texto: '−25%', etiqueta: 'de tu ganancia', tono: 'rojo'},
  8: {texto: '+10%', etiqueta: 'no alcanza', tono: 'rojo'},
  9: {texto: '+33%', etiqueta: 'más ventas', tono: 'oro'},
};

// Límites entre escenas: punto medio del silencio entre fragmentos.
export const LIMITES: number[] = ESCENAS.map((e, i) =>
  i === 0 ? 0 : (ESCENAS[i - 1].fin + e.inicio) / 2
).concat([DURACION_S]);
