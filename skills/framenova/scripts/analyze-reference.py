#!/usr/bin/env python3
"""Analiza un vídeo de referencia: fotogramas cada N s, hojas de contacto con su tiempo y ritmo de cortes.
Uso: python scripts/analyze-reference.py "video.mp4" [--out work/ref1] [--every 0.5] [--cols 14] [--ffmpeg ruta]
Deja en --out: frames/f_0001.png…, sheet0.png, sheet1.png… (hojas con el segundo escrito), resumen.json
y por pantalla: duración, nº de cambios fuertes, «un cambio cada X s» y % de tiempo con movimiento.
Luego MIRA cada hoja y anota por tiempo qué se ve/oye. Transcribe aparte con scripts/transcribe.mjs.
Necesita numpy y Pillow (python -m pip install numpy pillow)."""
import glob, json, os, subprocess, sys
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
import numpy as np
from PIL import Image, ImageDraw

a = sys.argv[1:]
if not a: sys.exit(__doc__)
def arg(n, d=None): return a[a.index(n) + 1] if n in a else d
video = a[0]
out = arg("--out", "work/ref")
every = float(arg("--every", 0.5)); cols = int(arg("--cols", 14))
FF = arg("--ffmpeg") or (glob.glob("node_modules/@remotion/compositor-*/ffmpeg*") or ["ffmpeg"])[0]
os.makedirs(os.path.join(out, "frames"), exist_ok=True)
os.makedirs(os.path.join(out, "_cortes"), exist_ok=True)

# 1) fotogramas para mirar (miniatura 216 px de ancho)
subprocess.run([FF, "-y", "-loglevel", "error", "-i", video, "-r", str(1 / every), "-vf", "scale=w=216:h=-1", os.path.join(out, "frames", "f_%04d.png")], check=True)
fs = sorted(glob.glob(os.path.join(out, "frames", "f_*.png")))
w, h = Image.open(fs[0]).size
per = cols * 3
for part in range(0, len(fs), per):
    sub = fs[part:part + per]
    rows = (len(sub) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * w, rows * h), (50, 50, 50))
    for k, f in enumerate(sub):
        im = Image.open(f).convert("RGB")
        ImageDraw.Draw(im).text((4, 4), "%.1f" % ((part + k) * every), fill=(255, 255, 0))
        sheet.paste(im, ((k % cols) * w, (k // cols) * h))
    sheet.save(os.path.join(out, "sheet%d.png" % (part // per)))

# 2) cortes y movimiento a 10 fps con miniatura 54×96
subprocess.run([FF, "-y", "-loglevel", "error", "-i", video, "-r", "10", "-vf", "scale=w=54:h=96", os.path.join(out, "_cortes", "c_%04d.png")], check=True)
cs = sorted(glob.glob(os.path.join(out, "_cortes", "c_*.png")))
X = np.array([np.asarray(Image.open(f).convert("L"), dtype=float) for f in cs])
d = np.abs(np.diff(X, axis=0)).mean(axis=(1, 2))
umbral = max(6.0, float(np.percentile(d, 92)))
cuts = []
for i, v in enumerate(d):
    t = (i + 1) / 10
    if v > umbral and (not cuts or t - cuts[-1] > 0.4): cuts.append(round(t, 1))
dur = len(cs) / 10
res = dict(duracion_s=round(dur, 1), cambios_fuertes=len(cuts), un_cambio_cada_s=round(dur / max(1, len(cuts)), 1),
           movimiento_medio=round(float(np.mean(d)), 2), pct_tiempo_con_movimiento=round(100 * float((d > 1).mean())), cortes_en=cuts)
json.dump(res, open(os.path.join(out, "resumen.json"), "w"), indent=1)
print(json.dumps(res, ensure_ascii=False))
print("Hojas:", sorted(glob.glob(os.path.join(out, "sheet*.png"))))
