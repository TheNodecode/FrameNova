import { AbsoluteFill, interpolate } from "remotion";
import { CREAM, SANS, TM, expo, pr, useFuentes, useT } from "./comun";

// Pantalla de bloqueo del móvil de recepción (textura para el móvil 3D). 735×1479.
// Noche (22:00): entra el WhatsApp de Marta y nadie lo abre. Mañana (08:30): el mensaje sigue ahí.
export const BLOQUEO_FRAMES = Math.round(TM.esc.s3 * 30) + 2;

const IconoMensaje: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.24, background: "linear-gradient(160deg, #3ad37a, #1aa557)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35)" }}>
    <svg width={s * 0.62} height={s * 0.62} viewBox="0 0 24 24" fill="#fff">
      <path d="M12 3.2c-4.9 0-8.8 3.6-8.8 8 0 1.6.5 3.1 1.4 4.3L3.6 20l4.7-1.2c1.1.5 2.4.8 3.7.8 4.9 0 8.8-3.6 8.8-8.1S16.9 3.2 12 3.2Z" />
    </svg>
  </div>
);

export const Bloqueo: React.FC = () => {
  useFuentes();
  const t = useT();
  const manana = t >= TM.esc.s2 - 0.02;
  const msg = TM.ev.mensaje;
  // brillo de la pantalla: apagada → se enciende con el mensaje → se atenúa; por la mañana se enciende al cogerlo
  const enc = manana ? pr(t, TM.esc.s2 + 0.15, TM.esc.s2 + 0.6) : pr(t, msg - 0.05, msg + 0.25) * (1 - 0.55 * pr(t, msg + 2.6, msg + 3.2));
  const entra = manana ? 1 : pr(t, msg, msg + 0.55, expo);
  const hora = manana ? "8:30" : "22:00";
  const fecha = manana ? "lunes, 16 de noviembre" : "domingo, 15 de noviembre";
  const cuando = manana ? "ayer, 22:00" : "ahora";
  const cielo = manana
    ? "radial-gradient(ellipse 120% 70% at 30% 0%, #6b4a22 0%, #2a1d10 45%, #0d0a07 100%)"
    : "radial-gradient(ellipse 120% 70% at 70% 0%, #1b2234 0%, #0d1018 50%, #050608 100%)";
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ background: cielo, opacity: enc }}>
        <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: SANS, color: CREAM }}>
          <div style={{ fontSize: 34, fontWeight: 500, opacity: 0.85 }}>{fecha}</div>
          <div style={{ fontSize: 200, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, marginTop: 6 }}>{hora}</div>
        </div>
        {/* notificación */}
        <div style={{ position: "absolute", left: 34, right: 34, top: 430, transform: `translateY(${interpolate(entra, [0, 1], [-120, 0])}px) scale(${0.96 + 0.04 * entra})`, opacity: entra, borderRadius: 40, padding: "28px 30px", background: "rgba(40,40,44,0.72)", border: "1.5px solid rgba(255,255,255,0.10)", backdropFilter: "blur(30px)", fontFamily: SANS, color: CREAM }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <IconoMensaje s={62} />
            <div style={{ flex: 1, display: "flex", justifyContent: "space-between", fontSize: 26, color: "rgba(244,240,230,0.6)", fontWeight: 500 }}>
              <span style={{ letterSpacing: "0.04em" }}>WHATSAPP</span>
              <span>{cuando}</span>
            </div>
          </div>
          <div style={{ fontSize: 32, fontWeight: 700, marginTop: 16 }}>Marta Ruiz</div>
          <div style={{ fontSize: 31, fontWeight: 400, marginTop: 4, lineHeight: 1.3 }}>Hola, ¿tenéis hueco mañana por la tarde?</div>
        </div>
        {manana && (
          <div style={{ position: "absolute", left: 34, right: 34, top: 690, opacity: pr(t, TM.esc.s2 + 0.9, TM.esc.s2 + 1.4), textAlign: "center", fontFamily: SANS, fontSize: 26, color: "rgba(255,120,110,0.9)", fontWeight: 600 }}>● Sin responder</div>
        )}
        <div style={{ position: "absolute", bottom: 26, left: "50%", width: 270, height: 9, marginLeft: -135, borderRadius: 5, background: "rgba(255,255,255,0.75)" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
