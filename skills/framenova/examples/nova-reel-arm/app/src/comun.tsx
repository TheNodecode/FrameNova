import { useEffect, useState } from "react";
import { AbsoluteFill, Easing, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";
import tiempos from "./tiempos.json";

export const TM = tiempos;
export const FPS = 30;
export const BG = "#0B0A08";
export const GOLD = "#E3C070";
export const GOLD2 = "#C9A25A";
export const CREAM = "#F4F0E6";
export const SERIF = "'Playfair Display', serif";
export const SANS = "'Inter', system-ui, sans-serif";

const fuentes = Promise.all([
  ...["400", "500", "600"].flatMap((w) => [
    loadFont({ family: "Playfair Display", url: staticFile(`fonts/playfair-display-latin-${w}-normal.woff2`), weight: w, style: "normal" }),
    loadFont({ family: "Playfair Display", url: staticFile(`fonts/playfair-display-latin-${w}-italic.woff2`), weight: w, style: "italic" }),
  ]),
  ...["600", "700", "800"].map((w) => loadFont({ family: "Sora", url: staticFile(`fonts/sora-latin-${w}-normal.woff2`), weight: w })),
  ...["400", "500", "600", "700"].map((w) => loadFont({ family: "Inter", url: staticFile(`fonts/inter-latin-${w}-normal.woff2`), weight: w })),
]);
export const useFuentes = () => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    fuentes.then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

// ───────── Animación ─────────
export const expo = Easing.bezier(0.16, 1, 0.3, 1);
export const suave = Easing.bezier(0.33, 0, 0.1, 1);
export const lenta = Easing.bezier(0.45, 0, 0.2, 1);
export const entra = Easing.bezier(0.5, 0, 0.75, 0);
export const inout = Easing.bezier(0.65, 0, 0.35, 1);
export const pr = (t: number, a: number, b: number, e: (n: number) => number = suave) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const useT = () => useCurrentFrame() / FPS;
export const useFormato = () => {
  const { width, height } = useVideoConfig();
  return { W: width, H: height, V: height > width, s: Math.min(width, height) / 1080 };
};
export const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ───────── Acabado de cine: grano, viñeta, barras de luz ─────────
export const Grano: React.FC<{ t: number; fuerza?: number }> = ({ t, fuerza = 0.05 }) => {
  const f = Math.floor(t * 24);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity: fuerza * 6 }}>
      <svg width="100%" height="100%">
        <filter id={`g${f % 8}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 8} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${f % 8})`} opacity="0.55" />
      </svg>
    </AbsoluteFill>
  );
};
export const Vineta: React.FC<{ fuerza?: number }> = ({ fuerza = 0.7 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse 85% 75% at 50% 50%, transparent 50%, rgba(0,0,0,${fuerza}) 100%)` }} />
);

/** Haces de luz dorada curvos, como en los flyers. */
export const Haces: React.FC<{ t: number; op?: number; seed?: number }> = ({ t, op = 1, seed = 0 }) => {
  const { W, H } = useFormato();
  const curvas = [0, 1, 2, 3].map((i) => {
    const y0 = H * (0.25 + 0.18 * i + 0.05 * Math.sin(seed + i));
    const amp = H * (0.12 + 0.05 * i);
    const ph = t * 0.12 + i * 1.7 + seed;
    const d = `M ${-W * 0.1} ${y0 + amp * Math.sin(ph)} C ${W * 0.3} ${y0 - amp}, ${W * 0.6} ${y0 + amp * Math.cos(ph)}, ${W * 1.1} ${y0 - amp * 0.6 * Math.sin(ph * 1.3)}`;
    return { d, w: 1.2 + i * 0.5, o: 0.5 - i * 0.08 };
  });
  return (
    <AbsoluteFill style={{ opacity: op, mixBlendMode: "screen", pointerEvents: "none" }}>
      <svg width={W} height={H}>
        <defs>
          <linearGradient id={`hz${seed}`} x1="0" x2="1">
            <stop offset="0" stopColor={GOLD} stopOpacity="0" />
            <stop offset="0.45" stopColor="#FFE3A3" stopOpacity="0.9" />
            <stop offset="1" stopColor={GOLD} stopOpacity="0" />
          </linearGradient>
          <filter id={`hb${seed}`}>
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        {curvas.map((c, i) => (
          <g key={i} opacity={c.o}>
            <path d={c.d} stroke={`url(#hz${seed})`} strokeWidth={c.w * 7} fill="none" filter={`url(#hb${seed})`} opacity="0.5" />
            <path d={c.d} stroke={`url(#hz${seed})`} strokeWidth={c.w} fill="none" />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Fondo de estudio: negro cálido, luz dorada suave arriba, reflejo de suelo. */
export const Estudio: React.FC<{ t: number; brillo?: number; haces?: number; seed?: number }> = ({ t, brillo = 1, haces = 0.7, seed = 0 }) => (
  <AbsoluteFill style={{ background: BG }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 55% at 50% 38%, rgba(227,192,112,${0.13 * brillo}) 0%, rgba(120,90,40,${0.05 * brillo}) 40%, transparent 75%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 30% at 50% 100%, rgba(227,192,112,${0.08 * brillo}), transparent 70%)` }} />
    <Haces t={t} op={haces} seed={seed} />
  </AbsoluteFill>
);

/** Destello que atraviesa al cambiar de escena */
export const Destello: React.FC<{ t: number; at: number; dur?: number }> = ({ t, at, dur = 0.7 }) => {
  const { W, H } = useFormato();
  const q = pr(t, at - dur * 0.35, at + dur * 0.65, Easing.bezier(0.3, 0, 0.2, 1));
  if (q <= 0 || q >= 1) return null;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: Math.sin(q * Math.PI) * 0.75, pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: -H * 0.3, height: H * 1.6, width: Math.max(W, H) * 0.35, left: -W * 0.5 + q * W * 2, transform: "rotate(16deg)", background: "linear-gradient(90deg, transparent, rgba(227,192,112,0.22), rgba(255,240,210,0.16), transparent)", filter: "blur(40px)" }} />
    </AbsoluteFill>
  );
};

/** Escena con fundido cruzado cinematográfico (desenfoque + escala) */
export const Escena: React.FC<{ t: number; a: number; b: number; dIn?: number; dOut?: number; children: React.ReactNode; z?: number }> = ({ t, a, b, dIn = 0.6, dOut = 0.6, children, z = 0 }) => {
  if (t < a - dIn * 0.5 - 0.02 || t > b + dOut * 0.5 + 0.02) return null;
  const i = dIn === 0 ? 1 : pr(t, a - dIn * 0.5, a + dIn * 0.5, lenta);
  const o = dOut === 0 ? 0 : pr(t, b - dOut * 0.5, b + dOut * 0.5, lenta);
  return (
    <AbsoluteFill style={{ zIndex: z, opacity: i * (1 - o), transform: `scale(${1.04 - 0.04 * i + 0.03 * o})`, filter: i < 1 || o > 0 ? `blur(${(1 - i) * 14 + o * 12}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

/** Texto que entra palabra a palabra desde un desenfoque */
export const Palabras: React.FC<{ t: number; t0: number; texto: string; paso?: number; dur?: number; oro?: string[]; cursiva?: string[]; style?: React.CSSProperties }> = ({ t, t0, texto, paso = 0.07, dur = 0.7, oro = [], cursiva = [], style }) => (
  <span style={style}>
    {texto.split(" ").map((w, k) => {
      const e = pr(t, t0 + k * paso, t0 + k * paso + dur, expo);
      const limpio = w.replace(/[¿?¡!.,]/g, "");
      const g = oro.includes(limpio);
      return (
        <span key={k} style={{ display: "inline-block", whiteSpace: "pre", opacity: e, transform: `translateY(${(1 - e) * 0.35}em)`, filter: e < 1 ? `blur(${(1 - e) * 10}px)` : undefined, color: g ? GOLD : undefined, fontStyle: g || cursiva.includes(limpio) ? "italic" : undefined }}>
          {w + (k < texto.split(" ").length - 1 ? " " : "")}
        </span>
      );
    })}
  </span>
);

/** Aviso legal discreto */
export const Aviso: React.FC<{ op: number; pos?: "arriba" | "abajo" }> = ({ op, pos = "arriba" }) => {
  const { V, s, H } = useFormato();
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: pos === "arriba" ? (V ? H * 0.145 : 34 * s) : undefined, bottom: pos === "abajo" ? 30 * s : undefined, textAlign: "center", fontFamily: SANS, fontSize: (V ? 24 : 18) * s * (V ? 1 : 1.25), letterSpacing: "0.06em", color: "rgba(244,240,230,0.55)", opacity: op, textTransform: "uppercase", fontWeight: 500 }}>
      Ejemplo con datos ficticios
    </div>
  );
};

/** Subtítulos sincronizados con la voz (siempre visibles) */
export const Subtitulos: React.FC<{ t: number; ocultar?: (t: number) => boolean }> = ({ t }) => {
  const { V, s, W, H } = useFormato();
  const c = TM.cues.find((x) => t >= x.a && t <= x.b + 0.001);
  if (!c) return null;
  const i = pr(t, c.a, c.a + 0.18, expo);
  const o = pr(t, c.b - 0.12, c.b, entra);
  const fs = V ? 50 * s : 44 * s;
  return (
    <div style={{ position: "absolute", left: W * 0.06, right: W * 0.06, top: V ? H * 0.715 : undefined, bottom: V ? undefined : H * 0.065, display: "flex", justifyContent: "center", opacity: i * (1 - o), transform: `translateY(${(1 - i) * 10}px)`, zIndex: 50 }}>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: fs, lineHeight: 1.25, color: CREAM, textAlign: "center", padding: `${0.22 * fs}px ${0.5 * fs}px`, borderRadius: 0.4 * fs, background: "rgba(8,7,5,0.62)", backdropFilter: "blur(14px)", boxShadow: "0 10px 40px rgba(0,0,0,0.35)", letterSpacing: "-0.01em", maxWidth: V ? W * 0.88 : W * 0.7 }}>
        {c.w.map((w, k) => {
          const dicha = t >= (w[1] as number) - 0.04;
          return (
            <span key={k} style={{ color: dicha ? CREAM : "rgba(244,240,230,0.45)", transition: "none" }}>
              {(k === 0 ? "" : " ") + (c.t.split(" ")[k] ?? w[0])}
            </span>
          );
        })}
      </div>
    </div>
  );
};
