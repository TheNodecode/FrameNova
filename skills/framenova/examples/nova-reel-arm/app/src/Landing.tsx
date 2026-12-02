import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Aviso, Destello, Escena, Estudio, Grano, Subtitulos, TM, Vineta, pr, useFormato, useFuentes, useT } from "./comun";
import { Mesa3D } from "./Mesa3D";
import { AlMomento, Chip, Cierre, Gancho, Indice, JuntoAEl, Logo, Numero, Panel, Rotulo, Tarjeta, palabra } from "./Escenas";

export const LANDING_FRAMES = Math.round(TM.dur * 30);
const E = TM.esc;
const fr = (s: number) => Math.round(s * 30);
const ESC = "clips/escritorio.mp4";

/** Etiquetas de cada pantalla (lado izquierdo en horizontal, sobre el panel en vertical) */
const Etiquetas: React.FC<{ t: number; items: { a: number; b: number; texto: string }[] }> = ({ t, items }) => {
  const { W, H, V, s } = useFormato();
  return (
    <>
      {items.map((it) => {
        const op = pr(t, it.a, it.a + 0.35) * (1 - pr(t, it.b - 0.25, it.b));
        if (op <= 0) return null;
        return (
          <div key={it.texto} style={{ position: "absolute", left: V ? 0 : W * 0.06, right: V ? 0 : undefined, top: V ? H * 0.655 : H * 0.66, display: "flex", justifyContent: V ? "center" : "flex-start", zIndex: 6 }}>
            <Chip texto={it.texto} op={op} size={(V ? 32 : 28) * s} />
          </div>
        );
      })}
    </>
  );
};

/** Posición del panel de pantallas según formato */
const usePanel = () => {
  const { W, H, V } = useFormato();
  return V ? { x: W * 0.04, y: H * 0.335, w: W * 0.92, rotY: -6, rotX: 3 } : { x: W * 0.43, y: H * 0.17, w: W * 0.53, rotY: -13, rotX: 4 };
};

