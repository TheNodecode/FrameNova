import { useLayoutEffect } from "react";
import { AbsoluteFill, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { CREAM, GOLD, SANS, SERIF, entra, expo, inout, pr, rnd } from "../comun";
import T from "./tiempos.json";

const W = 1080;
const H = 1920;
const E = T.ev;
const ROJO = "#FF5A4E";
const HIELO = "#8CC4FF";
const STEEL = "#9AA3AE";
const SORA = "'Sora', 'Inter', sans-serif";

// ───────── Agentes de IA: robots dorados en 3D ─────────
const PXU = 358; // píxeles por unidad de mundo a z = 0 (cámara z = 10, fov 30)
const Robot: React.FC<{ s: number; fase: number; t: number }> = ({ s, fase, t }) => {
  const bob = Math.sin(t * 1.8 + fase) * 0.06;
  const sway = Math.sin(t * 1.1 + fase) * 0.22;
  const ojo = Math.sin(t * 2.2 + fase * 2) > 0.96 ? 0.1 : 1; // parpadeo
  return (
    <group scale={s} position={[0, bob, 0]} rotation={[0.08, sway, Math.sin(t * 0.9 + fase) * 0.05]}>
      {/* torso */}
      <RoundedBox args={[0.62, 0.42, 0.42]} radius={0.16} smoothness={6} position={[0, -0.62, 0]}>
        <meshStandardMaterial color="#e8c777" metalness={0.75} roughness={0.32} envMapIntensity={1.6} emissive="#3a2a0a" emissiveIntensity={0.5} />
      </RoundedBox>
      <mesh position={[0, -0.62, 0.22]}>
        <circleGeometry args={[0.07, 24]} />
        <meshBasicMaterial color="#FFEBB0" toneMapped={false} />
      </mesh>
      {/* cuello */}
      <mesh position={[0, -0.34, 0]}>
        <cylinderGeometry args={[0.1, 0.13, 0.14, 20]} />
        <meshStandardMaterial color="#2b2a28" metalness={0.9} roughness={0.3} />
      </mesh>
      {/* cabeza */}
      <RoundedBox args={[0.98, 0.78, 0.8]} radius={0.3} smoothness={8} position={[0, 0.1, 0]}>
        <meshStandardMaterial color="#f2d283" metalness={0.7} roughness={0.28} envMapIntensity={1.8} emissive="#4a360d" emissiveIntensity={0.55} />
      </RoundedBox>
      {/* visor oscuro de cristal */}
      <RoundedBox args={[0.8, 0.5, 0.2]} radius={0.17} smoothness={8} position={[0, 0.1, 0.34]}>
        <meshStandardMaterial color="#0b0d12" metalness={0.9} roughness={0.12} envMapIntensity={1.6} />
      </RoundedBox>
      {/* ojos */}
      {[-0.19, 0.19].map((x) => (
        <mesh key={x} position={[x, 0.1, 0.445]} scale={[1, ojo, 1]}>
          <capsuleGeometry args={[0.055, 0.1, 6, 16]} />
          <meshBasicMaterial color="#FFE9A8" toneMapped={false} />
        </mesh>
      ))}
      {/* orejas */}
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.12, 28]} />
          <meshStandardMaterial color="#2b2a28" metalness={1} roughness={0.2} envMapIntensity={1.4} />
        </mesh>
      ))}
      {[-0.56, 0.56].map((x) => (
        <mesh key={"c" + x} position={[x, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 0.06, 20]} />
          <meshBasicMaterial color="#FFD27A" toneMapped={false} />
        </mesh>
      ))}
      {/* antena */}
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.22, 10]} />
        <meshStandardMaterial color="#2b2a28" metalness={1} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.77, 0]}>
        <sphereGeometry args={[0.07 + 0.012 * Math.sin(t * 6 + fase), 20, 20]} />
        <meshBasicMaterial color="#FFF0C0" toneMapped={false} />
      </mesh>
    </group>
  );
};
const Camara: React.FC = () => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(0, 0, 10);
    camera.lookAt(0, 0, 0);
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  }, [camera]);
  return null;
};

