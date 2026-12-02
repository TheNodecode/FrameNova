import { AbsoluteFill, Audio, Easing, interpolate, staticFile } from "remotion";
import { CREAM, GOLD, SANS, SERIF, expo, entra, inout, lenta, pr, rnd, useFuentes, useT } from "../comun";
import T from "./tiempos.json";
import { Agentes3D, Curiosos2, MovilNoche, SubtitulosPro } from "./Extra";

// Reel ARM (9:16). Todo cuelga de tiempos.json (voz acelerada + música + efectos, generado por audio_arm.py).
export const ARM_FRAMES = Math.round(T.dur * 30);
const E = T.ev;
const W = 1080;
const H = 1920;
const STEEL = "#9AA3AE";
const ROJO = "#FF5A4E";
const HIELO = "#8CC4FF";
const BG = "#0A0907";

// ───────── utilidades ─────────
const ven = (t: number, a: number, b: number, di = 0.35, dout = 0.35) => pr(t, a - di * 0.5, a + di * 0.5, lenta) * (1 - pr(t, b - dout * 0.5, b + dout * 0.5, lenta));
const golpe = (t: number, at: number, k = 9) => (t >= at ? Math.exp(-(t - at) * k) : 0);
const muelle = (t: number, t0: number, dur = 0.6) => {
  const x = Math.max(0, Math.min(1, (t - t0) / dur));
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return 1 - Math.exp(-6.5 * x) * Math.cos(x * Math.PI * 1.25) * (1 - x * 0.1);
};
const S1 = E.arm - 0.15;
const S2 = E.fichas - 0.45;
const S3 = E.imagina - 0.25;
const S4 = E.quehace - 0.3;
const S5 = E.preguntando - 0.35;
const S6 = E.antes - 0.3;
const S7 = E.recibes - 0.35;
const FIN = T.dur;

// ───────── fondo: frío (CRM) → oro (ARM) ─────────
const Fondo: React.FC<{ t: number }> = ({ t }) => {
  const frio = Math.max(1 - pr(t, S1 - 0.1, S1 + 0.4), pr(t, S2, S2 + 0.5) * (1 - pr(t, S4 - 0.2, S4 + 0.4)), pr(t, S6, S6 + 0.3) * (1 - pr(t, E.ahora - 0.1, E.ahora + 0.3)));
  const pulso = 0.5 + 0.5 * Math.sin(t * 1.3);
  const rojo = ven(t, E.sitio - 0.1, E.sitio + 0.45, 0.2, 0.3);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 55% at 50% 42%, rgba(227,192,112,${(0.16 + 0.04 * pulso) * (1 - frio)}), transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 55% at 50% 40%, rgba(120,150,190,${0.16 * frio}), transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 50% 45%, rgba(255,70,60,${0.22 * rojo}), transparent 70%)` }} />
      {/* rejilla en perspectiva (suelo) */}
      <div style={{ position: "absolute", left: -400, right: -400, top: H * 0.62, height: H * 0.6, transform: "perspective(900px) rotateX(62deg)", transformOrigin: "50% 0%", backgroundImage: `linear-gradient(rgba(${frio > 0.5 ? "150,170,200" : "227,192,112"},0.16) 2px, transparent 2px), linear-gradient(90deg, rgba(${frio > 0.5 ? "150,170,200" : "227,192,112"},0.16) 2px, transparent 2px)`, backgroundSize: "120px 120px", backgroundPosition: `0 ${(t * 60) % 120}px`, WebkitMaskImage: "linear-gradient(180deg, transparent, #000 30%, #000 60%, transparent)", maskImage: "linear-gradient(180deg, transparent, #000 30%, #000 60%, transparent)" }} />
      {/* motas de luz */}
      {Array.from({ length: 22 }).map((_, i) => {
        const x = rnd(i, 1) * W;
        const y = ((rnd(i, 2) * H - t * (12 + rnd(i, 3) * 25)) % H + H) % H;
        const s = 4 + rnd(i, 4) * 10;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: frio > 0.5 ? "#b7c6db" : GOLD, opacity: 0.12 + 0.12 * rnd(i, 5), filter: `blur(${s > 9 ? 3 : 1}px)` }} />;
      })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.75) 100%)" }} />
    </AbsoluteFill>
  );
};

// ───────── texto metálico ─────────
const Metal: React.FC<{ txt: string; size: number; oro?: boolean; brillo?: number; style?: React.CSSProperties }> = ({ txt, size, oro, brillo = 0, style }) => {
  const g = oro
    ? `linear-gradient(180deg, #FFF3CC 0%, #F2D58A 28%, #C99A3E 50%, #8A6420 52%, #E8C374 78%, #FFF0C2 100%)`
    : `linear-gradient(180deg, #F4F6F9 0%, #C3CAD3 30%, #6F7782 50%, #3E444C 52%, #A9B1BC 80%, #E6EAEF 100%)`;
  return (
    <span style={{ position: "relative", display: "inline-block", fontFamily: SANS, fontWeight: 700, fontSize: size, letterSpacing: "-0.04em", lineHeight: 1, ...style }}>
      <span style={{ backgroundImage: g, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 ${size * 0.04}px ${size * 0.06}px rgba(0,0,0,0.7)) drop-shadow(0 0 ${size * (0.12 + brillo * 0.25)}px ${oro ? `rgba(227,192,112,${0.35 + brillo * 0.5})` : "rgba(170,190,215,0.18)"})` }}>{txt}</span>
      {/* barrido de luz */}
      <span style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(100deg, transparent ${30 + brillo * 0}%, rgba(255,255,255,0.75) 45%, transparent 60%)`, backgroundSize: "300% 100%", backgroundPosition: `${(1 - ((style as { "--b"?: number })?.["--b"] ?? 0)) * 100}% 0`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", mixBlendMode: "overlay" }}>{txt}</span>
    </span>
  );
};

// ───────── 0 · gancho: CRM de acero que falla ─────────
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const e = pr(t, 0, 0.5, expo);
  const g0 = E.desaparecer - 0.05;
  const glitch = t > g0 && t < g0 + 0.55 ? 1 : 0;
  const jit = glitch ? Math.sin(t * 90) * 14 : 0;
  const parp = t > g0 && t < g0 + 0.6 ? (Math.sin(t * 60) > 0 ? 1 : 0.45) : 1;
  const rompe = pr(t, S1 - 0.35, S1 + 0.15, entra);
  const letras = ["C", "R", "M"];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", transform: `translateY(${-60 + (1 - e) * 60}px) scale(${1.25 - 0.25 * e + t * 0.03})`, opacity: e * parp }}>
        {letras.map((l, i) => (
          <div key={l} style={{ transform: `translate(${jit * (i - 1) + rompe * (i - 1) * 520}px, ${rompe * (i === 1 ? -380 : 300)}px) rotate(${rompe * (i - 1) * 35}deg)`, filter: `blur(${rompe * 18}px)`, opacity: 1 - rompe }}>
            <Metal txt={l} size={330} />
          </div>
        ))}
      </div>
      {glitch > 0 && (
        <>
          <div style={{ position: "absolute", top: 700 + (Math.sin(t * 37) * 120), left: 0, right: 0, height: 26, background: "rgba(140,196,255,0.35)", mixBlendMode: "screen" }} />
          <div style={{ position: "absolute", top: 980 + Math.cos(t * 41) * 90, left: 0, right: 0, height: 10, background: "rgba(255,90,78,0.4)", mixBlendMode: "screen" }} />
        </>
      )}
      {/* reflejo */}
      <div style={{ position: "absolute", top: 1080, transform: "scaleY(-1)", opacity: 0.12 * e * (1 - rompe), WebkitMaskImage: "linear-gradient(0deg, #000, transparent 70%)", maskImage: "linear-gradient(0deg, #000, transparent 70%)" }}>
        <Metal txt="CRM" size={330} />
      </div>
    </AbsoluteFill>
  );
};

