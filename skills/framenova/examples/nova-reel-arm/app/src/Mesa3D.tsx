import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshReflectorMaterial, RoundedBox } from "@react-three/drei";
import { Bloom, DepthOfField, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { TM, inout, lerp, pr, useFormato } from "./comun";

// ───────── Textura por fotograma (espera a que cargue y repinta antes de capturar) ─────────
const useFotograma = (url: string) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [listo, setListo] = useState("");
  const [h0] = useState(() => delayRender("pantalla 3D"));
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    const h = delayRender("fotograma " + url);
    new THREE.TextureLoader().load(
      url,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 16;
        t.generateMipmaps = true;
        setTex((old) => {
          old?.dispose();
          return t;
        });
        setListo(url);
        continueRender(h);
      },
      undefined,
      () => continueRender(h),
    );
  }, [url]);
  useEffect(() => {
    if (listo) {
      advance(performance.now());
      continueRender(h0);
    }
  }, [listo, advance, h0]);
  return tex;
};

const SW = 0.7; // ancho de pantalla (m)
const fuente = (t: number) => {
  if (t < TM.esc.s3 + 0.5) {
    const i = Math.max(0, Math.min(275, Math.round(t * 30)));
    return { url: staticFile(`seq/bloqueo/element-${String(i).padStart(3, "0")}.jpeg`), aspect: 736 / 1480 };
  }
  const i = Math.max(0, Math.min(153, Math.round(60 + (t - 10.6) * 30)));
  return { url: staticFile(`seq/chat_movil/${String(i).padStart(5, "0")}.jpg`), aspect: 1470 / 2958 };
};

const Pantalla: React.FC<{ t: number; brillo: number }> = ({ t, brillo }) => {
  const f = fuente(t);
  const tex = useFotograma(f.url);
  const SH = SW / f.aspect;
  const b = brillo;
  return (
    <group position={[0, 0, 0.0405]}>
      <mesh position={[0, 0, -0.0005]}>
        <planeGeometry args={[SW + 0.02, SH + 0.02]} />
        <meshStandardMaterial color="#020202" roughness={0.3} />
      </mesh>
      <mesh>
        <planeGeometry args={[SW, SH]} />
        <meshBasicMaterial key={tex ? tex.uuid : "x"} map={tex ?? undefined} toneMapped={false} color={new THREE.Color(b, b, b)} />
      </mesh>
      {/* cristal: reflejos del entorno */}
      <mesh position={[0, 0, 0.002]}>
        <planeGeometry args={[SW + 0.02, SH + 0.02]} />
        <meshPhysicalMaterial transparent opacity={0.05} roughness={0.05} metalness={0} color="#ffffff" envMapIntensity={1.2} specularIntensity={0.15} />
      </mesh>
    </group>
  );
};

const Movil: React.FC<{ t: number; brillo: number; rotZ: number }> = ({ t, brillo, rotZ }) => {
  const H = SW / 0.497 + 0.07;
  return (
    <group rotation={[-Math.PI / 2, 0, rotZ]} position={[0, 0.04, 0]}>
      <RoundedBox args={[SW + 0.07, H, 0.078]} radius={0.075} smoothness={8}>
        <meshStandardMaterial color="#c8a468" metalness={1} roughness={0.22} envMapIntensity={1.3} />
      </RoundedBox>
      <Pantalla t={t} brillo={brillo} />
    </group>
  );
};

