"""Effets sonores du moteur studio (complètent public/sfx/ sans toucher aux fichiers existants).

Usage : python3 scripts/gen_sfx_studio.py  ->  public/sfx/{blip,swoosh,shimmer,shutter,sub}.wav
"""
import numpy as np

from gen_sfx import SR, t, filt, norm, fade, stereo, save

rng = np.random.default_rng(42)


def blip():
    """Apparition d'un mot : note courte et ronde (plus douce qu'un pop)."""
    dur = 0.16
    tt = t(dur)
    f = 620 + 380 * np.exp(-tt * 40)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30)
    x += 0.35 * np.sin(2 * np.pi * np.cumsum(f * 2) / SR) * np.exp(-tt * 55)
    return stereo(norm(fade(x, 0.002, 0.03), 0.8))


def swoosh():
    """Montée d'air (transitions verticales / poussées) : bruit filtré qui s'ouvre, légère tonalité."""
    dur = 0.5
    tt = t(dur)
    n = rng.standard_normal(len(tt))
    out = np.zeros_like(n)
    block = 512
    for i in range(0, len(n), block):
        p = i / len(n)
        fc = 500 + 6000 * p ** 1.6
        seg = n[max(0, i - 2048): i + block]
        y = filt(seg, "bandpass", [fc * 0.55, min(fc * 1.5, 20000)])
        out[i: i + block] = y[-len(n[i: i + block]):]
    env = np.sin(np.pi * np.clip(tt / dur, 0, 1) ** 0.7) ** 2
    x = norm(out * env)
    return stereo(x * 0.8, np.roll(x, 60) * 0.8)


def shimmer():
    """Ouverture en iris : scintillement cristallin qui monte."""
    dur = 0.7
    tt = t(dur)
    x = np.zeros_like(tt)
    for k, f0 in enumerate([1760, 2217, 2637, 3520]):
        st = k * 0.05
        tb = np.clip(tt - st, 0, None)
        x += np.sin(2 * np.pi * f0 * tb) * np.exp(-tb * 7) * (tt >= st) * (0.6 - k * 0.08)
    air = filt(rng.standard_normal(len(tt)), "highpass", 6000) * np.exp(-tt * 6) * 0.25
    return stereo(norm(fade(x + air, 0.003, 0.08), 0.75))


def shutter():
    """Volet : déclic mécanique + souffle court."""
    dur = 0.35
    tt = t(dur)
    click = filt(rng.standard_normal(len(tt)), "bandpass", [1800, 7000]) * np.exp(-tt * 140)
    click2 = filt(rng.standard_normal(len(tt)), "bandpass", [1200, 5000]) * np.exp(-np.clip(tt - 0.07, 0, None) * 160) * (tt > 0.07) * 0.7
    air = filt(rng.standard_normal(len(tt)), "bandpass", [600, 4000]) * np.sin(np.pi * np.clip(tt / dur, 0, 1)) ** 2 * 0.5
    return stereo(norm(fade(click + click2 + air, 0.0005, 0.04), 0.85))


def sub():
    """Basse profonde (accroche, poussées) : donne du poids sans claquer."""
    dur = 0.9
    tt = t(dur)
    f = 32 + 50 * np.exp(-tt * 9)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3.5)
    x = np.tanh(x * 1.6)
    return stereo(norm(fade(x, 0.004, 0.12), 0.85))


if __name__ == "__main__":
    for name, fn in [("blip", blip), ("swoosh", swoosh), ("shimmer", shimmer), ("shutter", shutter), ("sub", sub)]:
        save(name, fn())
