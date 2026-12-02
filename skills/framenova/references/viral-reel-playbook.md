# Reel viral desde referencias (playbook probado)

Para cuando el usuario pasa uno o varios vídeos virales de referencia y pide «hazme uno igual pero mejor» (negocio local, clínica, marca personal, SaaS…). Probado en un reel de 63 s 9:16 aprobado por el cliente. Complementa `viral-tech-style.md` (reels con persona a cámara); aquí el vídeo es **motion graphics sin persona**, con voz en off, música y 3D.

## 1 · Analiza las referencias (no te saltes esto)
```
python scripts/analyze-reference.py "ruta/video.mp4" --out work/ref1
```
Saca fotogramas cada 0,5 s, hojas de contacto con su tiempo, cortes por diferencia entre fotogramas, ritmo de cambio y movimiento medio. Además transcribe con `scripts/transcribe.mjs` (palabras con tiempos). **Mira las hojas de contacto una a una** y anota por tiempo: qué se ve, qué se oye, qué hace la cámara/texto. Mide: palabras/minuto, un cambio fuerte cada X s, % de tiempo con movimiento, si hay música bajo la voz, tipo de subtítulo, posición del texto.
- Si te pasan el mismo texto como «dos guiones», compáralos con la transcripción: pueden ser el mismo vídeo.
- Ritmo que funciona en reels de este tipo: 160–185 palabras/min en el original; tras acelerar tu voz ≈ 3,3–3,5 palabras/s; un cambio visual cada 2–2,5 s; movimiento en ≥ 60 % del tiempo.

## 2 · Fórmula que comparten los virales (copia la estructura, NUNCA el texto)
1. **Gancho = pregunta provocadora en ≤ 3 s** con la palabra clave en pantalla desde el fotograma 0 («¿Van a desaparecer los X?»). Cambio de color/era en la palabra clave (gris apagado → oro encendido).
2. **Problema con un número concreto**, no abstracto (200 mensajes, la número 73): el espectador se ve a sí mismo.
3. **La pérdida se ve** (el cliente se va hacia «otro negocio», ficha con sello rojo).
4. **Solución en 3 verbos reales del producto** (contesta, averigua, completa…).
5. **Objeción resuelta en voz** («¿y los que solo miraban? No desaparecen»).
6. **Eslogan propio** de contraste ANTES/AHORA con giro visual (la flecha se da la vuelta).
7. **Cierre de valor, sin vender** + CTA que exista de verdad en esa plataforma.
- **Adapta de verdad**: cambia números, ejemplos, orden de frases y palabras. Un cliente que ve su guion con las mismas frases de la referencia lo rechaza (pasó). Pasa tu guion por una comparación con la transcripción de la referencia y reescribe todo tramo de >3 palabras idénticas.
- **CTA según plataforma**: Reel/TikTok orgánico → «enlace en mi perfil» (**no hay botón**); comentar una palabra solo si hay respuesta automática; anuncio → botón del anuncio; web → botón de la página.
- Contenido regulado: nada de resultados/cifras inventadas, testimonios, «garantizado»; los números de ejemplo van como «imagina…».

## 3 · Voz (ElevenLabs u otra) y subtítulos sincronizados
1. El cliente genera la voz. Tú entregas antes un **guion limpio** (texto plano, números en palabras, una idea por línea, línea en blanco = respiración).
2. Transcribe la voz final → `python scripts/group-words.py work/voz` → `work/voz/words.json` (palabras con tiempos).
3. **Acelera sin cambiar el tono**: `python scripts/voice-speedup.py voz.mp3 --words work/voz/words.json --tempo 1.07 --max-pause 0.20` recorta pausas largas a una respiración, aplica `atempo` y reescribe los tiempos de cada palabra. Una voz de 72 s queda en ~63 s (3,4 palabras/s).
4. Comprueba la sincronía transcribiendo la voz ya acelerada: desfase mediano < 0,05 s.
5. **Subtítulos**: golpes de 1–4 palabras; **centrados**; palabra clave más grande en color de marca (serif cursiva), pérdidas en rojo; entradas variadas (sube / desde un lado) con desenfoque; altura distinta por escena para no tapar el dibujo; deja libres las zonas de la interfaz de Reels (arriba 14 %, abajo 20 %, columna derecha). Dos familias como máximo: sans geométrica muy gruesa (Sora, Inter Tight) + serif cursiva (Playfair, Instrument Serif).

