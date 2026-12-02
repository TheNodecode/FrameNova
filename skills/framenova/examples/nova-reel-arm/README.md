# Ejemplo completo: reel viral «ARM» de NØVA (9:16, 63 s) — aprobado por el cliente

Código real de un reel con motion graphics + 3D, voz ElevenLabs acelerada, música con su golpe en la palabra clave y efectos de librería propia. Úsalo como **base**: copia `app/` a tu proyecto, `npm install --legacy-peer-deps`, cambia escenas y textos.

```
app/src/arm/Reel.tsx     el reel completo (escenas, fondo, subtítulos, montaje)
app/src/arm/Extra.tsx    robots 3D (three.js), subtítulos Sora + cursiva, cilindro de contactos, móvil de noche
app/src/arm/tiempos.json tiempos por palabra + eventos (lo genera scripts/audio_arm.py)
app/src/comun.tsx        fuentes, animación (expo, muelle), fondo, subtítulos, destellos
app/src/Mesa3D.tsx       móvil 3D sobre una mesa con pantalla por secuencia de JPG (vídeo landing)
app/src/Landing.tsx      vídeo de landing 16:9 + 9:16 (voz + música + 4 dudas + cierre)
scripts/audio_arm.py     diccionario de eventos → música alineada + efectos + ducking + tiempos
scripts/grabar-pantallas.mjs  graba una app web con API simulada (datos ficticios) para meterla en el vídeo
guion/                   guion de voz aprobado y análisis de las referencias
```
Flujo completo y reglas: `../../references/viral-reel-playbook.md`, `../../references/3d-cinematic.md`. Marca y estilo de NØVA: `../../brands/nova.md`.
Los textos y números del reel (180 mensajes, «la número 73») son del guion de ese vídeo: cámbialos.
