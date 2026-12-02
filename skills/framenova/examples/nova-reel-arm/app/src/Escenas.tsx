import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile } from "remotion";
import { CREAM, GOLD, GOLD2, Palabras, SANS, SERIF, TM, entra, expo, inout, lenta, pr, rnd, useFormato } from "./comun";

const fr = (s: number) => Math.round(s * 30);
const E = TM.esc;
const EV = TM.ev;
/** tiempo (vídeo) en que empieza a decirse la palabra n-ésima de una frase */
export const palabra = (frase: string, n = 0) => {
  const c = TM.cues.find((x) => x.t.startsWith(frase));
  return c ? (c.w[Math.min(n, c.w.length - 1)][1] as number) : 0;
};

// ───────── Piezas ─────────
export const Estrella: React.FC<{ size: number; t: number }> = ({ size, t }) => {
  const tw = 0.75 + 0.25 * Math.sin(t * 3.1);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ filter: `drop-shadow(0 0 ${size * 0.35}px rgba(227,192,112,${0.6 * tw}))`, transform: `rotate(${t * 6}deg) scale(${0.9 + 0.1 * tw})` }}>
      <path d="M12 0 C12.8 8 16 11.2 24 12 C16 12.8 12.8 16 12 24 C11.2 16 8 12.8 0 12 C8 11.2 11.2 8 12 0Z" fill={GOLD} />
    </svg>
  );
};

/** Wordmark NØVA con brillo metálico que lo recorre */
export const Wordmark: React.FC<{ t: number; size: number; t0: number }> = ({ t, size, t0 }) => {
  const brillo = pr(t, t0 + 0.2, t0 + 1.6, Easing.bezier(0.3, 0, 0.2, 1));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.18 }}>
      <span
        style={{
          fontFamily: SERIF,
          fontWeight: 500,
          fontSize: size,
          letterSpacing: "0.04em",
          lineHeight: 1,
          backgroundImage: `linear-gradient(100deg, #f4f0e6 0%, #f4f0e6 ${brillo * 100 - 12}%, #fff6dc ${brillo * 100}%, #f4f0e6 ${brillo * 100 + 12}%, #f4f0e6 100%)`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          textShadow: "0 0 40px rgba(227,192,112,0.25)",
        }}
      >
        NØVA
      </span>
      <Estrella size={size * 0.42} t={t} />
    </div>
  );
};

/** Etiqueta de cristal dorado */
export const Chip: React.FC<{ texto: string; op: number; size: number; style?: React.CSSProperties }> = ({ texto, op, size, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: size * 0.5, padding: `${size * 0.5}px ${size * 1.1}px`, borderRadius: size * 2, background: "linear-gradient(180deg, rgba(64,54,36,0.85), rgba(26,22,16,0.85))", border: `1.5px solid rgba(227,192,112,${0.55 * op})`, boxShadow: `0 10px 40px rgba(0,0,0,0.45), 0 0 30px rgba(227,192,112,${0.18 * op})`, backdropFilter: "blur(16px)", fontFamily: SANS, fontWeight: 600, fontSize: size, color: CREAM, letterSpacing: "0.01em", opacity: op, transform: `translateY(${(1 - op) * 14}px)`, whiteSpace: "nowrap", ...style }}>
    <span style={{ width: size * 0.42, height: size * 0.42, borderRadius: "50%", background: GOLD, boxShadow: `0 0 ${size * 0.6}px ${GOLD}` }} />
    {texto}
  </div>
);

