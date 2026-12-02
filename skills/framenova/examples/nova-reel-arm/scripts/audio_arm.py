# -*- coding: utf-8 -*-
"""Audio del reel ARM: voz (ya acelerada por voz_palabras), música Apex_Mandate con su golpe (8,08 s) en «ARM»,
efectos de la librería del usuario y un único JSON de tiempos (eventos + subtítulos) que usan el audio y la imagen."""
import json, os, subprocess, wave
import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))  # raíz del proyecto NOVA-VIDEO-STUDIO
WORK = os.path.join(ROOT, "trabajo"); os.makedirs(WORK, exist_ok=True)
APP = os.path.join(ROOT, "app")
FF = os.path.join(ROOT, "app", "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe")
LIB = os.environ.get("SFX_LIB", "ruta/a/tu/libreria-de-sonidos")  # TU librería: los nombres de archivo de abajo son de un pack concreto; cámbialos por los tuyos
CANCION = os.environ.get("CANCION", os.path.join(ROOT, "audio", "cancion.mp3"))  # la canción generada por el cliente
OUT = os.path.join(APP, "public", "arm")
os.makedirs(OUT, exist_ok=True)
DUR = None  # se calcula con el final de la voz
DROP = 8.08  # golpe de la canción

def leer(path, ch=2):
    tmp = os.path.join(HERE, "_t.wav")
    subprocess.run([FF, "-y", "-loglevel", "error", "-i", path, "-vn", "-ac", str(ch), "-ar", str(SR), tmp], check=True)
    w = wave.open(tmp); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768; w.close(); os.remove(tmp)
    return x.reshape(-1, ch)
