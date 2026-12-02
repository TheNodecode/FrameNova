# NØVA · vídeo ARM (viral) — análisis de las referencias y plan de escenas

Referencias: `Downloads/video arm/` (V1: 51,6 s, 576×1024 · V2: 81,7 s, 720×1280). Fotogramas cada 0,5 s + detección de cortes + transcripción con tiempos (Whisper).
NOTA: el texto pegado como «video 1» y «video 2» era el mismo (el de 1:21 = V2). El guion de V1 lo transcribí yo del audio.

## Qué hacen igual los dos (la fórmula)
1. **Gancho en 3 s con una pregunta que provoca:** «¿Los CRM desaparecerán?». En pantalla, la palabra CRM en gris apagado; a los 3,5 s se enciende ARM con luz. Cambio de color = cambio de era.
2. **Problema concreto, no abstracto:** «tu vendedor tiene 200 personas por llamar… el que quería comprar era el 120». Un número, un sitio en la cola, una pérdida. Es lo que engancha: el espectador se ve a sí mismo.
3. **La pérdida se ve:** el cliente 120 se escapa hacia la «competencia» (V2: hilera de esferas que llega a una casa; V1: tarjeta #120 que se pone roja, «VENTA PERDIDA»).
4. **Solución en 3 verbos:** contesta a todos → pregunta (qué busca / cuándo / cuánto) → pasa al listo al vendedor.
5. **Objeción que se resuelve sola:** «¿Los curiosos se borran? No: quedan guardados». Quita el miedo a perder contactos.
6. **Frase eslogan para llevarse:** «Antes el equipo trabajaba para el sistema, ahora el sistema trabaja para el equipo» (V1 la pone en pantalla ANTES / AHORA).
7. **Cierre con acción simple y sin riesgo:** comentar una palabra (V1: «CRM», V2: «ASESORÍA»), «sin coste y sin compromiso».

## Ritmo (medido)
| | V1 | V2 |
|---|---|---|
| Duración | 51 s | 82 s |
| Locución | 185 palabras/min (rápida) | 163 palabras/min |
| Cambio fuerte de plano | cada 2,4 s | cada 4,1 s |
| Movimiento en pantalla | 66 % del tiempo | 51 % |
| Música bajo la voz | solo al final («[MÚSICA]») | no se aprecia |
| Subtítulos | centro/medios, mucho texto en UI | arriba, blancos, palabra clave en caja cian |

## Estilo visual
- **V1: interfaz animada** (tarjetas #001…#200 de chats, fichas que se rellenan solas, ANTES/AHORA con casillas, botón «VENTA CERRADA ✓»). Fondo azul marino, neón cian, brillo exagerado (aspecto «plantilla de IA»). Lo mejor: el contador de chats subiendo 1 → 57 → 200, y el #120 en dorado entre cientos de tarjetas apagadas.
- **V2: mundo 3D con muñecos** (letras CRM cromadas → ARM turquesa, vendedor, robot, hilera de esferas = leads, arco de «calificación», cilindro «base de contactos», embudo «día 30»). Todo es metáfora visual: se entiende sin audio. Lo mejor: el hilo de esferas (200 personas) y el arco que filtra esferas azules/grises.
- Debilidades a superar: neón y degradados «de IA», textos diminutos en las tarjetas, personajes genéricos, sin sensación de cámara/lente ni de materiales reales, música casi ausente.

## Cómo lo hacemos nosotros (mejor)
- **Misma historia, otro mundo visual:** negro cálido + dorado de NØVA. CRM = acero frío, grisáceo, rígido (tablas, fichas vacías). ARM = luz dorada cálida, cristal y metal dorado. El color cuenta la historia.
- **Los 200 leads son esferas/tarjetas de cristal en 3D real** (three.js): lente con profundidad de campo, reflejos en suelo, grano. El #120 brilla en dorado entre las demás.
- **Pantallas reales de Nova** (ficha que se rellena sola, bandeja, Radar) en lugar de interfaces inventadas.
- **Subtítulos cinematográficos:** grandes, serif/sans de marca, palabra clave en dorado con luz, y **posiciones que cambian** (arriba-izquierda, derecha, centro, bajo la cámara) según la escena; entran palabra a palabra con desenfoque, nunca una barra fija.
- **Sonido:** canción con pulso + efectos (impacto en el «¿Van a desaparecer los CRM?», whoosh en cada cambio, «tic» de cada ficha que se rellena, acorde al «Ahora el sistema trabaja para tu equipo»). Música bajo la voz con ducking.

## Escenas (para ~60 s; los tiempos se ajustan a la voz real)
| t | Voz | Imagen |
|---|---|---|
| 0–3 | ¿Van a desaparecer los CRM? | Plano cinematográfico: letras «CRM» de acero gris frío sobre mesa negra reflectante; la luz parpadea y se apaga. Impacto. |
| 3–8 | Con el ARM… el CRM se queda corto | Las letras CRM se agrietan y «ARM» se enciende dorado (cámara empuja). Luz cálida sobre el suelo. |
| 8–14 | Un CRM depende de que alguien rellene… ficha vacía = cliente perdido | Ficha de cliente enorme y vacía, flotando; cursor que no escribe; sello rojo «VACÍA». Reloj corriendo. |
| 14–24 | Imagina doscientas personas… la ciento veinte… ya ha comprado en otro sitio | Contador de mensajes 1→200 sube; hilera de 200 esferas/tarjetas; la #120 se ilumina dorada; se aleja del equipo hacia una puerta «competencia». |
| 24–38 | ¿Qué hace el ARM de Nova? Contesta… pregunta… rellena… se lo pasa a tu equipo | Un arco de luz dorada recorre la hilera: responde a todos a la vez; 3 preguntas (qué busca / cuándo / cuánto) como chips; la ficha se rellena sola (pantalla real de Nova); la #120 pasa a la mano de una persona del equipo con la cita. |
| 38–48 | ¿Y los curiosos? Quedan guardados… se enfría, Nova te avisa | Cilindro de cristal «contactos»; las esferas grises entran; una se enfría (azulada) y se enciende un aviso dorado (Radar de ventas real). |
| 48–55 | Antes… ahora… | Pantalla partida ANTES (gris, manos y fichas) / AHORA (dorado, sistema trabajando). Impacto + acorde. |
| 55–62 | Pruébalo tres días. Hoy 0 € | Logo NØVA, botón «Probar 3 días →» con brillo; línea «Hoy 0 € · cancelas cuando quieras». |

## Lo que Nova SÍ hace (verificado en el código) y lo que no hay que prometer
- SÍ: contesta WhatsApp al momento; pregunta lo que el negocio configure (calificación por preguntas); rellena la ficha; propone hora de la agenda real; reparte al responsable; **Radar de ventas** (esperando respuesta, tiempo medio de primera respuesta, atendidos fuera de horario, clientes que se enfrían y cuánto valen: datos reales); seguimiento de clientes que se enfrían (tareas para el equipo).
- NO decir: «vende solo», «cierra ventas», porcentajes o resultados, ni «califica con puntuación 92» como en V1 (no existe esa puntuación).
- Los números 200 y 120 son un ejemplo («imagina…»), no un dato.

## Dudas abiertas
- Pronunciación de «ARM» y «CRM» en ElevenLabs: probar la primera frase antes de generar todo.
- CTA: la voz acaba con «Pruébalo tres días» (botón del anuncio/landing). Si prefieres comentar una palabra (estilo V1/V2) hace falta una automatización de comentarios.