export const Landing: React.FC<{ audio?: "todo" | "voz" | "musica" | "efectos" | "ninguno" }> = ({ audio = "todo" }) => {
  useFuentes();
  const t = useT();
  const { V, W, H } = useFormato();
  const P = usePanel();
  const zV = (s: number) => (V ? s * 1.25 : s); // en vertical la interfaz va más cerca
  const negro = 1 - pr(t, 0, 0.9);
  const tNo = palabra("No, se usa");
  const tTampoco = palabra("Tampoco.");
  const tNo3 = palabra("No.");
  const avisoOp = (a: number, b: number) => pr(t, a, a + 0.4) * (1 - pr(t, b - 0.3, b));
  const aviso = Math.max(avisoOp(0.9, E.s3), avisoOp(10.6, E.s4), avisoOp(21.2, E.d2), avisoOp(28.9, E.d3), avisoOp(palabra("Se conecta") - 0.3, E.d4));
  return (
    <AbsoluteFill style={{ background: "#000", fontVariantNumeric: "lining-nums" }}>
      <Estudio t={t} brillo={1} haces={0.55} seed={1} />

      {/* ── 1-2 · Gancho y mañana siguiente (3D) ── */}
      <Sequence from={0} durationInFrames={fr(E.s3 + 0.35)}>
        <Escena t={t} a={0} b={E.s3} dIn={0} dOut={0.5}>
          <Mesa3D t={t} />
        </Escena>
      </Sequence>
      <Escena t={t} a={0} b={E.s3} dIn={0} dOut={0.4}>
        <Gancho t={t} />
      </Escena>

      {/* ── 3 · NØVA y «contesta al momento» ── */}
      <Escena t={t} a={E.s3} b={10.75} dIn={0.35} dOut={0.6}>
        <Estudio t={t} brillo={1.6} haces={1} seed={3} />
        <Logo t={t} />
      </Escena>
      <Sequence from={fr(10.35)} durationInFrames={fr(E.s4 - 10.35 + 0.35)}>
        <Escena t={t} a={10.6} b={E.s4} dIn={0.6} dOut={0.6}>
          <Mesa3D t={t} />
          <AlMomento t={t} />
        </Escena>
      </Sequence>

      {/* ── 4 · Lo que más nos preguntan ── */}
      <Escena t={t} a={E.s4} b={E.d1} dIn={0.6} dOut={0.6}>
        <Indice t={t} />
      </Escena>

      {/* ── Duda 1 ── */}
      <Escena t={t} a={E.d1} b={E.d2} dIn={0.5} dOut={0.6}>
        <Rotulo t={t} t0={E.d1} tMueve={tNo + 0.05} t1={E.d2} num="01" titulo="¿Sustituye a mi programa de gestión?" oro={["gestión"]} respuesta="No. Se usa junto a él." tResp={tNo} />
        <JuntoAEl t={t} t0={tNo + 0.3} t1={21.3} />
        <Panel
          t={t}
          {...P}
          op={pr(t, 21.0, 21.5)}
          segs={[
            { src: ESC, a: 21.2, b: 22.9, vs: 2.2 },
            { src: ESC, a: 22.9, b: 24.0, vs: 4.7 },
            { src: ESC, a: 24.0, b: 26.6, vs: 7.0, rate: 0.75 },
          ]}
          zooms={[
            { t: 21.2, s: zV(1.0), fx: 0.55, fy: 0.35 },
            { t: 22.0, s: zV(1.35), fx: 0.6, fy: 0.3 },
            { t: 22.9, s: zV(1.0), fx: 0.5, fy: 0.4 },
            { t: 24.0, s: zV(1.05), fx: 0.55, fy: 0.45 },
            { t: 24.8, s: zV(1.5), fx: 0.68, fy: 0.45 },
            { t: 26.4, s: zV(1.6), fx: 0.68, fy: 0.45 },
          ]}
          res={[
            { a: 22.05, b: 22.9, x: 0.488, y: 0.296, w: 0.258, h: 0.088 },
            { a: 24.7, b: 26.3, x: 0.622, y: 0.235, w: 0.112, h: 0.72 },
          ]}
        />
        <Etiquetas t={t} items={[{ a: 21.3, b: 22.9, texto: "Bandeja compartida" }, { a: 22.9, b: 24.0, texto: "CRM" }, { a: 24.0, b: 26.1, texto: "Origen del paciente" }]} />
      </Escena>

      {/* ── Duda 2 ── */}
      <Escena t={t} a={E.d2} b={E.d3} dIn={0.5} dOut={0.6}>
        <Rotulo t={t} t0={E.d2} tMueve={tTampoco + 0.05} t1={E.d3} num="02" titulo="¿Y si la IA se inventa una hora?" oro={["inventa"]} respuesta="Tampoco." tResp={tTampoco} />
        <Panel
          t={t}
          {...P}
          op={pr(t, 28.7, 29.2)}
          segs={[
            { src: ESC, a: 28.9, b: 31.5, vs: 15.0, rate: 0.6 },
            { src: ESC, a: 31.5, b: 34.9, vs: 19.2, rate: 1.0 },
          ]}
          zooms={[
            { t: 28.9, s: zV(1.0), fx: 0.5, fy: 0.5 },
            { t: 29.8, s: zV(1.55), fx: 0.3, fy: 0.6 },
            { t: 31.4, s: zV(1.6), fx: 0.3, fy: 0.6 },
            { t: 31.6, s: zV(1.0), fx: 0.5, fy: 0.4 },
            { t: 32.5, s: zV(1.45), fx: 0.6, fy: 0.25 },
            { t: 34.6, s: zV(1.5), fx: 0.6, fy: 0.25 },
          ]}
          res={[
            { a: 29.7, b: 31.4, x: 0.216, y: 0.614, w: 0.106, h: 0.034, texto: "LIBRE" },
            { a: 29.95, b: 31.4, x: 0.216, y: 0.677, w: 0.106, h: 0.034, texto: "LIBRE" },
            { a: 32.6, b: 34.6, x: 0.488, y: 0.318, w: 0.258, h: 0.112 },
            { a: 33.0, b: 34.6, x: 0.398, y: 0.092, w: 0.1, h: 0.03 },
          ]}
        />
        <Etiquetas t={t} items={[{ a: 29.0, b: 31.5, texto: "Horas libres de tu agenda" }, { a: 31.6, b: 34.6, texto: "Pasa a tu equipo" }]} />
      </Escena>

      {/* ── Duda 3 ── */}
      <Escena t={t} a={E.d3} b={E.d4} dIn={0.5} dOut={0.6}>
        <Rotulo t={t} t0={E.d3} tMueve={tNo3 + 0.1} t1={E.d4} num="03" titulo="¿Pierdo mi número?" oro={["número"]} respuesta="No." tResp={tNo3} final={V ? "izq" : "arriba"} />
        <Numero t={t} t0={palabra("Se conecta") - 0.35} t1={E.d4} />
        {!V && (
          <Panel
            t={t}
            x={W * 0.55}
            y={H * 0.3}
            w={W * 0.4}
            rotY={-16}
            rotX={4}
            op={pr(t, palabra("Se conecta") + 0.3, palabra("Se conecta") + 0.9)}
            segs={[{ src: "clips/canales.mp4", a: 36.0, b: 41.5, vs: 0.5, rate: 0.3 }]}
            zooms={[
              { t: 36.5, s: 1.0, fx: 0.6, fy: 0.3 },
              { t: 38.0, s: 1.55, fx: 0.62, fy: 0.3 },
              { t: 41.0, s: 1.6, fx: 0.62, fy: 0.3 },
            ]}
            res={[
              { a: 38.0, b: 40.9, x: 0.38, y: 0.235, w: 0.42, h: 0.025 },
              { a: 38.4, b: 40.9, x: 0.375, y: 0.285, w: 0.575, h: 0.07 },
            ]}
          />
        )}
      </Escena>

      {/* ── Duda 4 ── */}
      <Escena t={t} a={E.d4} b={E.cierre} dIn={0.5} dOut={0.6}>
        <Rotulo t={t} t0={E.d4} tMueve={palabra("Hoy pagas") - 0.35} t1={E.cierre} num="04" titulo="¿Y la tarjeta?" oro={["tarjeta"]} final="arriba" />
        <Tarjeta t={t} t0={E.d4} t1={E.cierre} />
      </Escena>

      {/* ── Cierre ── */}
      <Escena t={t} a={E.cierre} b={E.fin + 1} dIn={0.6} dOut={0}>
        <Estudio t={t} brillo={1.4} haces={1} seed={5} />
        <Cierre t={t} />
      </Escena>

      {[E.s3, E.s4, E.d1, E.d2, E.d3, E.d4, E.cierre].map((at) => (
        <Destello key={at} t={t} at={at} />
      ))}
      <Aviso op={aviso} />
      <Subtitulos t={t} />
      <Grano t={t} fuerza={0.045} />
      <Vineta fuerza={0.55} />
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(negro, pr(t, E.fin - 0.5, E.fin)) }} />

      {(audio === "todo" || audio === "voz") && <Audio src={staticFile("audio/voz.wav")} />}
      {(audio === "todo" || audio === "musica") && <Audio src={staticFile("audio/musica.wav")} />}
      {(audio === "todo" || audio === "efectos") && <Audio src={staticFile("audio/efectos.wav")} />}
    </AbsoluteFill>
  );
};