/** Franja de luz de persiana sobre la mesa (mañana) */
const Franjas: React.FC<{ op: number }> = ({ op }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 128;
    const g = c.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, "rgba(255,255,255,0)");
    gr.addColorStop(0.5, "rgba(255,255,255,1)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 4, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  if (op <= 0) return null;
  return (
    <group rotation={[-Math.PI / 2, 0, 0.55]} position={[0.2, 0.0015, -0.2]}>
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[0, -1.6 + i * 0.48, 0]}>
          <planeGeometry args={[4, 0.13]} />
          <meshBasicMaterial map={tex} transparent opacity={0.11 * op} color="#ffcf94" blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

/** Resplandor de la pantalla sobre la mesa */
const Resplandor: React.FC<{ op: number; frio: boolean; rotZ: number }> = ({ op, frio, rotZ }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.4, "rgba(255,255,255,0.35)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
  if (op <= 0) return null;
  return (
    <mesh rotation={[-Math.PI / 2, 0, rotZ]} position={[0, 0.002, 0]}>
      <planeGeometry args={[2.2, 3.2]} />
      <meshBasicMaterial map={tex} transparent opacity={0.22 * op} color={frio ? "#9fb2ff" : "#cfd8ff"} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};

/** Fondo de recepción desenfocado: luces difusas de pared, ventana y lámparas (todo fuera de foco) */
const useRadial = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.35, "rgba(255,255,255,0.45)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
const Mancha: React.FC<{ pos: [number, number, number]; esc: [number, number]; color: string; op: number }> = ({ pos, esc, color, op }) => {
  const tex = useRadial();
  return (
    <mesh position={pos}>
      <planeGeometry args={esc} />
      <meshBasicMaterial map={tex} transparent opacity={op} color={color} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};
const Recepcion: React.FC<{ manana: number }> = ({ manana }) => (
  <group>
    <mesh position={[0, 2, -7]}>
      <planeGeometry args={[30, 12]} />
      <meshStandardMaterial color={manana > 0.5 ? "#21190f" : "#0b0a09"} roughness={0.95} />
    </mesh>
    {/* ventana */}
    <Mancha pos={[-3.4, 1.6, -6.8]} esc={[6, 4.5]} color={manana > 0.5 ? "#ffcc8a" : "#28406e"} op={manana > 0.5 ? 0.85 : 0.45} />
    {/* bañadores de luz cálida en la pared */}
    <Mancha pos={[1.8, 1.1, -6.7]} esc={[5, 3.2]} color="#ffb05a" op={manana > 0.5 ? 0.35 : 0.55} />
    <Mancha pos={[4.6, 1.5, -6.7]} esc={[3, 3]} color="#ffcf86" op={0.3} />
    {/* lámparas colgantes (bokeh) */}
    {[-1.6, -0.2, 1.3, 2.6].map((x, i) => (
      <mesh key={i} position={[x, 1.25 + (i % 2) * 0.35, -4.2 - i * 0.7]}>
        <sphereGeometry args={[0.09, 24, 24]} />
        <meshBasicMaterial color="#ffd38f" toneMapped={false} />
      </mesh>
    ))}
    {Array.from({ length: 12 }).map((_, i) => (
      <mesh key={"p" + i} position={[-5 + i * 0.9, 0.5 + (i % 3) * 0.35, -9]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshBasicMaterial color={i % 2 ? "#ffcf86" : "#ffe7c2"} toneMapped={false} />
      </mesh>
    ))}
  </group>
);

type Cam = { p: [number, number, number]; l: [number, number, number] };
const Camara: React.FC<{ c: Cam; fov: number }> = ({ c, fov }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(...c.p);
    cam.fov = fov;
    cam.lookAt(...c.l);
    cam.updateProjectionMatrix();
  }, [camera, c, fov]);
  return null;
};

const mezcla = (a: Cam, b: Cam, p: number): Cam => ({
  p: [lerp(a.p[0], b.p[0], p), lerp(a.p[1], b.p[1], p), lerp(a.p[2], b.p[2], p)],
  l: [lerp(a.l[0], b.l[0], p), lerp(a.l[1], b.l[1], p), lerp(a.l[2], b.l[2], p)],
});

export const Mesa3D: React.FC<{ t: number }> = ({ t }) => {
  const { W, H, V } = useFormato();
  const E = TM.esc;
  const manana = t >= E.s2 && t < E.s3 + 0.5 ? pr(t, E.s2 - 0.1, E.s2 + 0.6) : 0;
  const chat = t >= E.s3;
  // brillo de la pantalla (la textura ya trae el apagado/encendido)
  const brillo = chat ? 0.95 : 1.0;
  // cámara
  let c: Cam;
  if (!chat && t < E.s2) {
    const p = pr(t, -0.2, E.s2 + 0.3, inout);
    c = mezcla({ p: [-1.15, 0.62, 2.7], l: [0, 0.08, 0] }, { p: [-0.42, 0.5, 1.6], l: [0, 0.05, 0] }, p);
  } else if (!chat) {
    const p = pr(t, E.s2 - 0.3, E.s3 + 0.4, inout);
    c = mezcla({ p: [1.75, 0.62, 1.9], l: [0, 0.08, 0] }, { p: [1.45, 0.56, 1.6], l: [0, 0.07, 0] }, p);
  } else {
    const p = pr(t, E.s3 + 1.2, E.s4 + 0.4, inout);
    c = V
      ? mezcla({ p: [0.15, 1.7, 1.0], l: [0, 0, -0.28] }, { p: [0.1, 1.5, 0.85], l: [0, 0, -0.26] }, p)
      : mezcla({ p: [-0.2, 1.62, 1.38], l: [-0.42, 0.0, -0.02] }, { p: [-0.16, 1.46, 1.18], l: [-0.38, 0.0, -0.02] }, p);
  }
  if (V && !chat) {
    const k = chat ? 1.25 : 1.6;
    c = { p: [c.l[0] + (c.p[0] - c.l[0]) * k * 0.7, c.l[1] + (c.p[1] - c.l[1]) * k, c.l[2] + (c.p[2] - c.l[2]) * k], l: c.l };
  }
  const fov = V ? (chat ? 50 : 46) : chat ? 34 : 30;
  const rotZ = chat ? 0.12 : 0.2;
  const luzPantalla = chat ? 0.8 : t < TM.ev.mensaje ? 0 : 1.1 * (1 - 0.5 * pr(t, TM.ev.mensaje + 2.6, TM.ev.mensaje + 3.2));
  return (
    <ThreeCanvas width={W} height={H} gl={{ antialias: true }} camera={{ fov, near: 0.05, far: 60, position: c.p }}>
      <Camara c={c} fov={fov} />
      <color attach="background" args={[manana > 0.5 ? "#140e08" : "#050506"]} />
      <fog attach="fog" args={[manana > 0.5 ? "#1a1209" : "#050506", 6, 14]} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#ffd59a" position={[2.5, 2, 1.5]} scale={[3, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffffff" position={[-2.5, 2.5, -1]} scale={[2.5, 1.5, 1]} />
        <Lightformer form="ring" intensity={1.6} color="#e3c070" position={[0, 3.5, 0.5]} scale={1.6} />
      </Environment>
      <hemisphereLight args={[manana > 0.5 ? "#ffe0b0" : "#1c2638", "#050403", manana > 0.5 ? 0.55 : 0.22]} />
      {/* luz de la pantalla sobre la mesa */}
      <Resplandor op={luzPantalla} frio={!chat} rotZ={rotZ} />
      {/* contraluz cálido (lámparas del fondo) */}
      <spotLight position={[-1.5, 2.2, -2.5]} angle={0.6} penumbra={1} intensity={manana > 0.5 ? 6 : 9} color="#ffbe72" />
      {/* sol de la mañana */}
      <directionalLight position={[-3, 2.2, -1.5]} intensity={2.6 * manana} color="#ffc98a" />
      <spotLight position={[2.2, 2.4, 2.4]} angle={0.5} penumbra={1} intensity={chat ? 5 : 3} color="#ffe7c4" />
      <Movil t={t} brillo={brillo} rotZ={rotZ} />
      <Franjas op={manana} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <MeshReflectorMaterial blur={[400, 120]} resolution={1024} mixBlur={1} mixStrength={manana > 0.5 ? 1.4 : 2.2} roughness={0.75} depthScale={1.1} minDepthThreshold={0.4} maxDepthThreshold={1.4} color={manana > 0.5 ? "#2a2219" : "#0f0d0b"} metalness={0.55} mirror={0.55} />
      </mesh>
      <Recepcion manana={manana} />
      <EffectComposer multisampling={4}>
        <DepthOfField target={[0, 0.04, 0]} focusRange={chat ? 0.05 : 0.025} bokehScale={chat ? 4 : 9} />
        <Bloom luminanceThreshold={0.72} luminanceSmoothing={0.2} intensity={0.75} mipmapBlur />
        <Noise opacity={0.035} />
        <Vignette eskil={false} offset={0.22} darkness={0.8} />
      </EffectComposer>
    </ThreeCanvas>
  );
};