// ───────── 1 · ARM se enciende ─────────
const Arm: React.FC<{ t: number }> = ({ t }) => {
  const m = muelle(t, E.arm - 0.05, 0.7);
  const flash = golpe(t, E.arm - 0.02, 5);
  const agentes = pr(t, E.agentes - 0.1, E.agentes + 0.6, expo);
  const corto = pr(t, E.corto - 0.6, E.corto + 0.2, expo);
  const barras = pr(t, E.corto - 0.5, E.corto + 0.6, expo);
  const sube = pr(t, E.corto - 0.6, E.corto + 0.1, inout);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, rgba(255,236,190,${0.75 * flash}), rgba(227,192,112,${0.25 * flash}) 30%, transparent 60%)` }} />
      {/* anillo de luz */}
      <div style={{ position: "absolute", left: W / 2 - 520 * m, top: 880 - 520 * m, width: 1040 * m, height: 1040 * m, borderRadius: "50%", border: `3px solid rgba(227,192,112,${0.6 * (1 - pr(t, E.arm, E.arm + 1.2))})`, boxShadow: "0 0 60px rgba(227,192,112,0.35)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 880 - 175 - sube * 230, display: "flex", justifyContent: "center", transform: `scale(${1.5 - 0.5 * m - sube * 0.28})`, opacity: Math.min(1, m * 2) }}>
        <Metal txt="ARM" size={350} oro brillo={flash} style={{ "--b": pr(t, E.arm + 0.2, E.arm + 1.4) } as React.CSSProperties} />
      </div>
      <Agentes3D t={t} centroY={1235} op={1 - Math.min(1, barras * 4)} entra={agentes} />
      {/* el CRM se queda corto */}
      <div style={{ position: "absolute", left: 110, right: 110, top: 1060, opacity: barras }}>
        {[
          { n: "CRM", p: 0.38, oro: false },
          { n: "ARM", p: 1, oro: true },
        ].map((b, i) => (
          <div key={b.n} style={{ marginBottom: 46 }}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, letterSpacing: "0.18em", color: b.oro ? GOLD : STEEL, marginBottom: 14 }}>{b.n}</div>
            <div style={{ height: 34, borderRadius: 17, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${b.p * pr(t, E.corto - 0.5 + i * 0.25, E.corto + 0.5 + i * 0.25, expo) * 100}%`, borderRadius: 17, background: b.oro ? "linear-gradient(90deg, #8A6420, #E3C070, #FFF0C2)" : "linear-gradient(90deg, #3E444C, #8A939E)", boxShadow: b.oro ? "0 0 30px rgba(227,192,112,0.6)" : "none" }} />
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ───────── ficha de cliente (vacía en el problema, rellena por Nova después) ─────────
const CAMPOS = [
  ["Nombre", "Lucía Gómez"],
  ["Teléfono", "+34 6•• ••• •••"],
  ["Qué necesita", "Primera cita"],
  ["Para cuándo", "Jueves por la tarde"],
];
const Ficha: React.FC<{ t: number; llena: boolean; t0: number; y?: number; escala?: number }> = ({ t, llena, t0, y = 560, escala = 1 }) => {
  const cursor = Math.sin(t * 9) > 0;
  return (
    <div style={{ position: "absolute", left: 120, width: 840, top: y, transform: `scale(${escala})`, transformOrigin: "50% 0%", borderRadius: 40, padding: "46px 50px", background: llena ? "linear-gradient(170deg, rgba(70,58,34,0.92), rgba(24,21,15,0.95))" : "linear-gradient(170deg, rgba(48,54,63,0.92), rgba(18,20,24,0.95))", border: `2px solid ${llena ? "rgba(227,192,112,0.6)" : "rgba(170,185,205,0.25)"}`, boxShadow: `0 60px 140px rgba(0,0,0,0.7)${llena ? ", 0 0 90px rgba(227,192,112,0.18)" : ""}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 34 }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.2em", color: llena ? GOLD : STEEL }}>FICHA DE CLIENTE</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: llena ? "#1a1305" : "rgba(244,240,230,0.5)", background: llena ? GOLD : "rgba(255,255,255,0.08)", padding: "8px 18px", borderRadius: 999 }}>{llena ? "Nova · automático" : "Manual"}</div>
      </div>
      {CAMPOS.map(([k, v], i) => {
        const a = t0 + i * 0.32;
        const n = llena ? Math.floor(v.length * pr(t, a, a + 0.3)) : 0;
        const ok = llena && t > a + 0.32;
        return (
          <div key={k} style={{ marginBottom: 26 }}>
            <div style={{ fontFamily: SANS, fontSize: 26, color: "rgba(244,240,230,0.5)", marginBottom: 10 }}>{k}</div>
            <div style={{ height: 78, borderRadius: 18, border: `2px solid ${ok ? "rgba(227,192,112,0.75)" : llena ? "rgba(227,192,112,0.3)" : "rgba(170,185,205,0.18)"}`, background: "rgba(0,0,0,0.25)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", fontFamily: SANS, fontSize: 36, fontWeight: 600, color: CREAM }}>
              <span>
                {v.slice(0, n)}
                {!llena && i === 0 && cursor && <span style={{ display: "inline-block", width: 3, height: 40, background: CREAM, verticalAlign: "middle" }} />}
              </span>
              {ok && <span style={{ width: 44, height: 44, borderRadius: "50%", background: GOLD, color: "#1a1305", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 700 }}>✓</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const FichaVacia: React.FC<{ t: number }> = ({ t }) => {
  const e = muelle(t, S2 + 0.05, 0.7);
  const sello = muelle(t, E.vacia - 0.05, 0.35);
  const shake = golpe(t, E.vacia, 12) * Math.sin(t * 70) * 16;
  const polvo = pr(t, E.pierde, E.pierde + 1.1, Easing.bezier(0.4, 0, 0.6, 1));
  const reloj = (t - S2) * 220;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <div style={{ opacity: Math.min(1, e * 2) * (1 - polvo), transform: `translateY(${(1 - e) * 120}px) perspective(1600px) rotateX(${(1 - e) * 25 + 6}deg) rotateY(-8deg)`, filter: `blur(${polvo * 14}px)` }}>
        <Ficha t={t} llena={false} t0={0} y={540} />
      </div>
      {/* reloj que corre */}
      <div style={{ position: "absolute", left: 830, top: 420, width: 130, height: 130, borderRadius: "50%", border: "5px solid rgba(170,185,205,0.6)", opacity: pr(t, E.casi - 0.3, E.casi) * (1 - polvo) }}>
        <div style={{ position: "absolute", left: 61, top: 18, width: 6, height: 48, background: STEEL, transformOrigin: "50% 100%", transform: `rotate(${reloj}deg)`, borderRadius: 3 }} />
      </div>
      {/* sello VACÍA */}
      {t > E.vacia - 0.1 && (
        <div style={{ position: "absolute", left: 250, top: 830, transform: `rotate(-14deg) scale(${2.2 - 1.2 * sello})`, opacity: Math.min(1, sello * 2) * (1 - polvo), padding: "18px 46px", border: `8px solid ${ROJO}`, borderRadius: 22, color: ROJO, fontFamily: SANS, fontWeight: 700, fontSize: 130, letterSpacing: "0.08em", boxShadow: "0 0 60px rgba(255,90,78,0.4)", textShadow: "0 0 30px rgba(255,90,78,0.5)" }}>VACÍA</div>
      )}
      {/* se deshace en partículas */}
      {polvo > 0 && Array.from({ length: 60 }).map((_, i) => {
        const x0 = 140 + rnd(i, 7) * 800, y0 = 560 + rnd(i, 8) * 900;
        return <div key={i} style={{ position: "absolute", left: x0 + polvo * (200 + rnd(i, 9) * 500), top: y0 - polvo * (100 + rnd(i, 10) * 400), width: 8, height: 8, borderRadius: 2, background: rnd(i, 11) > 0.7 ? ROJO : "#9AA3AE", opacity: (1 - polvo) * 0.9 }} />;
      })}
    </AbsoluteFill>
  );
};

// ───────── 3 · 200 personas, la número 120 ─────────
const COLS = 15, CEL = 52, GAP = 8;
const GX = (W - (COLS * CEL + (COLS - 1) * GAP)) / 2, GY = 450;
const pos = (i: number) => ({ x: GX + (i % COLS) * (CEL + GAP), y: GY + Math.floor(i / COLS) * (CEL + GAP) });
const Rejilla: React.FC<{ t: number; modo: "cola" | "nova"; t0: number }> = ({ t, modo, t0 }) => {
  const N = 180;
  const llegan = modo === "cola" ? pr(t, E.n200 - 0.5, E.n200 + 0.9, Easing.bezier(0.3, 0, 0.3, 1)) : 1;
  // barrido en orden (cola)
  const lento = modo === "cola" ? Math.floor(1 + Math.max(0, t - (E.orden - 0.3)) * 6 + Math.max(0, t - (E.respondes - 0.6)) * 160) : 0;
  const i120 = 72;
  const brilla120 = modo === "cola" ? pr(t, E.n120 - 0.15, E.n120 + 0.25) : 0;
  const perdido = modo === "cola" ? pr(t, E.sitio - 0.1, E.sitio + 0.5, expo) : 0;
  const vuela = modo === "cola" ? pr(t, E.sitio + 0.4, E.sitio + 1.1, entra) : 0;
  // ola dorada (nova)
  const ola = modo === "nova" ? (t - t0) * 2.4 : -1;
  // cámara: se acerca al 120
  const zoom = modo === "cola" ? pr(t, E.n120 - 0.4, E.n120 + 0.5, inout) * (1 - pr(t, E.sitio + 1.0, E.sitio + 1.6, inout)) : 0;
  const p120 = pos(i120);
  const s = 1 + zoom * 1.25;
  const cx = W / 2 - (p120.x + CEL / 2), cy = 960 - (p120.y + CEL / 2);
  return (
    <AbsoluteFill style={{ transform: `translate(${cx * zoom}px, ${cy * zoom}px) scale(${s})`, transformOrigin: `${p120.x + CEL / 2}px ${p120.y + CEL / 2}px` }}>
      {Array.from({ length: N }).map((_, i) => {
        const p = pos(i);
        const vis = modo === "cola" ? pr(llegan * N, i - 4, i + 1) : 1;
        const atendido = modo === "cola" && i < lento;
        const actual = modo === "cola" && i === lento;
        const es120 = i === i120;
        const dist = Math.hypot(p.x - W / 2, p.y - 1000) / 900;
        const oro = modo === "nova" ? pr(ola, dist, dist + 0.15) : 0;
        let bg = "rgba(150,165,185,0.14)", bd = "rgba(170,185,205,0.22)", glow = "none";
        if (atendido) { bg = "rgba(150,165,185,0.32)"; }
        if (actual) { bg = "rgba(244,240,230,0.5)"; glow = "0 0 24px rgba(244,240,230,0.6)"; }
        if (es120 && brilla120 > 0 && perdido < 0.5) { bg = `rgba(227,192,112,${0.35 + 0.55 * brilla120})`; bd = GOLD; glow = `0 0 ${40 * brilla120}px rgba(227,192,112,0.9)`; }
        if (es120 && perdido >= 0.5) { bg = "rgba(255,90,78,0.75)"; bd = ROJO; glow = "0 0 40px rgba(255,90,78,0.8)"; }
        if (oro > 0) { bg = `rgba(227,192,112,${0.18 + 0.6 * oro})`; bd = `rgba(227,192,112,${0.4 + 0.5 * oro})`; glow = `0 0 ${20 * oro}px rgba(227,192,112,0.5)`; }
        const fx = es120 ? vuela * 900 : 0;
        return (
          <div key={i} style={{ position: "absolute", left: p.x + fx, top: p.y - vuela * (es120 ? 140 : 0), width: CEL, height: CEL, borderRadius: 15, background: bg, border: `2px solid ${bd}`, boxShadow: glow, opacity: vis * (es120 ? 1 - vuela : 1), transform: `scale(${0.6 + 0.4 * vis})`, filter: es120 && vuela > 0 ? `blur(${vuela * 8}px)` : undefined, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={oro > 0.5 ? "#1a1305" : es120 && brilla120 > 0.5 ? "#1a1305" : "rgba(244,240,230,0.55)"} strokeWidth={2}>
              {oro > 0.6 ? <path d="M5 12.5l4.2 4.2L19 7" strokeWidth={3} /> : <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.4-.7L3 21l1.8-5.2A8.4 8.4 0 1 1 21 11.5Z" />}
            </svg>
          </div>
        );
      })}
      {/* otro negocio: el cliente se va hacia aquí */}
      {modo === "cola" && vuela > 0 && (
        <div style={{ position: "absolute", left: W - 330, top: p120.y - 330, opacity: vuela, transform: `scale(${0.8 + 0.2 * vuela})`, fontFamily: SANS, textAlign: "center", width: 280 }}>
          <svg width={150} height={150} viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" strokeWidth={1.3}><path d="M3 10.5 5 4h14l2 6.5M3 10.5v9.5h18v-9.5M3 10.5c0 1.5 1.2 2.5 2.5 2.5S8 12 8 10.5c0 1.5 1.2 2.5 2.7 2.5s2.7-1 2.7-2.5c0 1.5 1.2 2.5 2.7 2.5s2.6-1 2.6-2.5M10 20v-5h4v5" /></svg>
          <div style={{ marginTop: 6, fontWeight: 700, fontSize: 26, letterSpacing: "0.18em", color: "#9AA3AE" }}>OTRO NEGOCIO</div>
        </div>
      )}
      {/* etiqueta de la que tiene prisa */}
      {modo === "cola" && brilla120 > 0 && (
        <div style={{ position: "absolute", left: p120.x - 150, top: p120.y - 120, width: 380, opacity: brilla120 * (1 - vuela), fontFamily: SANS, textAlign: "center" }}>
          <div style={{ display: "inline-block", padding: "8px 18px", borderRadius: 14, background: perdido > 0.5 ? ROJO : GOLD, color: "#1a1305", fontWeight: 700, fontSize: 24 }}>{perdido > 0.5 ? "Ya está en otro negocio" : "Nº 73 · Tiene prisa"}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
const Contador: React.FC<{ t: number }> = ({ t }) => {
  const n = Math.round(180 * pr(t, E.n200 - 0.5, E.n200 + 0.9, Easing.bezier(0.3, 0, 0.3, 1)));
  const at = Math.min(180, Math.floor(1 + Math.max(0, t - (E.orden - 0.3)) * 6 + Math.max(0, t - (E.respondes - 0.6)) * 160));
  const zoom = pr(t, E.n120 - 0.4, E.n120 + 0.2);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: 1 - zoom, fontFamily: SANS }}>
      <div style={{ fontWeight: 700, fontSize: 150, lineHeight: 1, letterSpacing: "-0.04em", color: CREAM, fontVariantNumeric: "tabular-nums" }}>{n}</div>
      <div style={{ fontWeight: 600, fontSize: 30, letterSpacing: "0.22em", color: "rgba(244,240,230,0.6)", marginTop: 10 }}>{t > E.orden - 0.3 ? `RESPONDIDOS ${Math.min(at, 180)} DE 180` : "MENSAJES PIDIENDO CITA"}</div>
    </div>
  );
};

// ───────── 4 · el ARM de Nova ─────────
const Burbuja: React.FC<{ txt: string; op: number; der?: boolean; y: number }> = ({ txt, op, der, y }) => (
  <div style={{ position: "absolute", top: y, left: der ? undefined : 120, right: der ? 120 : undefined, maxWidth: 700, padding: "26px 34px", borderRadius: 34, borderTopLeftRadius: der ? 34 : 10, borderTopRightRadius: der ? 10 : 34, background: der ? "linear-gradient(160deg, #F2D58A, #C99A3E)" : "rgba(244,240,230,0.1)", border: der ? "none" : "2px solid rgba(244,240,230,0.15)", color: der ? "#1a1305" : CREAM, fontFamily: SANS, fontWeight: 600, fontSize: 42, opacity: op, transform: `translateY(${(1 - op) * 30}px) scale(${0.92 + 0.08 * op})`, boxShadow: der ? "0 20px 60px rgba(227,192,112,0.3)" : "none" }}>{txt}</div>
);
const ArmNova: React.FC<{ t: number }> = ({ t }) => {
  const tit = ven(t, S4 + 0.1, E.contesta - 0.3, 0.5, 0.3);
  const rejilla = ven(t, E.contesta - 0.2, E.pregunta - 0.15, 0.4, 0.4);
  const wa = muelle(t, E.whatsapp - 0.05, 0.5);
  const chat = ven(t, E.pregunta - 0.2, E.rellena - 0.15, 0.4, 0.4);
  const ficha = ven(t, E.rellena - 0.2, E.propone - 0.1, 0.4, 0.4);
  const agenda = ven(t, E.propone - 0.15, E.conversacion - 0.25, 0.4, 0.4);
  const pasa = ven(t, E.conversacion - 0.3, S5 + 0.1, 0.4, 0.4);
  const sel = pr(t, E.propone + 0.55, E.propone + 0.95, expo);
  const handoff = pr(t, E.conversacion - 0.1, E.conversacion + 0.9, inout);
  return (
    <AbsoluteFill>
      {tit > 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: tit }}>
          <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 150, color: CREAM, letterSpacing: "0.04em", transform: `scale(${1.1 - 0.1 * tit})` }}>NØVA</div>
          <div style={{ marginTop: 10 }}><Metal txt="ARM" size={190} oro brillo={golpe(t, E.nova, 4)} /></div>
        </AbsoluteFill>
      )}
      {rejilla > 0 && (
        <AbsoluteFill style={{ opacity: rejilla }}>
          <Rejilla t={t} modo="nova" t0={E.contesta} />
          {wa > 0 && (
            <div style={{ position: "absolute", left: W / 2 - 110, top: 820, width: 220, height: 220, borderRadius: 60, background: "linear-gradient(160deg, #3ad37a, #1aa557)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${wa})`, boxShadow: "0 30px 90px rgba(0,0,0,0.6), 0 0 80px rgba(58,211,122,0.4)" }}>
              <svg width={130} height={130} viewBox="0 0 24 24" fill="#fff"><path d="M12 3.2c-4.9 0-8.8 3.6-8.8 8 0 1.6.5 3.1 1.4 4.3L3.6 20l4.7-1.2c1.1.5 2.4.8 3.7.8 4.9 0 8.8-3.6 8.8-8.1S16.9 3.2 12 3.2Z" /></svg>
            </div>
          )}
        </AbsoluteFill>
      )}
      {chat > 0 && (
        <AbsoluteFill style={{ opacity: chat }}>
          <Burbuja txt="Hola, ¿tenéis hueco esta semana?" op={pr(t, E.pregunta - 0.15, E.pregunta + 0.2, expo)} y={620} />
          <Burbuja txt="¡Claro! ¿Qué necesitas?" der op={pr(t, E.pregunta + 0.2, E.pregunta + 0.55, expo)} y={800} />
          <Burbuja txt="¿Y para cuándo te viene bien?" der op={pr(t, E.pregunta + 0.9, E.pregunta + 1.25, expo)} y={970} />
        </AbsoluteFill>
      )}
      {ficha > 0 && (
        <AbsoluteFill style={{ opacity: ficha, transform: `scale(${0.96 + 0.04 * ficha})` }}>
          <Ficha t={t} llena t0={E.rellena + 0.05} y={520} />
        </AbsoluteFill>
      )}
      {agenda > 0 && (
        <AbsoluteFill style={{ opacity: agenda }}>
          <div style={{ position: "absolute", left: 150, right: 150, top: 470, borderRadius: 40, padding: "40px 44px", background: "linear-gradient(170deg, rgba(56,50,40,0.92), rgba(20,18,15,0.95))", border: "2px solid rgba(227,192,112,0.35)", boxShadow: "0 60px 140px rgba(0,0,0,0.7)" }}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.2em", color: GOLD, marginBottom: 26 }}>TU AGENDA · JUEVES</div>
            {[["16:00", "Ocupado", false], ["16:30", "Ocupado", false], ["17:00", "Ocupado", false], ["17:30", "Libre", true], ["18:00", "Ocupado", false]].map(([h, est, libre], i) => {
              const elegido = libre && sel > 0.5;
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, height: 96, marginBottom: 14, padding: "0 26px", borderRadius: 20, background: libre ? `rgba(227,192,112,${0.12 + 0.6 * sel})` : "rgba(255,255,255,0.04)", border: `2px solid ${libre ? GOLD : "rgba(255,255,255,0.06)"}`, boxShadow: libre ? `0 0 ${50 * (0.4 + 0.6 * Math.abs(Math.sin(t * 4)))}px rgba(227,192,112,0.45)` : "none", transform: libre ? `scale(${1 + 0.04 * sel})` : undefined }}>
                  <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: elegido ? "#1a1305" : CREAM, width: 130 }}>{h as string}</span>
                  <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 34, color: elegido ? "#1a1305" : libre ? GOLD : "rgba(244,240,230,0.35)" }}>{elegido ? "Lucía Gómez · reservada" : (est as string)}</span>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
      {pasa > 0 && (
        <AbsoluteFill style={{ opacity: pasa }}>
          {/* Nova → persona del equipo */}
          <div style={{ position: "absolute", left: 170, top: 760, width: 210, height: 210, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFF4CF, #E3C070 40%, #8A6420 100%)", boxShadow: "0 0 90px rgba(227,192,112,0.6)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SERIF, fontSize: 56, color: "#2a1e08" }}>Nova</div>
          <div style={{ position: "absolute", right: 170, top: 760, width: 210, height: 210, borderRadius: "50%", background: "linear-gradient(160deg, #2e2a24, #14120f)", border: "3px solid rgba(244,240,230,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={110} height={110} viewBox="0 0 24 24" fill="none" stroke={CREAM} strokeWidth={1.6}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
          </div>
          <svg width={W} height={400} style={{ position: "absolute", left: 0, top: 660 }}>
            <path d={`M 380 205 Q 540 60 700 205`} stroke={GOLD} strokeWidth={6} fill="none" strokeDasharray="460" strokeDashoffset={460 * (1 - handoff)} strokeLinecap="round" />
          </svg>
          <div style={{ position: "absolute", left: 380 + 320 * handoff - 30, top: 840 - Math.sin(handoff * Math.PI) * 140, width: 60, height: 60, borderRadius: 18, background: GOLD, boxShadow: "0 0 40px rgba(227,192,112,0.8)", opacity: handoff < 1 ? 1 : 0 }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1020, display: "flex", justifyContent: "center", opacity: pr(t, E.conversacion + 0.7, E.conversacion + 1.1) }}>
            <div style={{ padding: "16px 30px", borderRadius: 999, background: "rgba(227,192,112,0.14)", border: "2px solid rgba(227,192,112,0.6)", fontFamily: SANS, fontWeight: 700, fontSize: 34, color: GOLD }}>● Atiende una persona</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ───────── 5 · los curiosos ─────────
const Curiosos: React.FC<{ t: number }> = ({ t }) => {
  const entran = pr(t, E.guardados - 0.6, E.guardados + 0.6, inout);
  const frio = pr(t, E.enfria - 0.1, E.enfria + 0.5);
  const aviso = muelle(t, E.avisa - 0.05, 0.5);
  const oro = pr(t, E.manana - 0.4, E.manana + 0.3, expo);
  const cx = W / 2, cy = 1060;
  return (
    <AbsoluteFill>
      {/* cilindro de cristal: contactos guardados */}
      <div style={{ position: "absolute", left: cx - 260, top: cy - 120, width: 520, height: 420, borderRadius: "50% / 18%", background: "linear-gradient(90deg, rgba(227,192,112,0.06), rgba(227,192,112,0.18) 30%, rgba(255,255,255,0.08) 50%, rgba(227,192,112,0.16) 75%, rgba(227,192,112,0.05))", border: "2px solid rgba(227,192,112,0.35)", boxShadow: "inset 0 0 60px rgba(227,192,112,0.15), 0 40px 120px rgba(0,0,0,0.6)" }} />
      <div style={{ position: "absolute", left: cx - 260, top: cy - 160, width: 520, height: 110, borderRadius: "50%", border: "2px solid rgba(227,192,112,0.45)", background: "rgba(227,192,112,0.06)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: cy + 330, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.22em", color: GOLD }}>CONTACTOS GUARDADOS</div>
      {Array.from({ length: 16 }).map((_, i) => {
        const x0 = 120 + (i % 8) * 110, y0 = 380 + Math.floor(i / 8) * 120;
        const x1 = cx - 200 + (i % 6) * 70, y1 = cy - 40 + Math.floor(i / 6) * 70;
        const k = pr(entran, i * 0.03, i * 0.03 + 0.55);
        const especial = i === 5;
        const fr = especial ? frio : 0;
        const go = especial ? oro : 0;
        const x = x0 + (x1 - x0) * k + (especial ? (cx - 40 - x1) * pr(t, E.enfria - 0.3, E.enfria + 0.2) : 0);
        const y = y0 + (y1 - y0) * k + (especial ? (640 - y1) * pr(t, E.enfria - 0.3, E.enfria + 0.2) : 0);
        const sz = especial ? 80 + 40 * pr(t, E.enfria - 0.3, E.enfria + 0.2) : 62;
        const bg = go > 0 ? `rgba(227,192,112,${0.4 + 0.5 * go})` : fr > 0 ? `rgba(140,196,255,${0.25 + 0.4 * fr})` : "rgba(150,165,185,0.25)";
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: sz, height: sz, borderRadius: sz * 0.28, background: bg, border: `2px solid ${go > 0 ? GOLD : fr > 0 ? HIELO : "rgba(170,185,205,0.35)"}`, boxShadow: go > 0 ? "0 0 50px rgba(227,192,112,0.8)" : fr > 0 ? "0 0 40px rgba(140,196,255,0.6)" : "none", zIndex: especial ? 3 : 1 }} />
        );
      })}
      {/* aviso de Nova */}
      {aviso > 0 && (
        <div style={{ position: "absolute", left: 130, right: 130, top: 360, transform: `translateY(${(1 - aviso) * -80}px) scale(${0.9 + 0.1 * aviso})`, opacity: Math.min(1, aviso * 2), borderRadius: 34, padding: "26px 30px", background: "rgba(30,26,20,0.92)", border: "2px solid rgba(227,192,112,0.6)", boxShadow: "0 30px 90px rgba(0,0,0,0.6), 0 0 60px rgba(227,192,112,0.2)", display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 84, height: 84, borderRadius: 24, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${Math.sin((t - E.avisa) * 18) * 14 * golpe(t, E.avisa, 3)}deg)` }}>
            <svg width={48} height={48} viewBox="0 0 24 24" fill="none" stroke="#1a1305" strokeWidth={2.2}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" /></svg>
          </div>
          <div style={{ fontFamily: SANS }}>
            <div style={{ fontWeight: 700, fontSize: 32, color: CREAM }}>Se está enfriando</div>
            <div style={{ fontWeight: 500, fontSize: 28, color: "rgba(244,240,230,0.7)", marginTop: 4 }}>Nova: retómalo hoy</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ───────── 6 · antes / ahora: la flecha se da la vuelta ─────────
const AntesAhora: React.FC<{ t: number }> = ({ t }) => {
  const giro = pr(t, E.ahora - 0.15, E.ahora + 0.45, expo);
  const flash = golpe(t, E.ahora, 6);
  const oro = giro;
  const nodo = (txt: string, x: number, icono: "eq" | "sis") => (
    <div style={{ position: "absolute", left: x, top: 780, width: 300, textAlign: "center" }}>
      <div style={{ width: 230, height: 230, margin: "0 auto", borderRadius: icono === "sis" ? 60 : "50%", background: oro > 0.5 && icono === "sis" ? "radial-gradient(circle at 35% 30%, #FFF4CF, #E3C070 45%, #8A6420)" : "linear-gradient(160deg, #3a3f47, #1a1d22)", border: `3px solid ${oro > 0.5 ? "rgba(227,192,112,0.7)" : "rgba(170,185,205,0.35)"}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: oro > 0.5 ? "0 0 80px rgba(227,192,112,0.45)" : "none" }}>
        {icono === "eq" ? (
          <svg width={120} height={120} viewBox="0 0 24 24" fill="none" stroke={oro > 0.5 ? GOLD : CREAM} strokeWidth={1.6}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5" /><circle cx="17" cy="9" r="2.6" /><path d="M16.5 14.6c2.6.1 4.3 2 5 4.9" /></svg>
        ) : (
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: oro > 0.5 ? "#2a1e08" : STEEL }}>{oro > 0.5 ? "Nova" : "Prog."}</span>
        )}
      </div>
      <div style={{ marginTop: 22, fontFamily: SANS, fontWeight: 700, fontSize: 32, letterSpacing: "0.12em", color: oro > 0.5 ? GOLD : STEEL }}>{txt}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 48%, rgba(255,236,190,${0.5 * flash}), transparent 55%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center" }}>
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 120, letterSpacing: "0.06em", color: oro > 0.5 ? "transparent" : STEEL, backgroundImage: oro > 0.5 ? "linear-gradient(180deg, #FFF3CC, #E3C070 50%, #B98A35)" : undefined, WebkitBackgroundClip: oro > 0.5 ? "text" : undefined, backgroundClip: oro > 0.5 ? "text" : undefined, textShadow: oro > 0.5 ? undefined : "none", filter: oro > 0.5 ? "drop-shadow(0 0 40px rgba(227,192,112,0.5))" : undefined, transform: `scale(${1 + 0.1 * flash})`, display: "inline-block" }}>{oro > 0.5 ? "AHORA" : "ANTES"}</span>
      </div>
      {nodo("TÚ", 70, "eq")}
      {nodo("EL PROGRAMA", W - 370, "sis")}
      {/* flecha que trabaja «para»: equipo → sistema; con el giro, sistema → equipo */}
      <div style={{ position: "absolute", left: 360, top: 870, width: 360, height: 60, transform: `rotate(${giro * 180}deg)` }}>
        <div style={{ position: "absolute", left: 0, right: 40, top: 24, height: 12, borderRadius: 6, background: oro > 0.5 ? "linear-gradient(90deg, #8A6420, #F2D58A)" : "linear-gradient(90deg, #3E444C, #9AA3AE)", boxShadow: oro > 0.5 ? "0 0 30px rgba(227,192,112,0.7)" : "none" }} />
        <div style={{ position: "absolute", right: 0, top: 0, width: 0, height: 0, borderTop: "30px solid transparent", borderBottom: "30px solid transparent", borderLeft: `50px solid ${oro > 0.5 ? "#F2D58A" : "#9AA3AE"}` }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 34, letterSpacing: "0.2em", color: oro > 0.5 ? GOLD : STEEL }}>{oro > 0.5 ? "SE ADAPTA A TI" : "TE ADAPTAS AL PROGRAMA"}</div>
    </AbsoluteFill>
  );
};