// ───────── Panel de cristal en 3D con la grabación real ─────────
type Seg = { src: string; a: number; b: number; vs: number; rate?: number; aspect?: number };
type Zoom = { t: number; s: number; fx: number; fy: number };
type Res = { a: number; b: number; x: number; y: number; w: number; h: number; texto?: string };
export const Panel: React.FC<{ t: number; x: number; y: number; w: number; rotY?: number; rotX?: number; segs: Seg[]; zooms: Zoom[]; res?: Res[]; op?: number }> = ({ t, x, y, w, rotY = -12, rotX = 4, segs, zooms, res = [], op = 1 }) => {
  const { s: S } = useFormato();
  const h = w / 1.6;
  // cámara interior (zoom suave)
  let z = zooms[0];
  for (let i = 0; i < zooms.length - 1; i++) {
    if (t >= zooms[i].t && t <= zooms[i + 1].t) {
      const p = pr(t, zooms[i].t, zooms[i + 1].t, inout);
      z = { t, s: zooms[i].s + (zooms[i + 1].s - zooms[i].s) * p, fx: zooms[i].fx + (zooms[i + 1].fx - zooms[i].fx) * p, fy: zooms[i].fy + (zooms[i + 1].fy - zooms[i].fy) * p };
    } else if (t > zooms[i + 1].t) z = zooms[i + 1];
  }
  const tx = Math.min(0, Math.max(w - w * z.s, w * 0.5 - z.fx * w * z.s));
  const ty = Math.min(0, Math.max(h - h * z.s, h * 0.5 - z.fy * h * z.s));
  const deriva = Math.sin(t * 0.35) * 1.2;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, perspective: 2600 * S, opacity: op }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${rotY + deriva}deg) rotateX(${rotX}deg)` }}>
        {/* marco de cristal */}
        <div style={{ position: "absolute", inset: -14 * S, borderRadius: 30 * S, background: "linear-gradient(145deg, rgba(227,192,112,0.55), rgba(80,64,40,0.25) 30%, rgba(30,26,20,0.6) 60%, rgba(227,192,112,0.35))", boxShadow: `0 ${60 * S}px ${140 * S}px rgba(0,0,0,0.75), 0 0 ${80 * S}px rgba(227,192,112,0.12)` }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: 18 * S, overflow: "hidden", background: "#0c0c0e" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${z.s})` }}>
            {segs.map((g, i) => {
              if (t < g.a - 0.3 || t > g.b + 0.3) return null;
              const iN = i === 0 ? 1 : pr(t, g.a - 0.15, g.a + 0.2, lenta);
              const oN = i === segs.length - 1 ? 0 : pr(t, g.b - 0.15, g.b + 0.2, lenta);
              return (
                <Sequence key={i} from={fr(g.a - 0.3)} durationInFrames={fr(g.b - g.a + 0.6)} layout="none">
                  <div style={{ position: "absolute", inset: 0, opacity: iN * (1 - oN), filter: iN < 1 ? `blur(${(1 - iN) * 6}px)` : undefined }}>
                    <OffthreadVideo src={staticFile(g.src)} startFrom={Math.max(0, fr(g.vs - 0.3 * (g.rate ?? 1)))} playbackRate={g.rate ?? 1} muted style={{ width: w, height: h, objectFit: "fill" }} />
                  </div>
                </Sequence>
              );
            })}
            {res.map((r, k) => {
              const i = pr(t, r.a, r.a + 0.4, expo);
              const o = pr(t, r.b - 0.25, r.b, entra);
              const v = i * (1 - o);
              if (v <= 0) return null;
              const g = 0.65 + 0.35 * Math.sin((t - r.a) * 6);
              return (
                <div key={k} style={{ position: "absolute", left: r.x * w - (1 - i) * 10, top: r.y * h - (1 - i) * 10, width: r.w * w + (1 - i) * 20, height: r.h * h + (1 - i) * 20, borderRadius: 8 / z.s * 1.4, border: `${2.4 / z.s}px solid ${GOLD}`, boxShadow: `0 0 ${(22 * g) / z.s}px rgba(227,192,112,0.6), inset 0 0 ${14 / z.s}px rgba(227,192,112,0.25)`, background: "rgba(227,192,112,0.07)", opacity: v, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700, fontSize: 13 / z.s * 1.2, color: GOLD, letterSpacing: "0.12em" }}>{r.texto}</div>
              );
            })}
          </div>
          {/* reflejo de cristal */}
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${115 + deriva * 4}deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0) 32%)` }} />
        </div>
      </div>
      {/* reflejo en el suelo */}
      <div style={{ position: "absolute", left: 0, top: h + 26 * S, width: w, height: h * 0.35, background: "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(227,192,112,0.12), transparent 70%)", filter: "blur(10px)" }} />
    </div>
  );
};

// ───────── Rótulo de cada duda ─────────
export const Rotulo: React.FC<{ t: number; t0: number; tMueve: number; t1: number; num: string; titulo: string; oro: string[]; respuesta?: string; tResp?: number; final?: "izq" | "arriba" }> = ({ t, t0, tMueve, t1, num, titulo, oro, respuesta, tResp = 0, final = "izq" }) => {
  const { W, H, V, s } = useFormato();
  const m = pr(t, tMueve, tMueve + 0.9, inout);
  const izq = !V && final === "izq";
  const fsG = V ? 92 * s : 104 * s;
  const fsP = V ? 62 * s : izq ? 62 * s : 64 * s;
  const fs = fsG + (fsP - fsG) * m;
  // caja grande (centrada) → caja final
  const g = { x: W * 0.08, y: V ? H * 0.34 : H * 0.3, w: W * 0.84 };
  const f = V ? { x: W * 0.07, y: H * 0.178, w: W * 0.86 } : izq ? { x: W * 0.06, y: H * 0.2, w: W * 0.33 } : { x: W * 0.1, y: H * 0.1, w: W * 0.8 };
  const x = g.x + (f.x - g.x) * m;
  const y = g.y + (f.y - g.y) * m;
  const w = g.w + (f.w - g.w) * m;
  const align = izq && m > 0.5 ? "left" : "center";
  const resp = tResp ? pr(t, tResp, tResp + 0.6, expo) : 0;
  const linea = pr(t, t0 + 0.2, t0 + 1.1, expo);
  const sale = pr(t, t1 - 0.35, t1 + 0.1);
  return (
    <div style={{ position: "absolute", left: x, width: w, top: y, textAlign: align, zIndex: 5, opacity: 1 - sale, filter: sale > 0 ? `blur(${sale * 10}px)` : undefined }}>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: (V ? 26 : 22) * s, letterSpacing: "0.32em", color: GOLD, opacity: pr(t, t0, t0 + 0.4), marginBottom: 16 * s }}>
        {num} <span style={{ color: "rgba(244,240,230,0.35)" }}>/ 04</span>
      </div>
      <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: fs, lineHeight: 1.08, color: CREAM, letterSpacing: "-0.01em", textShadow: "0 0 50px rgba(0,0,0,0.6)" }}>
        <Palabras t={t} t0={t0 + 0.05} texto={titulo} oro={oro} paso={0.06} dur={0.8} />
      </div>
      <div style={{ height: 2 * s, marginTop: 20 * s, width: (V ? 240 : 300) * s * linea, marginLeft: align === "center" ? "auto" : 0, marginRight: align === "center" ? "auto" : 0, background: `linear-gradient(90deg, ${align === "center" ? "transparent, " : ""}${GOLD}, transparent)` }} />
      {respuesta && resp > 0 && (
        <div style={{ marginTop: 18 * s, fontFamily: SERIF, fontStyle: "italic", fontSize: Math.max(fs * 0.7, 46 * s), color: GOLD, opacity: resp, transform: `translateY(${(1 - resp) * 18}px)`, filter: resp < 1 ? `blur(${(1 - resp) * 8}px)` : undefined }}>{respuesta}</div>
      )}
    </div>
  );
};

// ───────── S1 · Gancho: rótulo «Mensaje sin contestar» ─────────
export const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const { W, H, V, s } = useFormato();
  const slate = pr(t, 0.4, 1.2) * (1 - pr(t, E.s2 - 0.6, E.s2));
  const r = pr(t, EV.sin_contestar - 0.1, EV.sin_contestar + 0.6, expo);
  const slate2 = pr(t, E.s2 + 0.3, E.s2 + 1.0) * (1 - pr(t, E.s3 - 0.5, E.s3));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: V ? W * 0.08 : W * 0.06, top: V ? H * 0.19 : H * 0.09, fontFamily: SANS, fontSize: (V ? 26 : 22) * s, letterSpacing: "0.3em", color: "rgba(244,240,230,0.7)", fontWeight: 500, opacity: slate }}>RECEPCIÓN · 22:00</div>
      <div style={{ position: "absolute", left: V ? W * 0.08 : W * 0.06, top: V ? H * 0.19 : H * 0.09, fontFamily: SANS, fontSize: (V ? 26 : 22) * s, letterSpacing: "0.3em", color: "rgba(244,240,230,0.7)", fontWeight: 500, opacity: slate2 }}>A LA MAÑANA SIGUIENTE · 08:30</div>
      {r > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: V ? H * 0.23 : H * 0.14, textAlign: "center", opacity: r * (1 - pr(t, E.s2 - 0.4, E.s2 + 0.2)), transform: `scale(${1.06 - 0.06 * r})`, filter: r < 1 ? `blur(${(1 - r) * 12}px)` : undefined }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 16 * s, fontFamily: SERIF, fontWeight: 500, fontSize: (V ? 88 : 92) * s, color: CREAM, textShadow: "0 0 50px rgba(0,0,0,0.8)" }}>
            <span style={{ width: 18 * s, height: 18 * s, borderRadius: "50%", background: "#ff6a5f", boxShadow: "0 0 24px rgba(255,106,95,0.8)" }} />
            Mensaje sin <span style={{ fontStyle: "italic", color: GOLD }}>contestar</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ───────── S3 · Logo NØVA ─────────
export const Logo: React.FC<{ t: number }> = ({ t }) => {
  const { W, H, V, s } = useFormato();
  const t0 = E.s3;
  const e = pr(t, t0 - 0.05, t0 + 0.9, expo);
  const sub = pr(t, t0 + 0.45, t0 + 1.1, expo);
  const anillo = pr(t, t0, t0 + 1.4, expo);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", left: W / 2 - 700 * s * anillo, top: H / 2 - 700 * s * anillo, width: 1400 * s * anillo, height: 1400 * s * anillo, borderRadius: "50%", background: "radial-gradient(circle, rgba(227,192,112,0.22), rgba(227,192,112,0.04) 45%, transparent 65%)", opacity: 1 - anillo * 0.4 }} />
      {Array.from({ length: 40 }).map((_, i) => {
        const a = rnd(i, 2) * Math.PI * 2;
        const d = (0.15 + rnd(i, 3) * 0.6) * Math.max(W, H) * 0.5 * (0.6 + 0.4 * e) + (t - t0) * 30 * s;
        const sz = (2 + rnd(i, 4) * 4) * s;
        return <div key={i} style={{ position: "absolute", left: W / 2 + Math.cos(a) * d, top: H / 2 + Math.sin(a) * d * 0.6, width: sz, height: sz, borderRadius: "50%", background: GOLD, opacity: 0.5 * e * (0.4 + 0.6 * rnd(i, 5)), filter: "blur(0.5px)" }} />;
      })}
      <div style={{ opacity: e, transform: `scale(${0.92 + 0.08 * e}) translateY(${(1 - e) * 20}px)`, filter: e < 1 ? `blur(${(1 - e) * 16}px)` : undefined }}>
        <Wordmark t={t} size={(V ? 170 : 190) * s} t0={t0} />
      </div>
      <div style={{ marginTop: 26 * s, fontFamily: SANS, fontWeight: 500, fontSize: (V ? 34 : 30) * s, letterSpacing: "0.28em", color: "rgba(244,240,230,0.75)", opacity: sub, transform: `translateY(${(1 - sub) * 12}px)` }}>
        RECEPCIONISTA CON <span style={{ color: GOLD }}>IA</span>
      </div>
    </AbsoluteFill>
  );
};

// ───────── S3b · «contesta en el momento» (sobre el móvil 3D) ─────────
export const AlMomento: React.FC<{ t: number }> = ({ t }) => {
  const { W, H, V, s } = useFormato();
  const tr = palabra("que contesta", 4);
  const e = pr(t, tr - 0.1, tr + 0.5, expo);
  const sale = pr(t, E.s4 - 0.4, E.s4);
  return (
    <AbsoluteFill style={{ opacity: 1 - sale }}>
      <div style={{ position: "absolute", left: V ? 0 : W * 0.06, right: V ? 0 : undefined, top: V ? H * 0.16 : H * 0.36, textAlign: V ? "center" : "left", opacity: e, transform: `translateY(${(1 - e) * 20}px)`, filter: e < 1 ? `blur(${(1 - e) * 10}px)` : undefined }}>
        <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: (V ? 86 : 80) * s, lineHeight: 1.05, color: CREAM, textShadow: "0 0 40px rgba(0,0,0,0.85)" }}>
          Contesta
          <br />
          <span style={{ fontStyle: "italic", color: GOLD }}>al momento.</span>
        </div>
        <div style={{ marginTop: 18 * s, fontFamily: SANS, fontSize: (V ? 30 : 26) * s, color: "rgba(244,240,230,0.75)", fontWeight: 500 }}>22:00 · la respuesta sale sola</div>
      </div>
    </AbsoluteFill>
  );
};

// ───────── S4 · Índice de preguntas ─────────
const PREGUNTAS = ["¿Sustituye a mi programa de gestión?", "¿Y si la IA se inventa una hora?", "¿Pierdo mi número?", "¿Y la tarjeta?"];
export const Indice: React.FC<{ t: number }> = ({ t }) => {
  const { W, H, V, s } = useFormato();
  const t0 = E.s4;
  const tit = pr(t, t0 + 0.1, t0 + 0.9, expo);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: V ? W * 0.08 : W * 0.12, right: V ? W * 0.08 : undefined, top: V ? H * 0.17 : H * 0.17, width: V ? undefined : W * 0.76 }}>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: (V ? 26 : 22) * s, letterSpacing: "0.32em", color: GOLD, opacity: tit }}>ANTES DE QUE DUDES</div>
        <div style={{ marginTop: 14 * s, fontFamily: SERIF, fontWeight: 500, fontSize: (V ? 84 : 80) * s, color: CREAM, lineHeight: 1.05 }}>
          <Palabras t={t} t0={t0 + 0.15} texto="Lo que más nos preguntan" oro={["preguntan"]} />
        </div>
        <div style={{ marginTop: (V ? 60 : 46) * s }}>
          {PREGUNTAS.map((q, i) => {
            const a = t0 + 0.9 + i * 0.28;
            const e = pr(t, a, a + 0.7, expo);
            const foco = i === 0 ? pr(t, E.d1 - 0.7, E.d1 - 0.2) : 0;
            const apaga = i > 0 ? pr(t, E.d1 - 0.7, E.d1 - 0.2) : 0;
            return (
              <div key={q} style={{ display: "flex", alignItems: "baseline", gap: 30 * s, padding: `${(V ? 24 : 18) * s}px 0`, borderTop: `1px solid rgba(227,192,112,${0.25 * e})`, opacity: e * (1 - 0.7 * apaga), transform: `translateX(${(1 - e) * 40 + foco * 12 * s}px)` }}>
                <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: (V ? 26 : 22) * s, color: GOLD, letterSpacing: "0.2em", width: 60 * s }}>0{i + 1}</span>
                <span style={{ fontFamily: SERIF, fontSize: (V ? 46 : 44) * s, color: CREAM, fontStyle: foco > 0.5 ? "italic" : "normal" }}>{q}</span>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ───────── D1 · «junto a él» ─────────
export const JuntoAEl: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const { W, H, V, s } = useFormato();
  const e = pr(t, t0, t0 + 0.9, expo);
  const une = pr(t, t0 + 0.5, t0 + 1.4, inout);
  const sale = pr(t, t1 - 0.4, t1);
  const cw = (V ? 400 : 440) * s;
  const ch = (V ? 220 : 240) * s;
  const gap = (V ? 70 : 120) * s * (1 - une) + 26 * s;
  const cx = V ? W / 2 : W * 0.66;
  const cy = V ? H * 0.47 : H * 0.5;
  const tarjeta = (dx: number, titulo: React.ReactNode, sub: string, dorada: boolean) => (
    <div style={{ position: "absolute", left: cx + dx - cw / 2, top: cy - ch / 2, width: cw, height: ch, borderRadius: 28 * s, padding: 28 * s, boxSizing: "border-box", background: dorada ? "linear-gradient(160deg, rgba(90,72,40,0.92), rgba(30,25,17,0.95))" : "linear-gradient(160deg, rgba(48,46,42,0.9), rgba(22,21,19,0.95))", border: `1.5px solid ${dorada ? "rgba(227,192,112,0.6)" : "rgba(244,240,230,0.14)"}`, boxShadow: `0 40px 90px rgba(0,0,0,0.6)${dorada ? ", 0 0 60px rgba(227,192,112,0.18)" : ""}`, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div style={{ fontFamily: SANS, fontSize: 20 * s, letterSpacing: "0.2em", color: dorada ? GOLD : "rgba(244,240,230,0.5)", fontWeight: 600 }}>{sub}</div>
      <div style={{ fontFamily: SERIF, fontSize: 46 * s, color: CREAM, lineHeight: 1.1 }}>{titulo}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: e * (1 - sale), transform: `translateY(${(1 - e) * 30}px)` }}>
      {tarjeta(-(cw / 2 + gap / 2), <>Tu programa<br />de gestión</>, "LO QUE YA USAS", false)}
      {tarjeta(cw / 2 + gap / 2, <>NØVA</>, "WHATSAPP · CRM · ORIGEN", true)}
      <div style={{ position: "absolute", left: cx - 30 * s, top: cy - 30 * s, width: 60 * s, height: 60 * s, borderRadius: "50%", background: `linear-gradient(160deg, #f3d890, ${GOLD2})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700, fontSize: 36 * s, color: "#1a140b", boxShadow: "0 0 40px rgba(227,192,112,0.6)", opacity: une, transform: `scale(${0.5 + 0.5 * une})` }}>+</div>
    </AbsoluteFill>
  );
};

