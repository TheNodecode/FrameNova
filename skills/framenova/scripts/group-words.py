#!/usr/bin/env python3
"""Convierte la transcripción de Whisper (transcripcion.json de scripts/transcribe.mjs) en palabras con tiempos.
Uso: python scripts/group-words.py work/voz [--out work/voz/words.json]
Whisper trocea las palabras en tokens («cl»+«ínica»): aquí se unen. Quita la puntuación suelta.
Salida: [[palabra, inicio_s, fin_s], …] y un resumen (nº de palabras, duración, palabras/s)."""
import json, os, sys
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
a = sys.argv[1:]
if not a: sys.exit(__doc__)
carpeta = a[0]
out = a[a.index("--out") + 1] if "--out" in a else os.path.join(carpeta, "words.json")
fichero = next((os.path.join(carpeta, n) for n in ("transcripcion.json", "transcription.json") if os.path.exists(os.path.join(carpeta, n))), None)
if not fichero: sys.exit("No encuentro transcripcion.json en " + carpeta)
d = json.load(open(fichero, encoding="utf-8"))
words = []
for s in d["transcription"]:
    tx = s["text"]; t0 = s["offsets"]["from"] / 1000; t1 = s["offsets"]["to"] / 1000
    if not tx.strip(): continue
    if tx.startswith(" ") or not words: words.append([tx.strip(), t0, t1])
    else: words[-1][0] += tx; words[-1][2] = t1
words = [w for w in words if w[0] not in ["?", ".", ",", '"', "¿", "¡"]]
json.dump(words, open(out, "w", encoding="utf-8"), ensure_ascii=False)
print(len(words), "palabras ·", round(words[-1][2], 1), "s ·", round(len(words) / words[-1][2], 2), "palabras/s →", out)
print(" ".join(w[0] for w in words))
