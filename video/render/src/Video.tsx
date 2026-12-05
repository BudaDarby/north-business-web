import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Outfit';
import {ESCENAS, FPS, LIMITES, NUMEROS, PALABRAS, Palabra} from './datos';

const {fontFamily} = loadFont('normal', {weights: ['700', '800'], subsets: ['latin', 'latin-ext']});

const ORO = '#ffd978';
const COLORES = {oro: '#ffd978', rojo: '#ff6b57', verde: '#7ff3a0'};
const FADE = 0.14; // s de fundido entre escenas

const Escena: React.FC<{i: number}> = ({i}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames;
  // Cámara lenta: acercamiento con deriva alterna.
  const dir = i % 2 === 0 ? 1 : -1;
  const scale = interpolate(t, [0, 1], [1.05, 1.16]);
  const x = interpolate(t, [0, 1], [-14 * dir, 14 * dir]);
  const y = interpolate(t, [0, 1], [10, -18]);
  const op = interpolate(frame, [0, FADE * FPS * 2], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: i === 0 ? 1 : op}}>
      <Img
        src={staticFile(`img/${ESCENAS[i].archivo.replace('.png', '.jpg')}`)}
        style={{width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${x}px, ${y}px) scale(${scale})`}}
      />
    </AbsoluteFill>
  );
};

// Agrupa las palabras de cada fragmento en bloques de hasta 4 y reparte parejo.
const BLOQUES: Palabra[][] = (() => {
  const out: Palabra[][] = [];
  const porFrag = new Map<number, Palabra[]>();
  PALABRAS.forEach((p) => porFrag.set(p.fragmento, [...(porFrag.get(p.fragmento) ?? []), p]));
  porFrag.forEach((ws) => {
    const n = Math.ceil(ws.length / 4);
    for (let k = 0; k < n; k++) {
      out.push(ws.slice(Math.round((k * ws.length) / n), Math.round(((k + 1) * ws.length) / n)));
    }
  });
  return out;
})();

const Subtitulos: React.FC = () => {
  const frame = useCurrentFrame();
  const ahora = frame / FPS;
  let idx = BLOQUES.findIndex((b, k) => {
    const sig = BLOQUES[k + 1];
    const fin = Math.min(b[b.length - 1].end + 0.25, sig ? sig[0].start : Infinity);
    return ahora >= b[0].start - 0.02 && ahora < fin;
  });
  if (idx < 0) return null;
  const bloque = BLOQUES[idx];
  const aparece = spring({frame: frame - Math.round(bloque[0].start * FPS), fps: FPS, config: {damping: 16, stiffness: 220}});
  return (
    <div style={{position: 'absolute', top: 190, left: 60, right: 60, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 30, rowGap: 4, fontFamily, fontWeight: 800, fontSize: 104, lineHeight: 1.08, textTransform: 'uppercase', transform: `scale(${0.92 + 0.08 * Math.min(1, aparece)})`, opacity: Math.min(1, aparece * 1.4)}}>
      {bloque.map((p, k) => {
        const activa = ahora >= p.start && ahora < p.end + 0.03;
        const dicha = ahora >= p.end;
        return (
          <span key={k} style={{color: activa ? ORO : dicha ? '#ffffff' : 'rgba(255,255,255,0.62)', textShadow: '0 4px 0 rgba(0,0,0,0.55), 0 0 28px rgba(0,0,0,0.75)', WebkitTextStroke: '3px rgba(10,13,12,0.85)', paintOrder: 'stroke fill', display: 'inline-block', transform: activa ? 'scale(1.08)' : 'scale(1)'}}>
            {p.word.replace(/[.,;:!¿?¡]/g, '')}
          </span>
        );
      })}
    </div>
  );
};

const NumeroGrande: React.FC = () => {
  const frame = useCurrentFrame();
  const ahora = frame / FPS;
  const idx = ESCENAS.findIndex((e, k) => NUMEROS[k] && ahora >= e.inicio && ahora < e.fin + 0.35);
  if (idx < 0) return null;
  const n = NUMEROS[idx];
  const pop = spring({frame: frame - Math.round(ESCENAS[idx].inicio * FPS), fps: FPS, config: {damping: 11, stiffness: 190}});
  const color = COLORES[n.tono];
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 250, textAlign: 'center', fontFamily, transform: `scale(${0.5 + 0.5 * Math.min(1.15, pop)})`, opacity: Math.min(1, pop * 1.6)}}>
      <div style={{fontWeight: 700, fontSize: 54, letterSpacing: 6, textTransform: 'uppercase', color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,0.8)'}}>{n.etiqueta}</div>
      <div style={{fontWeight: 800, fontSize: 250, lineHeight: 1, color, textShadow: '0 8px 0 rgba(0,0,0,0.5), 0 0 40px rgba(0,0,0,0.7)', WebkitTextStroke: '5px rgba(10,13,12,0.9)', paintOrder: 'stroke fill'}}>{n.texto}</div>
    </div>
  );
};

const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const ini = ESCENAS[14].inicio + 1.0;
  const p = spring({frame: frame - Math.round(ini * FPS), fps: FPS, config: {damping: 14, stiffness: 160}});
  if (frame / FPS < ini) return null;
  return (
    <div style={{position: 'absolute', left: 70, right: 70, bottom: 190, textAlign: 'center', fontFamily, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - Math.min(1, p)) * 40}px)`}}>
      <div style={{display: 'inline-block', padding: '26px 54px', borderRadius: 999, background: ORO, color: '#1a1208', fontWeight: 800, fontSize: 64, boxShadow: '0 10px 40px rgba(0,0,0,0.5)'}}>Calculadora gratis</div>
      <div style={{marginTop: 22, fontWeight: 700, fontSize: 50, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,0.85)'}}>enlace en la descripción</div>
    </div>
  );
};

export const Video: React.FC = () => (
  <AbsoluteFill style={{background: '#0a0d0c'}}>
    {ESCENAS.map((_, i) => {
      const desde = Math.max(0, LIMITES[i] - FADE);
      const hasta = LIMITES[i + 1] + FADE;
      return (
        <Sequence key={i} from={Math.round(desde * FPS)} durationInFrames={Math.max(1, Math.round((hasta - desde) * FPS))}>
          <Escena i={i} />
        </Sequence>
      );
    })}
    <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(5,8,7,0.62) 0%, rgba(5,8,7,0.0) 38%, rgba(5,8,7,0.0) 62%, rgba(5,8,7,0.5) 100%)'}} />
    <Subtitulos />
    <NumeroGrande />
    <Cierre />
    <Audio src={staticFile('voz.mp3')} />
  </AbsoluteFill>
);