// ───────── D3 · número y sello oficial ─────────
export const Sello: React.FC<{ t: number; size: number; t0: number }> = ({ t, size, t0 }) => {
  const e = pr(t, t0, t0 + 1.0, expo);
  const txt = "CONEXIÓN OFICIAL · REGISTRO DE WHATSAPP · ";
  return (
    <div style={{ width: size, height: size, position: "relative", opacity: e, transform: `scale(${0.6 + 0.4 * e}) rotate(${(1 - e) * -40}deg)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #fbe7b0, #d9b264 35%, #9c7638 70%, #6d5023)", boxShadow: `0 0 ${size * 0.3}px rgba(227,192,112,0.45), inset 0 -${size * 0.05}px ${size * 0.1}px rgba(0,0,0,0.35), inset 0 ${size * 0.04}px ${size * 0.06}px rgba(255,255,255,0.5)` }} />
      <svg width={size} height={size} viewBox="0 0 200 200" style={{ position: "absolute", inset: 0, transform: `rotate(${t * 12}deg)` }}>
        <defs>
          <path id="circ" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
        </defs>
        <text fill="#3b2a12" fontFamily="Inter" fontWeight="700" fontSize="12" textLength="458" lengthAdjust="spacing">
          <textPath href="#circ" textLength="458" lengthAdjust="spacing">{txt}</textPath>
        </text>
      </svg>
      <div style={{ position: "absolute", inset: size * 0.27, borderRadius: "50%", border: `${size * 0.012}px solid rgba(59,42,18,0.5)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={size * 0.26} height={size * 0.26} viewBox="0 0 24 24" fill="none" stroke="#3b2a12" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.2 4.2L19 7" />
        </svg>
      </div>
    </div>
  );
};

export const Numero: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const { W, H, V, s } = useFormato();
  const e = pr(t, t0, t0 + 0.9, expo);
  const sale = pr(t, t1 - 0.4, t1);
  const lin1 = pr(t, palabra("Se conecta", 4) - 0.1, palabra("Se conecta", 4) + 0.6, expo);
  const lin2 = pr(t, palabra("y sigue", 2) - 0.1, palabra("y sigue", 2) + 0.6, expo);
  const cw = (V ? 900 : 800) * s;
  const left = V ? (W - cw) / 2 : W * 0.06;
  const top = V ? H * 0.36 : H * 0.36;
  return (
    <AbsoluteFill style={{ opacity: e * (1 - sale) }}>
      <div style={{ position: "absolute", left, top, width: cw, borderRadius: 34 * s, padding: `${40 * s}px ${44 * s}px`, boxSizing: "border-box", background: "linear-gradient(160deg, rgba(56,50,40,0.92), rgba(20,18,15,0.95))", border: "1.5px solid rgba(227,192,112,0.45)", boxShadow: "0 50px 120px rgba(0,0,0,0.6), 0 0 80px rgba(227,192,112,0.12)", transform: `translateY(${(1 - e) * 40}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 * s }}>
          <div style={{ width: 92 * s, height: 92 * s, borderRadius: 24 * s, background: "linear-gradient(160deg, #3ad37a, #1aa557)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={56 * s} height={56 * s} viewBox="0 0 24 24" fill="#fff">
              <path d="M12 3.2c-4.9 0-8.8 3.6-8.8 8 0 1.6.5 3.1 1.4 4.3L3.6 20l4.7-1.2c1.1.5 2.4.8 3.7.8 4.9 0 8.8-3.6 8.8-8.1S16.9 3.2 12 3.2Z" />
            </svg>
          </div>
          <div>
            <div style={{ fontFamily: SANS, fontSize: 24 * s, letterSpacing: "0.18em", color: "rgba(244,240,230,0.55)", fontWeight: 600 }}>TU NÚMERO DE WHATSAPP</div>
            <div style={{ fontFamily: SANS, fontSize: 58 * s, color: CREAM, fontWeight: 600, letterSpacing: "-0.01em", marginTop: 4 * s }}>+34 600 000 000</div>
          </div>
        </div>
        <div style={{ height: 1, background: "rgba(227,192,112,0.25)", margin: `${30 * s}px 0` }} />
        <div style={{ fontFamily: SERIF, fontSize: 44 * s, color: CREAM, lineHeight: 1.25 }}>
          <div style={{ opacity: lin1, transform: `translateX(${(1 - lin1) * 20}px)` }}>Registro <span style={{ fontStyle: "italic", color: GOLD }}>oficial</span> de WhatsApp</div>
          <div style={{ opacity: lin2, transform: `translateX(${(1 - lin2) * 20}px)` }}>A nombre de <span style={{ fontStyle: "italic", color: GOLD }}>tu clínica</span></div>
        </div>
        <div style={{ marginTop: 18 * s, fontFamily: SANS, fontSize: 24 * s, color: "rgba(244,240,230,0.55)" }}>Clínica Dental Sonrisa</div>
      </div>
      <div style={{ position: "absolute", left: V ? W / 2 - 130 * s : left + cw - 120 * s, top: V ? top - 230 * s : top - 120 * s }}>
        <Sello t={t} size={260 * s} t0={t0 + 0.4} />
      </div>
    </AbsoluteFill>
  );
};

// ───────── D4 · la tarjeta ─────────
export const Tarjeta: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const { W, H, V, s } = useFormato();
  const sale = pr(t, t1 - 0.4, t1);
  const items = [
    { a: palabra("Hoy pagas", 0) - 0.1, k: "HOY", v: <>0 €</> },
    { a: palabra("A los tres", 2) - 0.1, k: "DÍA 3", v: <>Se cobra <span style={{ fontStyle: "italic", color: GOLD }}>el plan</span></> },
    { a: palabra("cancelas", 0) - 0.15, k: "CUANDO QUIERAS", v: <>Cancelas desde <span style={{ fontStyle: "italic", color: GOLD }}>Ajustes</span></> },
  ];
  const cw = V ? W * 0.84 : W * 0.28;
  const ch = (V ? 196 : 380) * s;
  const sinLlamar = pr(t, palabra("Sin llamar") - 0.1, palabra("Sin llamar") + 0.5, expo);
  return (
    <AbsoluteFill style={{ opacity: 1 - sale }}>
      {items.map((it, i) => {
        const e = pr(t, it.a, it.a + 0.8, expo);
        const x = V ? (W - cw) / 2 : W / 2 - (cw * 3 + 40 * s * 2) / 2 + i * (cw + 40 * s);
        const y = V ? H * 0.3 + i * (ch + 26 * s) : H * 0.3;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: cw, height: ch, perspective: 1600 }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 30 * s, padding: `${30 * s}px ${36 * s}px`, boxSizing: "border-box", background: i === 0 ? "linear-gradient(160deg, rgba(110,86,44,0.95), rgba(36,29,18,0.97))" : "linear-gradient(160deg, rgba(54,49,40,0.93), rgba(20,18,15,0.96))", border: `1.5px solid rgba(227,192,112,${i === 0 ? 0.75 : 0.35})`, boxShadow: `0 40px 100px rgba(0,0,0,0.6)${i === 0 ? ", 0 0 70px rgba(227,192,112,0.25)" : ""}`, display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: e, transformOrigin: "50% 100%", transform: `rotateX(${(1 - e) * 55}deg) translateY(${(1 - e) * 30}px)`, filter: e < 1 ? `blur(${(1 - e) * 10}px)` : undefined }}>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: (V ? 24 : 22) * s, letterSpacing: "0.26em", color: GOLD }}>{it.k}</div>
              <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: (i === 0 ? (V ? 96 : 120) : V ? 58 : 54) * s, color: CREAM, lineHeight: 1.05 }}>{it.v}</div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: V ? H * 0.3 + 3 * (ch + 26 * s) + 8 * s : H * 0.3 + ch + 40 * s, display: "flex", justifyContent: "center" }}>
        <Chip texto="Sin llamar a nadie" op={sinLlamar} size={(V ? 30 : 26) * s} />
      </div>
    </AbsoluteFill>
  );
};

// ───────── Cierre ─────────
export const Cierre: React.FC<{ t: number }> = ({ t }) => {
  const { W, H, V, s } = useFormato();
  const t0 = E.cierre;
  const logo = pr(t, t0 + 0.1, t0 + 1.0, expo);
  const tb = palabra("Pulsa en", 2) - 0.6;
  const boton = pr(t, tb, tb + 0.7, expo);
  const press = pr(t, EV.boton - 0.05, EV.boton + 0.08) * (1 - pr(t, EV.boton + 0.08, EV.boton + 0.45));
  const ripple = pr(t, EV.boton, EV.boton + 0.8, expo);
  const pul = 0.5 + 0.5 * Math.sin((t - tb) * 3);
  const brillo = pr(t, tb + 0.6, tb + 1.5, Easing.bezier(0.3, 0, 0.2, 1));
  const bw = (V ? 640 : 560) * s;
  const bh = (V ? 130 : 112) * s;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 60% 45% at 50% ${V ? 46 : 50}%, rgba(227,192,112,${0.2 + 0.06 * pul}), transparent 70%)` }} />
      <div style={{ position: "absolute", top: V ? H * 0.2 : H * 0.15, opacity: logo, transform: `translateY(${(1 - logo) * 20}px)` }}>
        <Wordmark t={t} size={(V ? 110 : 96) * s} t0={t0} />
      </div>
      <div style={{ position: "absolute", top: V ? H * 0.34 : H * 0.33, left: W * 0.08, right: W * 0.08, textAlign: "center", fontFamily: SERIF, fontWeight: 500, fontSize: (V ? 92 : 96) * s, lineHeight: 1.08, color: CREAM }}>
        <Palabras t={t} t0={palabra("Pruébalo") - 0.05} texto="Pruébalo con tu clínica en mente." oro={["mente"]} paso={0.08} />
      </div>
      <div style={{ position: "absolute", top: V ? H * 0.53 : H * 0.6, left: W / 2 - bw / 2, width: bw, height: bh, opacity: boton, transform: `translateY(${(1 - boton) * 40}px) scale(${(0.94 + 0.06 * boton) * (1 - press * 0.05)})` }}>
        {ripple > 0 && ripple < 1 && <div style={{ position: "absolute", inset: -ripple * 60 * s, borderRadius: 200, border: `3px solid rgba(227,192,112,${0.7 * (1 - ripple)})` }} />}
        <div style={{ position: "absolute", inset: 0, borderRadius: bh / 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 * s, background: `linear-gradient(180deg, #F5DC98, ${GOLD} 55%, #C9A04B)`, color: "#16120b", fontFamily: SANS, fontWeight: 700, fontSize: (V ? 50 : 44) * s, letterSpacing: "-0.015em", boxShadow: `0 24px 70px rgba(227,192,112,${0.3 + pul * 0.2}), 0 0 ${60 + 50 * pul}px rgba(227,192,112,${0.25 + pul * 0.15}), inset 0 1px 0 rgba(255,255,255,0.6)`, overflow: "hidden" }}>
          Probar 3 días <span style={{ display: "inline-block", transform: `translateX(${Math.max(0, Math.sin((t - tb) * 4)) * 8 * s}px)` }}>→</span>
          <div style={{ position: "absolute", top: 0, bottom: 0, width: 160 * s, left: -200 * s + brillo * (bw + 400 * s), background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)", transform: "skewX(-20deg)" }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: V ? H * 0.53 + bh + 34 * s : H * 0.6 + bh + 30 * s, fontFamily: SANS, fontSize: (V ? 30 : 26) * s, color: "rgba(244,240,230,0.7)", opacity: pr(t, tb + 0.4, tb + 1.0), letterSpacing: "0.02em" }}>
        Hoy 0 € · Cancelas desde Ajustes
      </div>
    </AbsoluteFill>
  );
};

export const Img2 = Img;
export const _interp = interpolate;