// ───────── 7 · cierre ─────────
const Cierre: React.FC<{ t: number }> = ({ t }) => {
  const tel = muelle(t, S7 + 0.05, 0.7);
  const conecta = pr(t, E.conecta - 0.1, E.conecta + 0.6, expo);
  const noche = pr(t, E.nadie - 0.9, E.nadie, expo);
  const logo = pr(t, E.perfil - 0.6, E.perfil, expo);
  const radar = (t - E.conecta) * 1.2;
  return (
    <AbsoluteFill>
      {/* logo y perfil */}
      {logo > 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: logo }}>
          <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 170, color: CREAM, letterSpacing: "0.04em", transform: `scale(${1.08 - 0.08 * logo})`, textShadow: "0 0 60px rgba(227,192,112,0.3)" }}>NØVA</div>
          <div style={{ marginTop: 30, padding: "22px 40px", borderRadius: 999, background: "linear-gradient(180deg, #F5DC98, #E3C070 55%, #C9A04B)", color: "#16120b", fontFamily: SANS, fontWeight: 700, fontSize: 46, display: "flex", alignItems: "center", gap: 18, boxShadow: `0 20px 70px rgba(227,192,112,${0.35 + 0.15 * Math.sin(t * 4)})` }}>
            <svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke="#16120b" strokeWidth={2.6}><path d="M12 19V5M5 12l7-7 7 7" /></svg>
            Enlace en mi perfil
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ───────── subtítulos cinematográficos (se mueven por la pantalla) ─────────
const ORO = ["ARM", "Nova", "Nova?", "200", "120", "WhatsApp", "solo", "equipo", "mañana", "perfil", "momento", "real", "guardados", "Ahora", "sistema", "prueba"];
const ROJAS = ["vacía", "pierde", "sitio", "nunca"];
const zona = (t: number): { top: number; align: "left" | "center" | "right" } => {
  if (t < S1) return { top: 330, align: "center" };
  if (t < S2) return { top: 1400, align: "center" };
  if (t < S3) return { top: 300, align: "left" };
  if (t < S4) return { top: 1440, align: "center" };
  if (t < E.pregunta - 0.2) return { top: 1400, align: "center" };
  if (t < E.rellena - 0.2) return { top: 1250, align: "right" };
  if (t < S5) return { top: 300, align: "center" };
  if (t < S6) return { top: 1440, align: "left" };
  if (t < S7) return { top: 1300, align: "center" };
  return { top: 300, align: "center" };
};
const Subtitulos: React.FC<{ t: number }> = ({ t }) => {
  const c = T.cues.find((x) => t >= x.a && t <= x.b);
  if (!c) return null;
  const z = zona(c.a);
  const sale = pr(t, c.b - 0.08, c.b);
  return (
    <div style={{ position: "absolute", left: 80, right: 140, top: z.top, textAlign: z.align, zIndex: 30, opacity: 1 - sale }}>
      {c.w.map((w, k) => {
        const palabra = String(w[0]);
        const t0 = Number(w[1]);
        const e = pr(t, t0 - 0.06, t0 + 0.14, expo);
        const limpio = palabra.replace(/[¿?¡!.,]/g, "");
        const oro = ORO.includes(limpio) || ORO.includes(palabra);
        const rojo = ROJAS.includes(limpio);
        const fs = oro || rojo ? 92 : 74;
        return (
          <span key={k} style={{ display: "inline-block", marginRight: 18, opacity: e, transform: `translateY(${(1 - e) * 24}px) scale(${0.85 + 0.15 * e})`, filter: e < 1 ? `blur(${(1 - e) * 8}px)` : undefined, fontFamily: oro ? SERIF : SANS, fontStyle: oro ? "italic" : "normal", fontWeight: oro ? 600 : 700, fontSize: fs, lineHeight: 1.12, letterSpacing: oro ? "-0.01em" : "-0.03em", color: rojo ? ROJO : oro ? GOLD : CREAM, textShadow: `0 6px 30px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)${oro ? ", 0 0 30px rgba(227,192,112,0.45)" : ""}` }}>
            {palabra}
          </span>
        );
      })}
    </div>
  );
};