## 4 · Música alineada al golpe + efectos
- Analiza la canción (energía por segundo, BPM por autocorrelación del flujo espectral, golpes graves). **Desplaza la canción para que su golpe fuerte caiga en la palabra clave** (offset = golpe_canción − palabra_clave). La intro floja se salta.
- Ducking guiado por la envolvente de la voz: música ≈ −19,5 dB en pausas y −26 dB bajo la voz (ataque ~50 ms, suelta ~300 ms). Voz ≈ −18 dBFS rms. Pico < 0,95.
- **Fin seco**: la voz acaba y el vídeo acaba 0,1 s después, sin fundido a negro, para que el bucle del reel enlace sin silencio.
- **Efectos**: usa la librería del cliente (no sintetizados: suenan «a IA»). Un efecto propio por evento visual, sin repetir el mismo seguido: golpe grave en impactos, whoosh en cambios, tic/UI en cada elemento que se rellena, glitch en lo que falla, subida (riser) antes del golpe. Genera un diccionario de eventos `{nombre: palabra_de_la_voz}` (con alternativas: Whisper escribe «180» o «ciento ochenta») y deriva de él tanto el audio como las escenas (`tiempos.json`).

## 5 · Imagen: reglas que dieron el nivel «de agencia»
- **Un cambio visual cada ~2 s**, metáforas que se entienden sin audio (rejilla de 180 mensajes, ficha vacía con sello, cilindro de cristal de contactos, flecha que se da la vuelta, móvil de noche con mensajes).
- **Color = significado**: lo nuevo en el color de marca cálido; lo viejo en acero/azul frío; rojo solo para pérdida.
- **Nunca escenas vacías o apagadas** (el cliente lo ve en el segundo exacto): si hay hueco, movimiento con contenido (mensajes que llegan, radar, partículas).
- Sin grano ni líneas finas en 9:16 (la compresión de IG/TikTok los destroza). Texto metálico (degradado vertical con franja oscura al 50 %) para palabras gigantes.
- 3D real con lente (ver `3d-cinematic.md`): profundidad de campo, reflejos en suelo, robots/objetos de metal.
- Impactos con sacudida de cámara amortiguada y destello; transiciones de 0,3–0,6 s con desenfoque + escala.
- **Revisa fotogramas antes de renderizar**: stills a `--scale=0.5` en los tiempos de cada evento + hoja de contacto, y mira cada uno. Los errores típicos (robots enormes, subtítulo tapando una etiqueta, escena que se solapa 0,3 s) solo se ven así.

## 6 · Render y entrega para que las redes no la degraden
`--codec=h264 --crf=12 --x264-preset=slow --pixel-format=yuv420p --color-space=bt709 --image-format=png --audio-bitrate=320k`, 1080×1920 a 30 fps. Verifica con ffmpeg (duración, streams, pico < 0,95, 0 muestras saturadas). Entrega: vídeo + pistas separadas (voz, música, efectos, mezcla) + guion + copy corto + lo que no pudiste comprobar (el sonido).
- Copy: 3–5 líneas, gancho + intriga + CTA; máx. 2 hashtags; marca grande = frases cortas y afirmativas.

## 7 · Trampas
- Tras cambiar el guion hay que repetir TODO el flujo de voz (transcribir → agrupar → acelerar → audio) o los tiempos son de la voz vieja.
- Si la voz final cambia una palabra clave, falla el diccionario de eventos: el script debe abortar con «no encuentro X», no inventar un tiempo.
- Scripts Python con rutas de Windows: barras `/` o escribe el `.py` con una herramienta de archivos (los heredocs deshacen `\U`).
- `npm i --legacy-peer-deps` si usas `@react-three/postprocessing` (pide three < 0,181).