def guardar(path, y):
    w = wave.open(path, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()

VOZ_DUR = json.load(open(os.path.join(WORK, "voz_palabras.json"), encoding='utf-8'))[-1][2]
DUR = round(VOZ_DUR + 0.12, 2)
N = int(DUR * SR)
voz = leer(os.path.join(ROOT, "app", "public", "audio", "voz.wav"))
voz = np.vstack([voz, np.zeros((max(0, N - len(voz)), 2))])[:N]
voz *= 0.125 / (np.sqrt(np.mean(voz[np.abs(voz[:, 0]) > 1e-4] ** 2)) + 1e-9)
voz *= min(1, 0.92 / np.max(np.abs(voz)))

pal = json.load(open(os.path.join(WORK, "voz_palabras.json"), encoding="utf-8"))
norm = lambda s: "".join(c for c in s.lower() if c.isalnum())
def t(*alts, despues=0.0, n=0):
    """Primera aparición (tras `despues` s) de cualquiera de las palabras alternativas."""
    hits = [p for p in pal if norm(p[0]) in [norm(a) for a in alts] and p[1] >= despues]
    if not hits: raise SystemExit("No encuentro en la voz: %s" % (alts,))
    return hits[n][1]

# Guion v3. Las claves son las mismas que usa Reel.tsx; cada una busca su palabra en la nueva voz.
EV = dict(
    desaparecer=t("desaparecer"), arm=t("ARM"), agentes=t("agentes"), corto=t("atrás", "atras"),
    fichas=t("fichas"), casi=t("entre", despues=5), vacia=t("medias"), pierde=t("llega", despues=10),
    imagina=t("lunes"), n200=t("180", "ciento"), orden=t("orden"), n120=t("73", "setenta"),
    respondes=t("respuesta"), sitio=t("negocio", despues=18),
    quehace=t("Así", "Asi"), nova=t("Nova"), contesta=t("Responde"), whatsapp=t("WhatsApp"), pregunta=t("Averigua"),
    rellena=t("Deja"), propone=t("ofrece"), conversacion=t("conversación", "conversacion"),
    preguntando=t("miraban"), pierden=t("desaparece", despues=25), guardados=t("lista"), enfria=t("enfría", "enfria"), avisa=t("avisa"),
    curioso=t("duda"), manana=t("semana"), antes=t("Antes"), ahora=t("Ahora", despues=40),
    recibes=t("recibes"), prueba=t("prueba"), conecta=t("Conecta"), nadie=t("nadie", despues=57), perfil=t("perfil"), fin_voz=pal[-1][2],
)
EV = {k: round(v, 3) for k, v in EV.items()}

# ───────── Música: el golpe cae en «ARM» ─────────
song = leer(CANCION)
off = DROP - EV["arm"]
i0 = int(off * SR)
mus = song[i0:i0 + N].copy()
if len(mus) < N: mus = np.vstack([mus, np.zeros((N - len(mus), 2))])
mus /= np.sqrt(np.mean(mus[int(8 * SR):int(40 * SR)] ** 2)) + 1e-9
hop = int(0.01 * SR)
env = np.array([np.sqrt(np.mean(voz[i:i + 2 * hop, 0] ** 2)) for i in range(0, N, hop)])
act = (env > 0.12 * np.percentile(env[env > 0], 90)).astype(float)
sm = np.zeros_like(act); a, r = 1 - np.exp(-1 / 5), 1 - np.exp(-1 / 30)
for k in range(1, len(act)): sm[k] = sm[k - 1] + (a if act[k] > sm[k - 1] else r) * (act[k] - sm[k - 1])
tt = np.arange(N) / SR
duck = np.interp(tt, np.arange(len(sm)) * 0.01, sm)
g = 10 ** ((-19.5 - 6.5 * duck) / 20)          # reel: música presente, voz siempre delante
g *= np.minimum(1, tt / 0.15)
g *= 0.5 + 0.5 * np.cos(np.pi * np.clip((tt - (DUR - 0.35)) / 0.35, 0, 1))  # cierre seco: el bucle empieza de golpe
mus *= g[:, None]

# ───────── Efectos de la librería ─────────
S = lambda *p: os.path.join(LIB, *p)
V = "SFX Pack for Viral Reels"
cache = {}
def sfx(path, at, db=-12, pan=0.0, recorte=None):
    if path not in cache:
        y = leer(path)
        y = y / (np.max(np.abs(y)) + 1e-9)
        cache[path] = y
    y = cache[path]
    if recorte: y = y[:int(recorte * SR)].copy(); f = int(0.03 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]
    y = y * 10 ** (db / 20)
    if pan: y = y * np.array([1 - max(0, pan), 1 + min(0, pan)])
    i = int(at * SR)
    if i < 0: y = y[-i:]; i = 0
    n = min(len(y), N - i)
    if n > 0: ef[i:i + n] += y[:n]
ef = np.zeros((N, 2))
SW = lambda n: S(V, "Swoosh", f"SFX- Swoosh{n:02d}.mp3")
WH = lambda n: S(V, "Whooshes", n)
UI = lambda n: S(V, "Ui Sound", f"SFX- Ui{n:02d}.mp3")
E = EV
# 0 · gancho
sfx(S(V, "Hits", "Hit 2 Low.mp3"), 0.0, -9)
sfx(S(V, "Glitch", "SFX- Glitch1.mp3"), E["desaparecer"] - 0.05, -14, recorte=0.9)
sfx(S(V, "Unique Risers", "09 Sweep A.wav"), E["arm"] - 1.4, -18, recorte=1.45)
# 1 · ARM se enciende con el golpe de la canción
sfx(S(V, "Logo Animation", "SFX- Animation2.mp3"), E["arm"] - 0.03, -12)
sfx(S(V, "Electric", "SFX- Electric2.mp3"), E["agentes"], -22, recorte=1.2)
sfx(WH("Whoosh 1 Low, Fast.wav"), E["corto"] - 0.25, -16)
# 2 · la ficha vacía
sfx(SW(3), E["fichas"] - 0.35, -16)
sfx(S("audios viral", "Other", "Clock.wav"), E["casi"] - 0.2, -22, recorte=2.0)
sfx(S(V, "Hits", "Hit 1.mp3"), E["vacia"] - 0.02, -10)
sfx(S(V, "More", "disisjorj.Paper Crumble.wav"), E["pierde"], -16)
# 3 · 200 personas y la número 120
sfx(WH("Whoosh 3 Zoom in.wav"), E["imagina"] - 0.2, -16)
sfx(S("audios viral", "Data", "Data 2.wav"), E["n200"] - 0.4, -18, recorte=1.6)
sfx(S(V, "Text Animation", "Graphic Beeps 1.mp3"), E["orden"] - 0.6, -22, recorte=1.4)
sfx(WH("Whoosh 5 High, Fast.wav"), E["n120"] - 0.3, -15)
sfx(S(V, "Misc", "Tick Sound.mp3"), E["n120"] + 0.05, -14)
sfx(S("MIS SONIDOS", "Correcto e Incorrecto", "Incorrecto modern.mp3"), E["sitio"] - 0.15, -14)
# 4 · el ARM de Nova
sfx(S(V, "Unique Risers", "10 Sweep B.wav"), E["quehace"] - 0.9, -18, recorte=0.95)
sfx(S(V, "Logo Animation", "SFX- Animation3.mp3"), E["nova"] - 0.05, -12)
sfx(SW(7), E["contesta"] - 0.2, -14)
sfx(S("audios viral", "Data", "Data 4.wav"), E["contesta"] + 0.1, -18, recorte=1.4)
sfx(UI(2), E["whatsapp"], -14)
sfx(UI(4), E["pregunta"] + 0.25, -15); sfx(UI(5), E["pregunta"] + 0.95, -15)
sfx(S(V, "Text Animation", "Keyboard typing 2.mp3"), E["rellena"] - 0.1, -17, recorte=1.3)
sfx(S("MIS SONIDOS", "Correcto e Incorrecto", "Correct.mp3"), E["rellena"] + 1.15, -14)
sfx(UI(7), E["propone"] + 0.6, -13)
sfx(SW(11), E["conversacion"] - 0.25, -15)
# 5 · los curiosos
sfx(WH("Whoosh 2 Low, Fast.wav"), E["preguntando"] - 0.5, -15)
sfx(S(V, "Liquid", "SFX- Liquid2.mp3"), E["guardados"] - 0.1, -17, recorte=1.2)
sfx(S("MIS SONIDOS", "Ding.mp3"), E["avisa"] - 0.05, -14)
sfx(S(V, "Logo Animation", "SFX- Animation4.mp3"), E["manana"] - 0.15, -16)
# 6 · antes / ahora
sfx(S(V, "Misc", "Paper Transition.wav"), E["antes"] - 0.2, -16)
sfx(S(V, "Hits", "Hit 2 Low.mp3"), E["ahora"] - 0.02, -11)
sfx(S(V, "Unique Risers", "Riser 1 with Bass Hit.mp3"), E["ahora"] - 0.02, -24, recorte=1.5)
# 7 · cierre
sfx(SW(15), E["recibes"] - 0.3, -16)
sfx(S("audios viral", "Other", "Radar.mp3"), E["conecta"], -20, recorte=2.5)
sfx(S(V, "Logo Animation", "SFX- Animation5.mp3"), E["perfil"] - 0.4, -13)

# ───────── Subtítulos: golpes de 1 a 4 palabras ─────────
cues, cur = [], []
for k, p in enumerate(pal):
    cur.append(p)
    fin = p[0][-1] in ".?," or len(cur) >= 4 or (k + 1 < len(pal) and pal[k + 1][1] - p[2] > 0.18)
    if p[0][-1] in ".?" or fin:
        cues.append(dict(a=round(cur[0][1] - 0.04, 3), b=round(cur[-1][2] + 0.1, 3), w=[[x[0], x[1], x[2]] for x in cur])); cur = []
if cur: cues.append(dict(a=cur[0][1], b=cur[-1][2] + 0.1, w=cur))
for i in range(len(cues) - 1): cues[i]["b"] = min(cues[i]["b"], cues[i + 1]["a"] - 0.01)

mix = voz + mus + ef
pk = np.max(np.abs(mix))
if pk > 0.95: mix *= 0.95 / pk
for nombre, y in [("voz", voz), ("musica", mus), ("efectos", ef), ("mezcla", mix)]: guardar(os.path.join(OUT, nombre + ".wav"), y)
json.dump(dict(dur=DUR, ev=EV, cues=cues, songOff=round(off, 3)), open(os.path.join(APP, "src", "arm", "tiempos.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
db = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)
print("ARM en %.2f s · canción desde %.2f s · %d subtítulos · pico %.2f" % (EV["arm"], off, len(cues), np.max(np.abs(mix))))
print("voz %.1f dB · música bajo voz %.1f dB · en pausas %.1f dB · efectos %.1f dB" % (db(voz[voz[:, 0] != 0]), db(mus[duck > 0.8]), db(mus[(duck < 0.1) & (tt > 1) & (tt < DUR - 3)]), db(ef[np.abs(ef[:, 0]) > 1e-3])))