export const Agentes3D: React.FC<{ t: number; centroY: number; op: number; entra: number }> = ({ t, centroY, op, entra: ent }) => {
  const rx = 1.2, ry = 0.3; // unidades (1 unidad ≈ 358 px)
  const cy = (H / 2 - centroY) / PXU;
  return (
    <AbsoluteFill style={{ opacity: op, pointerEvents: "none" }}>
      <ThreeCanvas width={W} height={H} gl={{ antialias: true, alpha: true }} camera={{ fov: 30, near: 0.1, far: 60, position: [0, 0, 10] }}>
        <Camara />
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={3.2} color="#ffe2a8" position={[3, 3, 3]} scale={[4, 1.4, 1]} />
          <Lightformer form="rect" intensity={1.6} color="#ffffff" position={[-4, 2, 2]} scale={[3, 2, 1]} />
          <Lightformer form="ring" intensity={2.2} color="#E3C070" position={[0, 4, -2]} scale={2} />
        </Environment>
        <ambientLight intensity={0.35} />
        <pointLight position={[0, 1.2, 4]} intensity={40} color="#ffe3b0" />
        <pointLight position={[-2, 2, 3]} intensity={22} color="#ffffff" />
        {[0, 1, 2].map((i) => {
          const a = t * 0.85 + (i * Math.PI * 2) / 3;
          const x = Math.cos(a) * rx * ent;
          const y = cy + Math.sin(a) * ry * ent;
          const z = Math.sin(a) * 1.4;
          const esc = (0.38 + 0.14 * ((Math.sin(a) + 1) / 2)) * ent;
          return (
            <group key={i} position={[x, y, z]}>
              <Robot s={esc} fase={i * 2.1} t={t} />
            </group>
          );
        })}
      </ThreeCanvas>
      {/* etiquetas «AGENTE IA» */}
      {[0, 1, 2].map((i) => {
        const a = t * 0.85 + (i * Math.PI * 2) / 3;
        const x = W / 2 + Math.cos(a) * rx * PXU * ent;
        const y = centroY + Math.sin(a) * ry * PXU * ent;
        return (
          <div key={i} style={{ position: "absolute", left: x - 90, top: y + 92, width: 180, textAlign: "center", fontFamily: SORA, fontWeight: 700, fontSize: 24, letterSpacing: "0.2em", color: GOLD, opacity: ent * (0.55 + 0.45 * ((Math.sin(a) + 1) / 2)), textShadow: "0 0 18px rgba(227,192,112,0.7)" }}>AGENTE IA</div>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────── subtítulos: siempre centrados, tipografía propia ─────────
const ORO = ["ARM", "Nova", "WhatsApp", "ciento", "ochenta", "setenta", "tres", "solo", "agenda", "ficha", "completa", "cita", "perfil", "tiempo", "mismo", "adapta", "ti", "atrás", "prisa", "agentes", "todos", "vez", "miraban", "nadie"];
const ROJAS = ["medias", "llega", "espera", "negocio"];
const zonaTop = (t: number): number => {
  const S = (k: number) => k;
  if (t < E.arm - 0.15) return 330;
  if (t < E.fichas - 0.45) return 1390;
  if (t < E.imagina - 0.25) return 300;
  if (t < E.quehace - 0.3) return 1440;
  if (t < E.pregunta - 0.2) return 1400;
  if (t < E.rellena - 0.2) return 1260;
  if (t < E.preguntando - 0.35) return 300;
  if (t < E.antes - 0.3) return 1400;
  if (t < E.recibes - 0.35) return 1330;
  return S(300);
};
export const SubtitulosPro: React.FC<{ t: number }> = ({ t }) => {
  const c = T.cues.find((x) => t >= x.a && t <= x.b);
  if (!c) return null;
  const top = zonaTop(c.a);
  const sale = pr(t, c.b - 0.08, c.b);
  const dir = Math.floor(c.a * 7) % 3; // 0 sube, 1 entra de izquierda, 2 de derecha
  const n = c.w.length;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: 22, rowGap: 6, zIndex: 30, opacity: 1 - sale, transform: `scale(${1 - 0.03 * sale})` }}>
      {c.w.map((w, k) => {
        const palabra = String(w[0]);
        const t0 = Number(w[1]);
        const e = pr(t, t0 - 0.07, t0 + 0.16, expo);
        const limpio = palabra.replace(/[¿?¡!.,]/g, "");
        const oro = ORO.includes(limpio);
        const rojo = ROJAS.includes(limpio);
        const fs = oro ? 104 : rojo ? 96 : 78;
        const dx = dir === 1 ? (1 - e) * -70 : dir === 2 ? (1 - e) * 70 : 0;
        const dy = dir === 0 ? (1 - e) * 36 : 0;
        const brillo = Math.exp(-Math.max(0, t - t0) * 5) * (oro ? 1 : 0.4);
        const subr = oro ? pr(t, t0 + 0.05, t0 + 0.35, expo) : 0;
        return (
          <span key={k} style={{ position: "relative", display: "inline-block", opacity: e, transform: `translate(${dx}px, ${dy}px) scale(${0.8 + 0.2 * e + 0.06 * brillo})`, filter: e < 1 ? `blur(${(1 - e) * 10}px)` : undefined, fontFamily: oro ? SERIF : SORA, fontStyle: oro ? "italic" : "normal", fontWeight: oro ? 600 : 800, fontSize: fs, lineHeight: 1.05, letterSpacing: oro ? "-0.015em" : "-0.045em", color: rojo ? ROJO : oro ? GOLD : CREAM, textShadow: `0 8px 34px rgba(0,0,0,0.9), 0 0 3px rgba(0,0,0,0.95)${oro ? `, 0 0 ${30 + 40 * brillo}px rgba(227,192,112,${0.45 + 0.4 * brillo})` : rojo ? ", 0 0 30px rgba(255,90,78,0.5)" : ""}` }}>
            {palabra}
            {oro && <span style={{ position: "absolute", left: 0, bottom: -4, height: 5, width: `${subr * 100}%`, borderRadius: 3, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`, opacity: 0.85 }} />}
          </span>
        );
      })}
      {n === 0 && null}
    </div>
  );
};

// ───────── los curiosos: nadie desaparece de tu lista ─────────
const INI = ["M", "J", "L", "A", "C", "P", "S", "R", "N", "D", "V", "E", "B", "T", "I", "F"];
export const Curiosos2: React.FC<{ t: number }> = ({ t }) => {
  const entran = pr(t, E.guardados - 0.7, E.guardados + 0.9, inout);
  const sale = pr(t, E.enfria - 0.35, E.enfria + 0.25, expo);
  const frio = pr(t, E.enfria - 0.05, E.enfria + 0.5);
  const aviso = pr(t, E.avisa - 0.1, E.avisa + 0.4, expo);
  const cal = pr(t, E.manana - 0.5, E.manana + 0.35, expo);
  const cx = W / 2, cy = 930;
  const respira = 0.5 + 0.5 * Math.sin(t * 2.2);
  const rayos = (t - (E.guardados - 0.7)) * 8;
  return (
    <AbsoluteFill>
      {/* haz de luz desde arriba */}
      <div style={{ position: "absolute", left: cx - 520, top: 330, width: 1040, height: 900, opacity: 0.55 + 0.1 * respira, background: "conic-gradient(from 180deg at 50% 0%, transparent 70deg, rgba(227,192,112,0.35) 86deg, transparent 100deg, rgba(227,192,112,0.2) 112deg, transparent 126deg, rgba(227,192,112,0.28) 140deg, transparent 160deg)", WebkitMaskImage: "linear-gradient(180deg, #000, transparent 85%)", maskImage: "linear-gradient(180deg, #000, transparent 85%)", filter: "blur(6px)", transform: `rotate(${Math.sin(rayos * 0.02) * 2}deg)` }} />
      {/* base con anillos que laten */}
      {[0, 1, 2].map((k) => {
        const r = ((t * 0.5 + k / 3) % 1);
        return <div key={k} style={{ position: "absolute", left: cx - 340 - r * 200, top: cy + 250 - (170 + r * 70), width: 680 + r * 400, height: 200 + r * 120, borderRadius: "50%", border: `2px solid rgba(227,192,112,${0.45 * (1 - r)})` }} />;
      })}
      {/* cilindro de cristal */}
      <div style={{ position: "absolute", left: cx - 300, top: cy - 160, width: 600, height: 470, borderRadius: "50% / 14%", background: "linear-gradient(90deg, rgba(227,192,112,0.05), rgba(227,192,112,0.2) 28%, rgba(255,255,255,0.09) 50%, rgba(227,192,112,0.18) 74%, rgba(227,192,112,0.05))", border: "2px solid rgba(227,192,112,0.4)", boxShadow: `inset 0 0 90px rgba(227,192,112,${0.12 + 0.08 * respira}), 0 50px 140px rgba(0,0,0,0.7), 0 0 120px rgba(227,192,112,0.12)` }} />
      <div style={{ position: "absolute", left: cx - 300, top: cy - 200, width: 600, height: 130, borderRadius: "50%", border: "2px solid rgba(227,192,112,0.55)", background: "rgba(227,192,112,0.08)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: cy + 345, textAlign: "center", fontFamily: SORA, fontWeight: 700, fontSize: 32, letterSpacing: "0.26em", color: GOLD, textShadow: "0 0 24px rgba(227,192,112,0.6)" }}>TU LISTA DE CONTACTOS</div>
      {/* contactos que entran con estela */}
      {Array.from({ length: 22 }).map((_, i) => {
        const lado = i % 2 ? 1 : -1;
        const x0 = cx + lado * (430 + rnd(i, 3) * 140), y0 = 330 + rnd(i, 4) * 400;
        const x1 = cx - 190 + (i % 6) * 76 + rnd(i, 5) * 10, y1 = cy - 60 + Math.floor(i / 6) * 74;
        const k0 = i * 0.028;
        const k = pr(entran, k0, k0 + 0.5, Easing.bezier(0.3, 0, 0.2, 1));
        const especial = i === 7;
        const xs = x0 + (x1 - x0) * k, ys = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 120;
        const xe = especial ? xs + (cx - 62 - xs) * sale : xs;
        const ye = especial ? ys + (620 - ys) * sale : ys;
        const sz = especial ? 70 + 56 * sale : 62;
        const go = especial ? cal : 0;
        const bg = go > 0 ? `rgba(227,192,112,${0.45 + 0.5 * go})` : frio > 0 && especial ? `rgba(140,196,255,${0.3 + 0.45 * frio})` : `rgba(180,190,205,${0.2 + 0.08 * rnd(i, 6)})`;
        const bd = go > 0 ? GOLD : frio > 0 && especial ? HIELO : "rgba(190,200,215,0.4)";
        return (
          <div key={i} style={{ position: "absolute", left: xe - sz / 2, top: ye - sz / 2, width: sz, height: sz, borderRadius: "50%", background: bg, border: `2px solid ${bd}`, boxShadow: go > 0 ? "0 0 60px rgba(227,192,112,0.85)" : frio > 0 && especial ? "0 0 50px rgba(140,196,255,0.7)" : "none", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SORA, fontWeight: 700, fontSize: sz * 0.42, color: go > 0 ? "#1a1305" : CREAM, opacity: k > 0 ? 1 : 0, zIndex: especial ? 4 : 1 }}>
            {go > 0.6 ? "✓" : INI[i % INI.length]}
          </div>
        );
      })}
      {/* nieve del enfriamiento */}
      {frio > 0 && cal < 0.5 && Array.from({ length: 26 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: cx - 110 + rnd(i, 21) * 220, top: 560 + ((rnd(i, 22) * 300 + (t - E.enfria) * (90 + rnd(i, 23) * 90)) % 320), width: 6 + rnd(i, 24) * 6, height: 6 + rnd(i, 24) * 6, borderRadius: "50%", background: HIELO, opacity: 0.7 * frio }} />
      ))}
      {/* termómetro */}
      <div style={{ position: "absolute", left: cx + 150, top: 540, width: 34, height: 190, borderRadius: 17, border: "3px solid rgba(255,255,255,0.35)", opacity: frio * (1 - cal), overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${100 - 78 * frio}%`, background: "linear-gradient(0deg, #8CC4FF, #FFB36B)", transition: "none" }} />
      </div>
      {/* aviso de Nova */}
      {aviso > 0 && (
        <div style={{ position: "absolute", left: 120, right: 120, top: 330, transform: `translateY(${(1 - aviso) * -100}px) scale(${0.92 + 0.08 * aviso})`, opacity: aviso, borderRadius: 38, padding: "30px 34px", background: "linear-gradient(170deg, rgba(48,42,30,0.95), rgba(22,19,14,0.96))", border: "2px solid rgba(227,192,112,0.65)", boxShadow: "0 40px 110px rgba(0,0,0,0.7), 0 0 80px rgba(227,192,112,0.22)", display: "flex", alignItems: "center", gap: 28 }}>
          <div style={{ width: 96, height: 96, borderRadius: 28, background: `linear-gradient(160deg, #F5DC98, ${GOLD})`, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${Math.sin((t - E.avisa) * 22) * 16 * Math.exp(-(t - E.avisa) * 4)}deg)` }}>
            <svg width={54} height={54} viewBox="0 0 24 24" fill="none" stroke="#1a1305" strokeWidth={2.2}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" /></svg>
          </div>
          <div style={{ fontFamily: SORA }}>
            <div style={{ fontWeight: 700, fontSize: 38, color: CREAM, letterSpacing: "-0.02em" }}>Esta conversación se enfría</div>
            <div style={{ fontWeight: 500, fontSize: 30, color: "rgba(244,240,230,0.72)", marginTop: 6 }}>Nova: retómala hoy</div>
          </div>
        </div>
      )}
      {/* cita que vuelve */}
      {cal > 0 && (
        <div style={{ position: "absolute", zIndex: 8, left: cx - 190, top: 560, width: 380, opacity: cal, transform: `translateY(${(1 - cal) * 40}px) scale(${0.9 + 0.1 * cal})`, borderRadius: 30, padding: "22px 26px", background: `linear-gradient(160deg, #F5DC98, ${GOLD})`, color: "#1a1305", fontFamily: SORA, boxShadow: "0 30px 90px rgba(227,192,112,0.5)", textAlign: "center" }}>
          <div style={{ fontWeight: 700, fontSize: 24, letterSpacing: "0.18em" }}>CITA AGENDADA</div>
          <div style={{ fontWeight: 800, fontSize: 44, marginTop: 4 }}>Próxima semana ✓</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ───────── cierre: el móvil de noche con mensajes sin contestar (con contenido desde el primer segundo) ─────────
const MSGS = [
  ["M", "Hola, ¿tenéis hueco mañana?", "03:12"],
  ["J", "Quería pedir cita para esta semana", "03:40"],
  ["L", "¿Estáis abiertos los sábados?", "04:05"],
  ["A", "Buenas, ¿cuánto dura la primera visita?", "05:31"],
  ["C", "Necesito cita lo antes posible", "06:12"],
  ["P", "¿Me podéis llamar? Gracias", "06:58"],
];
export const MovilNoche: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const ent = pr(t, t0 - 0.15, t0 + 0.55, expo);
  const conecta = pr(t, E.conecta - 0.1, E.conecta + 0.7, expo);
  const sale = pr(t, E.perfil - 0.75, E.perfil - 0.1, entra);
  const luz = 0.5 + 0.5 * Math.sin(t * 3);
  const radar = (t - E.conecta) * 1.1;
  const cuantos = Math.min(MSGS.length, Math.max(0, Math.floor((t - (t0 + 0.2)) / 0.34) + 1));
  const respondidos = Math.max(0, Math.min(MSGS.length, Math.floor((t - (E.conecta + 0.35)) / 0.26)));
  const rot = Math.sin(t * 0.6) * 4;
  return (
    <AbsoluteFill style={{ opacity: 1 - sale, transform: `scale(${1 - 0.06 * sale})` }}>
      {/* halo y estrellas */}
      <div style={{ position: "absolute", left: W / 2 - 520, top: 960 - 520, width: 1040, height: 1040, borderRadius: "50%", background: `radial-gradient(circle, rgba(90,110,170,${0.22 * (1 - conecta)}), rgba(227,192,112,${0.25 * conecta}) 45%, transparent 68%)` }} />
      {Array.from({ length: 26 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: rnd(i, 31) * W, top: 380 + rnd(i, 32) * 1000, width: 3 + rnd(i, 33) * 4, height: 3 + rnd(i, 33) * 4, borderRadius: "50%", background: "#cfd8ff", opacity: (0.2 + 0.5 * Math.abs(Math.sin(t * (0.8 + rnd(i, 34)) + i))) * (1 - conecta) }} />
      ))}
      {/* móvil */}
      <div style={{ position: "absolute", left: W / 2 - 250, top: 480, width: 500, height: 1000, borderRadius: 80, background: "linear-gradient(160deg, #2c2a24, #0c0b09 45%, #1c1b17)", boxShadow: `0 0 0 3px rgba(227,192,112,${0.3 + 0.5 * conecta}), 0 70px 160px rgba(0,0,0,0.8), 0 0 ${120 * conecta}px rgba(227,192,112,0.4)`, transform: `translateY(${(1 - ent) * 420}px) perspective(1600px) rotateY(${rot}deg) rotateX(${(1 - ent) * 18}deg)`, opacity: Math.min(1, ent * 2.5), overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 14, borderRadius: 68, overflow: "hidden", background: conecta > 0.4 ? "linear-gradient(180deg, #14110a, #060504)" : "linear-gradient(180deg, #0e1220, #05060a)" }}>
          {/* reloj */}
          <div style={{ textAlign: "center", marginTop: 56, fontFamily: SORA, color: CREAM }}>
            <div style={{ fontWeight: 600, fontSize: 26, opacity: 0.7 }}>lunes, de madrugada</div>
            <div style={{ fontWeight: 700, fontSize: 118, letterSpacing: "-0.05em", lineHeight: 1 }}>03:12</div>
          </div>
          {/* radar al conectar */}
          {conecta > 0 && [0, 1, 2].map((k) => {
            const r = (radar + k / 3) % 1;
            return <div key={k} style={{ position: "absolute", left: 236 - r * 380, top: 520 - r * 380, width: r * 760, height: r * 760, borderRadius: "50%", border: `3px solid rgba(227,192,112,${0.55 * (1 - r) * conecta})` }} />;
          })}
          {/* mensajes */}
          <div style={{ position: "absolute", left: 22, right: 22, top: 250 }}>
            {MSGS.slice(0, cuantos).map(([ini, txt, hora], i) => {
              const a = t0 + 0.2 + i * 0.34;
              const e = pr(t, a, a + 0.3, expo);
              const ok = i < respondidos;
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 18px", marginBottom: 12, borderRadius: 26, background: ok ? "rgba(227,192,112,0.18)" : "rgba(255,255,255,0.09)", border: `1.5px solid ${ok ? "rgba(227,192,112,0.7)" : "rgba(255,255,255,0.14)"}`, opacity: e, transform: `translateX(${(1 - e) * -60}px) scale(${0.95 + 0.05 * e})`, boxShadow: ok ? "0 0 30px rgba(227,192,112,0.3)" : "none" }}>
                  <div style={{ width: 54, height: 54, borderRadius: "50%", background: ok ? GOLD : "rgba(255,255,255,0.18)", color: ok ? "#1a1305" : CREAM, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SORA, fontWeight: 700, fontSize: 26, flexShrink: 0 }}>{ok ? "✓" : ini}</div>
                  <div style={{ flex: 1, minWidth: 0, fontFamily: SORA, color: CREAM }}>
                    <div style={{ fontWeight: 600, fontSize: 24, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{txt}</div>
                    <div style={{ fontWeight: 500, fontSize: 19, opacity: 0.55, marginTop: 2 }}>{ok ? "Nova ya ha respondido" : `${hora} · sin responder`}</div>
                  </div>
                </div>
              );
            })}
          </div>
          {/* estado inferior */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 64, display: "flex", justifyContent: "center" }}>
            <div style={{ padding: "14px 30px", borderRadius: 999, fontFamily: SORA, fontWeight: 700, fontSize: 28, letterSpacing: "0.04em", background: conecta > 0.4 ? "rgba(227,192,112,0.18)" : "rgba(255,90,78,0.16)", border: `2px solid ${conecta > 0.4 ? "rgba(227,192,112,0.7)" : "rgba(255,90,78,0.6)"}`, color: conecta > 0.4 ? GOLD : ROJO }}>
              {conecta > 0.4 ? "● Nova conectado" : `● ${cuantos} sin responder`}
            </div>
          </div>
          <div style={{ position: "absolute", right: 34, top: 34 }}>
            <svg width={50} height={50} viewBox="0 0 24 24" fill={conecta > 0.4 ? GOLD : "#cfd8ff"} opacity={0.5 + 0.4 * luz}><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" /></svg>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
export const _s = SANS;