// ───────── montaje ─────────
const Escena: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) => {
  if (t < a - 0.25 || t > b + 0.25) return null;
  const i = pr(t, a - 0.2, a + 0.2, lenta);
  const o = pr(t, b - 0.2, b + 0.2, lenta);
  return <AbsoluteFill style={{ opacity: i * (1 - o), transform: `scale(${1.06 - 0.06 * i + 0.06 * o})`, filter: i < 1 || o > 0 ? `blur(${(1 - i) * 16 + o * 16}px)` : undefined }}>{children}</AbsoluteFill>;
};

export const ReelARM: React.FC<{ audio?: "todo" | "ninguno" }> = ({ audio = "todo" }) => {
  useFuentes();
  const t = useT();
  const impactos = [0, E.arm, E.vacia, E.sitio, E.nova, E.ahora];
  let sh = 0;
  for (const at of impactos) if (t >= at) sh += 10 * Math.exp(-(t - at) * 10) * Math.sin((t - at) * 55);
  const respira = 1 + 0.012 * Math.sin(t * 0.7);
  return (
    <AbsoluteFill style={{ background: BG, fontVariantNumeric: "lining-nums" }}>
      <Fondo t={t} />
      <AbsoluteFill style={{ transform: `translate(${sh * 0.7}px, ${sh}px) scale(${respira})` }}>
        <Escena t={t} a={0} b={S1}><Gancho t={t} /></Escena>
        <Escena t={t} a={S1} b={S2}><Arm t={t} /></Escena>
        <Escena t={t} a={S2} b={S3}><FichaVacia t={t} /></Escena>
        <Escena t={t} a={S3} b={S4}>
          <Rejilla t={t} modo="cola" t0={0} />
          <Contador t={t} />
        </Escena>
        <Escena t={t} a={S4} b={S5}><ArmNova t={t} /></Escena>
        <Escena t={t} a={S5} b={S6}><Curiosos2 t={t} /></Escena>
        <Escena t={t} a={S6} b={S7}><AntesAhora t={t} /></Escena>
        <Escena t={t} a={S7} b={FIN + 1}><MovilNoche t={t} t0={S7 + 0.05} /><Cierre t={t} /></Escena>
      </AbsoluteFill>
      <SubtitulosPro t={t} />
      <AbsoluteFill style={{ background: "#000", opacity: 1 - pr(t, 0, 0.12) }} />
      {audio === "todo" && <Audio src={staticFile("arm/mezcla.wav")} />}
    </AbsoluteFill>
  );
};
export const _i = interpolate;
