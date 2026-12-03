"""Audit de mouvement : repère ce qui ressemble à un « diaporama » pour la détection automatique de TikTok Shop.

Usage : python3 scripts/motion_audit.py out/<video>.mp4 [autres.mp4 ...]

Pour chaque vidéo (analysée en 270x480, 30 i/s, en ignorant les 250 px du bas = légende TikTok) :
- motion  : % de pixels qui changent nettement d'une image à l'autre (moyenne)
- low     : % du temps où presque rien ne bouge (< SEUIL_BAS % de pixels changent)
- maxstill: plus long passage quasi figé (en secondes)
- flow    : part de l'écran où le mouvement n'est PAS un simple zoom / glissement d'image fixe (estimé : variation locale
            de la différence entre blocs — un Ken Burns uniforme donne une valeur faible)
Verdict : OK / LIMITE / RISQUE. Règle maison : maxstill ≤ 0,25 s et low ≤ 5 %.
"""
import subprocess
import sys

import numpy as np

W, H = 270, 480
CROP_BOTTOM = int(250 / 1920 * H)
PIX_DELTA = 10          # différence de niveau (0–255) pour qu'un pixel « bouge »
LOW = 2.0               # % de pixels en mouvement en dessous duquel l'image est « quasi figée »


def frames(path):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={W}:{H},format=gray", "-r", "30", "-f", "rawvideo", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    size = W * H
    while True:
        buf = p.stdout.read(size)
        if len(buf) < size:
            break
        yield np.frombuffer(buf, np.uint8).reshape(H, W)[: H - CROP_BOTTOM].astype(np.int16)


def audit(path):
    prev = None
    moving, blocky = [], []
    for fr in frames(path):
        if prev is not None:
            d = np.abs(fr - prev)
            moving.append((d > PIX_DELTA).mean() * 100)
            # hétérogénéité du mouvement par blocs de 30 px : un simple zoom d'image fixe bouge partout pareil
            hh, ww = d.shape[0] // 30, d.shape[1] // 30
            b = d[: hh * 30, : ww * 30].reshape(hh, 30, ww, 30).mean(axis=(1, 3))
            blocky.append(float(b.std()))
        prev = fr
    m = np.array(moving)
    if not len(m):
        return None
    low = m < LOW
    run = best = 0
    for v in low:
        run = run + 1 if v else 0
        best = max(best, run)
    res = {
        "motion": m.mean(), "low": low.mean() * 100, "maxstill": best / 30, "flow": float(np.mean(blocky)),
        "p10": float(np.percentile(m, 10)),
    }
    res["verdict"] = "OK" if res["maxstill"] <= 0.25 and res["low"] <= 5 else ("LIMITE" if res["maxstill"] <= 0.6 and res["low"] <= 15 else "RISQUE")
    return res


if __name__ == "__main__":
    print(f"{'vidéo':42s} {'motion%':>8s} {'p10%':>6s} {'low%':>6s} {'figé max':>9s} {'flow':>6s}  verdict")
    for p in sys.argv[1:]:
        r = audit(p)
        if r:
            print(f"{p.split('/')[-1][:42]:42s} {r['motion']:8.1f} {r['p10']:6.1f} {r['low']:6.1f} {r['maxstill']:8.2f}s {r['flow']:6.1f}  {r['verdict']}")
