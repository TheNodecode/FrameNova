# 3D cinematográfico en Remotion (three.js + postprocesado)

Para móviles/objetos/robots con aspecto de estudio (reflejos, profundidad de campo, metal, bloom). Probado con Remotion 4.0.539, three 0.186, @react-three/fiber 9.8, drei 10.7, @react-three/postprocessing 3.0.

```
npm i --legacy-peer-deps @remotion/three three @react-three/fiber @react-three/drei @react-three/postprocessing postprocessing
```

## Esqueleto
```tsx
<ThreeCanvas width={W} height={H} gl={{ antialias: true }} camera={{ fov: 30, position: [0, 0, 10] }}>
  <Camara />                                   {/* componente que hace camera.position.set + lookAt en useLayoutEffect */}
  <Environment resolution={256} frames={1}>     {/* luz de estudio: SIN esto el metal sale negro */}
    <Lightformer form="rect" intensity={3} color="#ffe2a8" position={[3,3,3]} scale={[4,1.4,1]} />
    <Lightformer form="rect" intensity={1.5} color="#fff" position={[-4,2,2]} scale={[3,2,1]} />
    <Lightformer form="ring" intensity={2} color="#E3C070" position={[0,4,-2]} scale={2} />
  </Environment>
  {/* objetos */}
  <EffectComposer multisampling={4}>
    <DepthOfField target={[0,0.04,0]} focusRange={0.03} bokehScale={6} />   {/* focusRange, no focalLength */}
    <Bloom luminanceThreshold={0.72} intensity={0.75} mipmapBlur />
    <Noise opacity={0.035} />              {/* solo en 16:9; en 9:16 la compresión lo rompe */}
    <Vignette eskil={false} offset={0.22} darkness={0.8} />
  </EffectComposer>
</ThreeCanvas>
```
- **Suelo con reflejo**: `<MeshReflectorMaterial blur={[400,120]} resolution={1024} mixStrength={2} mirror={0.55} .../>` en un plano.
- **Cámara**: la cámara se mueve por tiempo con interpolación suave (`expo`/`inout`), no con OrbitControls. En vertical aleja la cámara (×1,25–1,6) y sube el FOV.
- **Fondo desenfocado** con manchas de luz aditivas (textura radial en `AdditiveBlending`), no con geometría detallada: DoF lo convierte en bokeh.

## Trucos que ahorran horas
- **Textura de pantalla (móvil con una grabación dentro)**: `useOffthreadVideoTexture` falló (sale blanco). Solución probada: exportar la grabación como **secuencia de JPG** (ffmpeg `-r 30`) y cargar el fotograma de cada frame con `THREE.TextureLoader` + `delayRender/continueRender` + `useThree(s => s.advance)` para repintar antes de capturar. Material `meshBasicMaterial toneMapped={false}`.
- **Metal dorado que no se ve negro**: `metalness 0.7–0.75`, `roughness 0.28–0.32`, `envMapIntensity 1.6`, y una `emissive` oscura del mismo color (`#3a2a0a`, 0,5). Visor oscuro `metalness .9 roughness .12`.
- **Robot sencillo (agente de IA)**: cabeza `RoundedBox` 0,98×0,78×0,8 radio 0,3; visor `RoundedBox`; ojos `capsuleGeometry` con `meshBasicMaterial` (parpadeo = escala Y 0,1 cada pocos segundos); orejas cilindros; antena con esfera que late; torso `RoundedBox`. Balanceo con `sin(t)`. Escala 0,38–0,52 si orbita bajo un texto grande. Las etiquetas («AGENTE IA») van en HTML encima, no en 3D.
- **Escala del mundo**: con cámara en z=10 y fov=30, 1 unidad ≈ 358 px en 1920 de alto. Calcula posiciones en píxeles y conviértelas.
- **Luz de la pantalla sobre la mesa**: un plano con textura radial aditiva (no una PointLight cara).
- Renderiza stills `--scale=0.5` de 3 fotogramas antes del render completo: los errores de cámara y escala se ven al instante.
