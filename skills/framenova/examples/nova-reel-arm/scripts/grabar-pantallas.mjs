// Graba la app REAL de Nova (build local en http://localhost:5200, API simulada, DATOS FICTICIOS) para el vídeo de la landing.
// Uso: node grabar-pantallas.mjs <salida> movil|escritorio
// Captura por CDP a la densidad real (DSF), 30 fps, y guarda marcas de tiempo de cada momento.
import { createRequire } from 'module'
import fs from 'fs'
const require = createRequire(process.cwd() + '/')  // ejecútalo en una carpeta con playwright-core instalado
const { chromium } = require('playwright-core')
const SALIDA = process.argv[2]
const MODO = process.argv[3] || 'escritorio'
const BASE = 'http://localhost:5200'
const CHROME = process.env.CHROME  // ruta a chrome.exe (el chromium de playwright sirve)
fs.mkdirSync(SALIDA, { recursive: true })

const hoy = new Date(); hoy.setHours(22, 0, 0, 0)
const T0 = hoy.getTime()
const hace = (min) => new Date(T0 - min * 60000).toISOString()
const dia = (d, h, m = 0) => { const x = new Date(T0); x.setDate(x.getDate() + d); x.setHours(h, m, 0, 0); return x.toISOString() }
const fechaISO = (d) => { const x = new Date(T0); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}` }

const user = { id: 'espacio-demo-demo@nova.test', email: 'demo@nova.test', role: 'cliente', name: 'Clínica Dental Sonrisa', clienteId: 'demo', espacioTipo: 'crm', rolEspacio: 'admin', nombrePersona: 'Laura Martín', plan: 'esencial', color: '#C9972E' }
const etapas = [
  { value: 'consulta', label: 'Consulta pedida', color: '#5B8DEF' },
  { value: 'visita', label: 'Primera visita', color: '#a855f7' },
  { value: 'presupuesto', label: 'Presupuesto entregado', color: '#0ea5e9' },
  { value: 'aceptado', label: 'Tratamiento aceptado', color: '#f59e0b' },
  { value: 'tratamiento', label: 'En tratamiento', color: '#16a34a' },
  { value: 'revision', label: 'Revisión', color: '#14b8a6' },
]
const PID = 'demo1'
const miembros = [
  { nombre: 'Laura Martín', email: 'demo@nova.test', rol: 'admin', activo: true },
  { nombre: 'Dr. Pablo Ruiz', email: 'pablo@sonrisa.test', rol: 'asesor', activo: true },
  { nombre: 'Dra. Ana Gil', email: 'ana@sonrisa.test', rol: 'asesor', activo: true },
]
// ── Conversaciones (todo inventado) ──
const M = (id, rol, texto, min, extra = {}) => ({ id, rol, texto, created_at: hace(min), ...extra })
const HILOS = {
  '34600111099': [ // Marta: escribe a las 22:00 y Nova contesta al momento
    M(1, 'cliente', 'Hola, ¿tenéis hueco mañana por la tarde?', 0),
  ],
  '34600111002': [ // Javier: algo que la IA no tiene claro → pasa al equipo
    M(11, 'cliente', 'Buenas, ¿el seguro de mi empresa cubre la ortodoncia?', 9),
  ],
}
const RESP_MARTA = M(2, 'asistente', '¡Hola, Marta! Mañana tengo libre a las 17:30 o a las 18:30. ¿Cuál te viene mejor?', -0.1, { enviado_por: 'ia' })
const RESP_JAVIER = M(12, 'asistente', 'Eso lo revisa mejor alguien del equipo. Le paso tu conversación a Laura, de recepción, y te escribe en un momento.', 8, { enviado_por: 'ia' })
const S = { marta: 0, javier: 0, pausaJavier: false }
const otros = [
  { contacto: '34600111001', nombre: 'María Ortega', crm_id: 'c1', bot_pausado: false, ultimo: { texto: 'Perfecto, el jueves a las 17:00 me viene genial', created_at: hace(60 * 3), rol: 'cliente' } },
  { contacto: '34600111004', nombre: 'Andrés Molina', crm_id: 'c4', bot_pausado: false, ultimo: { texto: '¿Tenéis hueco para una limpieza esta semana?', created_at: hace(60 * 5), rol: 'cliente' } },
  { contacto: '34600111003', nombre: 'Lucía Fernández', crm_id: 'c3', bot_pausado: true, pausado_por: 'Dr. Pablo Ruiz', ultimo: { texto: 'Te paso el presupuesto de la ortodoncia por aquí', created_at: hace(60 * 6), rol: 'humano' } },
  { contacto: '34600111005', nombre: 'Carmen Vidal', crm_id: 'c5', bot_pausado: false, ultimo: { texto: 'Gracias, ya lo tengo todo claro', created_at: hace(60 * 9), rol: 'cliente' } },
  { contacto: '34600111007', nombre: 'Elena Cano', crm_id: 'c7', bot_pausado: false, ultimo: { texto: '¿Cuánto tarda una ortodoncia invisible?', created_at: hace(60 * 20), rol: 'cliente' } },
]
const ultimo = (msgs) => { const u = msgs[msgs.length - 1]; return { texto: u.texto, created_at: u.created_at, rol: u.rol, enviado_por: u.enviado_por } }
const hiloMarta = () => [...HILOS['34600111099'], ...(S.marta >= 1 ? [RESP_MARTA] : [])]
const hiloJavier = () => [...HILOS['34600111002'], ...(S.javier >= 1 ? [RESP_JAVIER] : [])]
const chats = () => [
  { contacto: '34600111099', nombre: 'Marta Ruiz', crm_id: 'n1', bot_pausado: false, ultimo: ultimo(hiloMarta()) },
  { contacto: '34600111002', nombre: 'Javier Sanz', crm_id: 'c2', bot_pausado: S.pausaJavier, ultimo: ultimo(hiloJavier()) },
  ...otros,
].map(c => ({ phone_number_id: PID, ultimo_mensaje_at: c.ultimo.created_at, ...c }))

const contactos = [
  { id: 'n1', nombre: 'Marta Ruiz', telefono: '+34 600 11 10 99', etapa: 'consulta', valor: 0, origen: 'Instagram Ads', responsable: 'Laura Martín', proxima_accion: fechaISO(1), etiquetas: ['Revisión'], updated_at: hace(0) },
  { id: 'c1', nombre: 'María Ortega', telefono: '+34 600 11 10 01', etapa: 'visita', valor: 1800, origen: 'Instagram Ads', responsable: 'Laura Martín', cita_at: dia(3, 17), etiquetas: ['Implantes'], updated_at: hace(180) },
  { id: 'c2', nombre: 'Javier Sanz', telefono: '+34 600 11 10 02', etapa: 'presupuesto', valor: 2400, origen: 'Google', responsable: 'Dr. Pablo Ruiz', etiquetas: ['Ortodoncia'], updated_at: hace(9) },
  { id: 'c3', nombre: 'Lucía Fernández', telefono: '+34 600 11 10 03', etapa: 'presupuesto', valor: 3200, origen: 'Facebook Ads', responsable: 'Dr. Pablo Ruiz', etiquetas: ['Ortodoncia'], updated_at: hace(360) },
  { id: 'c4', nombre: 'Andrés Molina', telefono: '+34 600 11 10 04', etapa: 'consulta', valor: 60, origen: 'Recomendación', responsable: 'Laura Martín', etiquetas: ['Limpieza'], updated_at: hace(300) },
  { id: 'c5', nombre: 'Carmen Vidal', telefono: '+34 600 11 10 05', etapa: 'aceptado', valor: 2400, origen: 'Google', responsable: 'Dra. Ana Gil', etiquetas: ['Estética'], updated_at: hace(540) },
  { id: 'c6', nombre: 'Pablo Moreno', telefono: '+34 600 11 10 06', etapa: 'tratamiento', valor: 1500, origen: 'Web', responsable: 'Dr. Pablo Ruiz', cita_at: dia(1, 16), etiquetas: ['Endodoncia'], updated_at: hace(900) },
  { id: 'c7', nombre: 'Elena Cano', telefono: '+34 600 11 10 07', etapa: 'consulta', valor: 3500, origen: 'Instagram Ads', responsable: 'Laura Martín', etiquetas: ['Ortodoncia'], updated_at: hace(1200) },
  { id: 'c8', nombre: 'Sergio Navas', telefono: '+34 600 11 10 08', etapa: 'presupuesto', valor: 2100, origen: 'Google', responsable: 'Dra. Ana Gil', etiquetas: ['Implantes'], updated_at: hace(2000) },
  { id: 'c9', nombre: 'Irene Gil', telefono: '+34 600 11 10 09', etapa: 'revision', valor: 80, origen: 'Recomendación', responsable: 'Laura Martín', cita_at: dia(2, 11), etiquetas: ['Revisión'], updated_at: hace(3000) },
  { id: 'c10', nombre: 'Raúl Peña', telefono: '+34 600 11 10 10', etapa: 'visita', valor: 120, origen: 'Facebook Ads', responsable: 'Dra. Ana Gil', cita_at: dia(1, 10, 30), etiquetas: [], updated_at: hace(700) },
  { id: 'c11', nombre: 'Marta Soler', telefono: '+34 600 11 10 11', etapa: 'aceptado', valor: 1900, origen: 'Instagram Ads', responsable: 'Dr. Pablo Ruiz', cita_at: dia(1, 12), etiquetas: ['Implantes'], updated_at: hace(800) },
  { id: 'c12', nombre: 'Diego Ferrer', telefono: '+34 600 11 10 12', etapa: 'visita', valor: 120, origen: 'Web', responsable: 'Laura Martín', cita_at: dia(2, 17, 30), etiquetas: ['Revisión'], updated_at: hace(500) },
  { id: 'c13', nombre: 'Nuria Prieto', telefono: '+34 600 11 10 13', etapa: 'revision', valor: 90, origen: 'Google', responsable: 'Dra. Ana Gil', cita_at: dia(1, 9), etiquetas: ['Limpieza'], updated_at: hace(800) },
  { id: 'c14', nombre: 'Óscar Rey', telefono: '+34 600 11 10 14', etapa: 'tratamiento', valor: 900, origen: 'Recomendación', responsable: 'Dr. Pablo Ruiz', cita_at: dia(3, 10), etiquetas: ['Endodoncia'], updated_at: hace(800) },
]
const PLAN = { plan: 'esencial', nombrePlan: 'Esencial', plan_estado: 'trialing', plan_renueva: dia(3, 22), soyAdmin: true, cancelable: true, facturacion: true, migrado: true, usadas: 0, limite: 500, numeros: 1, numeros_extra: 0 }

const b = await chromium.launch({ executablePath: CHROME, args: MODO === 'movil' ? ['--force-device-scale-factor=3', '--window-size=422,1081', '--hide-scrollbars'] : ['--force-device-scale-factor=2', '--window-size=1440,995', '--hide-scrollbars'] })
const ctx = await b.newContext({ viewport: null, colorScheme: 'dark', locale: 'es-ES', timezoneId: 'Europe/Madrid' })
await ctx.addInitScript((u) => {
  sessionStorage.setItem('nova_session', JSON.stringify(u))
  for (const k of ['', ':demo']) localStorage.setItem('df_tour_visto:' + u.email + k, '1')
  localStorage.setItem('nova_cookies', JSON.stringify({ v: 1, estadisticas: false, marketing: false, t: Date.now() }))
}, user)
await ctx.addInitScript(`setInterval(() => { for (const d of document.querySelectorAll('div')) { if (d.children.length < 6 && (d.textContent || '').startsWith('Activa las notificaciones') && d.textContent.length < 220) { let e = d; while (e.parentElement && e.parentElement.textContent.length < 260 && e.parentElement.getBoundingClientRect().height < 240) e = e.parentElement; e.style.display = 'none' } } }, 150)`)
await ctx.addInitScript(`document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '.ay-fab,.ay-fab-movil{display:none!important}'; document.head.appendChild(s) })`)
const page = await ctx.newPage()
await page.clock.install({ time: new Date(T0) })
await ctx.route('**/api/**', async (route) => {
  const u = new URL(route.request().url()); const q = u.searchParams; const acc = q.get('accion')
  const json = (j) => route.fulfill({ json: j })
  if (acc === 'yo') return json({ email: user.email, clienteId: user.clienteId, user })
  if (u.pathname.endsWith('/whatsapp')) {
    if (acc === 'chats') return json({ chats: chats() })
    if (acc === 'chat') {
      const c = q.get('contacto')
      const msgs = c === '34600111099' ? hiloMarta() : c === '34600111002' ? hiloJavier() : []
      return json({ mensajes: msgs, contacto: { bot_pausado: c === '34600111002' ? S.pausaJavier : false }, ventana: true })
    }
    if (acc === 'config') return json({ conexiones: [{ phone_number_id: PID, display_phone: '+34 600 000 000', verified_name: 'Clínica Dental Sonrisa', estado: 'conectado' }], asistenteActivo: true, motorListo: true })
    return json({})
  }
  if (q.get('modulo') === 'espacios') {
    if (acc === 'perfil') return json({ nombre: 'Clínica Dental Sonrisa', sector: 'Clínica dental', color: '#C9972E', etapas, empresa: { moneda: 'EUR', zona_horaria: 'Europe/Madrid' }, soyAdmin: true, rol: 'admin', plan: 'esencial' })
    if (acc === 'contactos') return json(contactos)
    if (acc === 'miembros') return json({ miembros, soyAdmin: true })
    if (acc === 'lista') return json([{ id: 'demo', nombre: 'Clínica Dental Sonrisa', sector: 'Clínica dental', rol: 'admin', tipo: 'crm', color: '#C9972E', plan: 'esencial' }])
    if (acc === 'avisos') return json({ avisos: [], pendientes: 0 })
    if (acc === 'plan') return json(PLAN)
    if (acc === 'cfg-servicios' || acc === 'eventos' || acc === 'tareas') return json([])
    return json({})
  }
  if (q.get('modulo') === 'admin') return json({ propietario: false })
  if (q.get('modulo') === 'stripe') return json({ facturas: [] })
  return json({})
})
page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 160)))

// ── grabación por CDP ──
let REC = null
const MARCAS = {}
async function iniciar(nombre) {
  const cdp = await ctx.newCDPSession(page)
  const frames = []
  cdp.on('Page.screencastFrame', (ev) => { frames.push({ t: Date.now() / 1000, data: ev.data }); cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId }).catch(() => {}) })
  const [mw, mh] = MODO === 'movil' ? [1470, 2958] : [2880, 1800]
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: mw, maxHeight: mh, everyNthFrame: 1 })
  REC = { cdp, frames, nombre, marcas: {} }
}
const marca = (k) => { REC.marcas[k] = Date.now() / 1000 }
async function terminar() {
  await REC.cdp.send('Page.stopScreencast').catch(() => {})
  const { frames, nombre, marcas } = REC
  const dir = `${SALIDA}/${nombre}`; fs.mkdirSync(dir, { recursive: true })
  const t0 = frames[0].t, t1 = Date.now() / 1000
  let j = 0, n = 0
  for (let t = t0; t < t1; t += 1 / 30) {
    while (j + 1 < frames.length && frames[j + 1].t <= t) j++
    fs.writeFileSync(`${dir}/${String(n++).padStart(5, '0')}.jpg`, Buffer.from(frames[j].data, 'base64'))
  }
  MARCAS[nombre] = Object.fromEntries(Object.entries(marcas).map(([k, v]) => [k, +(v - t0).toFixed(3)]))
  MARCAS[nombre].duracion = +(t1 - t0).toFixed(3)
  console.log(nombre, n, JSON.stringify(MARCAS[nombre]))
}
const clic = async (sel) => { const l = page.locator(sel).first(); await l.click({ timeout: 6000 }).catch(e => console.log('clic', sel, e.message.slice(0, 80))) }
const nav = async (texto) => clic(`text="${texto}" >> visible=true`)
const espera = (ms) => page.waitForTimeout(ms)

// precalentar (los trozos de código quedan cargados: sin pantalla de "Cargando")
for (const r of ['/conversaciones', '/pipeline', '/contactos', '/calendario', '/ajustes?seccion=canales', '/ajustes?seccion=plan', '/conversaciones']) { await page.goto(BASE + r, { waitUntil: 'load' }); await espera(3000) }
await page.waitForSelector('.bj-fila', { timeout: 20000 })

if (MODO === 'movil') {
  // Marta escribe a las 22:00 y Nova contesta al momento
  await iniciar('chat_movil')
  await espera(800)
  await clic('.bj-fila >> nth=0'); await espera(1600); marca('abierto')
  S.marta = 1; await page.clock.fastForward(16000); await espera(300); marca('respuesta')
  await espera(2500)
  await terminar()
} else {
  await page.setViewportSize({ width: 1440, height: 900 }).catch(() => {})
  // 1 · Bandeja compartida
  await iniciar('escritorio')
  await espera(600); marca('bandeja')
  await clic('.bj-fila >> nth=0'); await espera(1800); marca('bandeja_chat')
  S.marta = 1; await page.clock.fastForward(16000); await espera(1500); marca('bandeja_resp')
  // 2 · CRM (pipeline)
  await nav('Pipeline'); await espera(2600); marca('pipeline')
  // 3 · Origen del paciente: contactos + ficha
  await nav('Contactos'); await espera(2000); marca('contactos')
  await clic('text="Marta Ruiz" >> visible=true'); await espera(2600); marca('ficha')
  await page.keyboard.press('Escape').catch(() => {}); await espera(600)
  // 4 · Agenda real con huecos (vista semana)
  await nav('Calendario'); await espera(1500)
  await clic('button:has-text("Semana") >> visible=true'); await espera(900)
  await clic('button:has(svg.lucide-chevron-right) >> visible=true'); await espera(2400); marca('semana')
  // 5 · Conversación que pasa al equipo
  await nav('Conversaciones'); await espera(1500)
  await clic('.bj-fila:has-text("Javier Sanz")'); await espera(1500); marca('javier')
  S.javier = 1; S.pausaJavier = true; await page.clock.fastForward(16000); await espera(2600); marca('javier_pasa')
  await terminar()
  // 6 · Número de WhatsApp (canales) y 7 · Plan (cancelar desde Ajustes): carga directa, grabación aparte
  await page.goto(BASE + '/ajustes?seccion=canales', { waitUntil: 'load' }); await espera(2200)
  await iniciar('canales'); await espera(2400); await terminar()
  await page.goto(BASE + '/ajustes?seccion=plan', { waitUntil: 'load' }); await espera(2200)
  await iniciar('plan'); await espera(2400); await terminar()
}
fs.writeFileSync(`${SALIDA}/marcas_${MODO}.json`, JSON.stringify(MARCAS, null, 1))
console.log('vp', JSON.stringify(await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio])))
await b.close()
