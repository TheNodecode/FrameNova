#!/usr/bin/env python3
"""Acelera una locución sin cambiar el tono: recorta las pausas largas a una respiración corta y aplica atempo.
Uso: python scripts/voice-speedup.py voz.mp3 --words work/voz/words.json [--out work/voz_rapida.wav]
        [--tempo 1.07] [--max-pause 0.20] [--ffmpeg ruta]
Salida: el WAV estéreo 48 kHz acelerado y <out>.words.json con los tiempos de cada palabra en el tiempo NUEVO
(para subtítulos, eventos de audio y escenas). Una voz de 72 s queda en ~63 s (≈3,4 palabras/s).
Después transcribe el WAV resultante y compara: el desfase mediano debe ser < 0,05 s.
Necesita numpy."""
import glob, json, os, subprocess, sys, wave
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
import numpy as np

a = sys.argv[1:]
if not a: sys.exit(__doc__)
def arg(n, d=None): return a[a.index(n) + 1] if n in a else d
voz = a[0]
words_path = arg("--words")
if not words_path: sys.exit("Falta --words (salida de group-words.py)")
out = arg("--out", "work/voz_rapida.wav")
TEMPO = float(arg("--tempo", 1.07)); PAUSA = float(arg("--max-pause", 0.20)); SR = 48000
FF = arg("--ffmpeg") or (glob.glob("node_modules/@remotion/compositor-*/ffmpeg*") or ["ffmpeg"])[0]
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)

tmp = out + ".tmp.wav"
subprocess.run([FF, "-y", "-loglevel", "error", "-i", voz, "-ac", "1", "-ar", str(SR), tmp], check=True)
w = wave.open(tmp); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768; w.close()
hop = int(0.01 * SR)
e = np.array([np.sqrt(np.mean(x[i:i + 2 * hop] ** 2)) for i in range(0, len(x) - 2 * hop, hop)])
act = e > 0.06 * np.percentile(e, 95)
sil, i = [], 0
while i < len(act):
    if not act[i]:
        j = i
        while j < len(act) and not act[j]: j += 1
        sil.append((i * 0.01, j * 0.01)); i = j
    else: i += 1
cortes = []
for s0, s1 in sil:
    if s0 == 0: cortes.append((0, max(0, s1 - 0.05))); continue      # silencio inicial
    if s1 - s0 > PAUSA:
        m = PAUSA / 2; cortes.append((s0 + m, s1 - m))               # deja PAUSA s de respiración
piezas, t = [], 0.0
for s0, s1 in cortes:
    if s0 > t: piezas.append((t, s0))
    t = s1
piezas.append((t, len(x) / SR))
cf = int(0.012 * SR); res = np.zeros(0); mapa = []
for s0, s1 in piezas:
    seg = x[int(s0 * SR):int(s1 * SR)].copy()
    if len(seg) < 2 * cf: continue
    mapa.append((s0, s1, len(res) / SR - (cf / SR if len(res) else 0)))
    if len(res):
        r = np.linspace(0, 1, cf); res[-cf:] = res[-cf:] * (1 - r) + seg[:cf] * r; res = np.concatenate([res, seg[cf:]])
    else: res = seg
def nuevo(t0):
    for s0, s1, n in mapa:
        if s0 - 0.02 <= t0 <= s1 + 0.02: return n + max(0, t0 - s0)
    for s0, s1, n in mapa:
        if s0 > t0: return n
    return mapa[-1][2] + (mapa[-1][1] - mapa[-1][0])
w = wave.open(tmp, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(res, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
subprocess.run([FF, "-y", "-loglevel", "error", "-i", tmp, "-af", "atempo=%s" % TEMPO, "-ac", "2", "-ar", str(SR), out], check=True)
os.remove(tmp)
pal = json.load(open(words_path, encoding="utf-8"))
nuevas = [[p[0], round(nuevo(p[1]) / TEMPO, 3), round(nuevo(p[2]) / TEMPO, 3)] for p in pal]
json.dump(nuevas, open(out + ".words.json", "w", encoding="utf-8"), ensure_ascii=False)
w = wave.open(out); dur = w.getnframes() / w.getframerate(); w.close()
print("voz %.1f s -> %.1f s · %.2f palabras/s · tiempos nuevos en %s" % (len(x) / SR, dur, len(pal) / dur, out + ".words.json"))
