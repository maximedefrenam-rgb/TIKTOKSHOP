#!/usr/bin/env python3
"""Génère tout l'audio de la vidéo à partir de config/script.json.

Sorties dans assets/audio/ :
  voice_conducteur.wav, voice_passager.wav   pistes voix complètes, calées sur la timeline
                                             (une piste par personnage → sert aussi au lip-sync)
  voices/*.mp3                               répliques brutes (cache : régénérées si le texte change)
  sfx/*.wav                                  bruitages synthétisés (door, stink, buzz, pop, whoosh…)
  music.wav                                  boucle musicale synthétisée (filtrée tant que ça pue,
                                             « drop » quand la LED s'allume)
  timing.json                                début/fin réels de chaque réplique

Usage :
  python3 scripts/generate_audio.py                 # tout
  python3 scripts/generate_audio.py --only voices   # voices | sfx | music
  python3 scripts/generate_audio.py --engine placeholder   # hors-ligne : « blabla » synthétique

Voix : edge-tts (gratuit, voix neuronales Microsoft, nécessite Internet). pip install edge-tts
ffmpeg est requis pour décoder les mp3 (sinon : npx remotion ffmpeg est utilisé).
"""
import argparse
import asyncio
import hashlib
import json
import math
import os
import shutil
import ssl
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "config" / "script.json"
OUT = ROOT / "assets" / "audio"
SR = 44100
SPEAKERS = ("conducteur", "passager")


# ───────────────────────────── utilitaires audio ─────────────────────────────

def write_wav(path: Path, x: np.ndarray, sr: int = SR) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    x = np.clip(x, -1.0, 1.0)
    if x.ndim == 1:
        x = x[:, None]
    pcm = (x * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(pcm.shape[1])
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def ffmpeg_bin() -> list[str]:
    if shutil.which("ffmpeg"):
        return ["ffmpeg"]
    return ["npx", "--yes", "remotion", "ffmpeg"]


def decode_to_mono(path: Path) -> np.ndarray:
    cmd = ffmpeg_bin() + ["-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]
    raw = subprocess.run(cmd, check=True, capture_output=True, cwd=ROOT).stdout
    return np.frombuffer(raw, dtype="<f4").copy()


def trim_silence(x: np.ndarray, thresh_db: float = -42, margin: float = 0.03) -> np.ndarray:
    if len(x) == 0:
        return x
    win = int(0.01 * SR)
    env = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode="same") + 1e-12)
    idx = np.where(20 * np.log10(env) > thresh_db)[0]
    if len(idx) == 0:
        return x
    a = max(0, idx[0] - int(margin * SR))
    b = min(len(x), idx[-1] + int(margin * SR))
    return x[a:b]


def fade(x: np.ndarray, fin: float = 0.005, fout: float = 0.02) -> np.ndarray:
    x = x.copy()
    n_in, n_out = int(fin * SR), int(fout * SR)
    if n_in and len(x) > n_in:
        x[:n_in] *= np.linspace(0, 1, n_in)
    if n_out and len(x) > n_out:
        x[-n_out:] *= np.linspace(1, 0, n_out)
    return x


def t_axis(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def lowpass(x: np.ndarray, cutoff) -> np.ndarray:
    """Passe-bas 1 pôle ; cutoff peut être un scalaire ou un tableau (automation)."""
    cutoff = np.broadcast_to(np.asarray(cutoff, dtype=float), x.shape)
    alpha = 1 - np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):  # boucle simple, suffisante pour quelques secondes
        acc += alpha[i] * (x[i] - acc)
        y[i] = acc
    return y


def lowpass_fast(x: np.ndarray, cutoff: float) -> np.ndarray:
    from scipy.signal import butter, lfilter  # scipy est installé avec rembg
    b, a = butter(2, min(cutoff, SR / 2 - 100) / (SR / 2), "low")
    return lfilter(b, a, x)


def bandpass(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    from scipy.signal import butter, lfilter
    b, a = butter(2, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], "band")
    return lfilter(b, a, x)


def norm(x: np.ndarray, peak: float = 0.9) -> np.ndarray:
    m = np.max(np.abs(x)) or 1.0
    return x / m * peak


RNG = np.random.default_rng(7)


# ───────────────────────────────── bruitages ─────────────────────────────────

def sfx_door() -> np.ndarray:
    t = t_axis(0.7)
    click = RNG.standard_normal(len(t)) * np.exp(-t * 60)
    thump = np.sin(2 * np.pi * (90 - 40 * t) * t) * np.exp(-t * 9)
    creak_f = 380 + 120 * np.sin(2 * np.pi * 3 * t)
    creak = np.sign(np.sin(2 * np.pi * np.cumsum(creak_f) / SR)) * np.exp(-((t - 0.25) ** 2) / 0.01) * 0.15
    return fade(norm(lowpass_fast(click, 3000) * 0.6 + thump + bandpass(creak, 300, 2500)))


def sfx_stink() -> np.ndarray:
    """« Pfouuu » gazeux et grave pour le nuage de puanteur."""
    t = t_axis(1.1)
    noise = lowpass_fast(RNG.standard_normal(len(t)), 700)
    env = np.minimum(t / 0.05, 1) * np.exp(-t * 2.8)
    wobble = 1 + 0.5 * np.sin(2 * np.pi * 22 * t)
    tone = np.sin(2 * np.pi * np.cumsum(110 - 50 * t + 12 * np.sin(2 * np.pi * 18 * t)) / SR)
    return fade(norm((noise * 2.5 * wobble + tone * 0.6) * env))


def sfx_buzz() -> np.ndarray:
    """Bourdonnement de mouches (3 mouches légèrement désaccordées)."""
    t = t_axis(3.8)
    out = np.zeros_like(t)
    for f0, ph in ((210, 0.0), (236, 1.3), (190, 2.1)):
        f = f0 + 25 * np.sin(2 * np.pi * (2.3 + ph) * t + ph) + 8 * np.sin(2 * np.pi * 13 * t)
        saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
        amp = 0.5 + 0.5 * np.sin(2 * np.pi * (0.7 + ph / 3) * t + ph)
        out += saw * amp
    out = bandpass(out, 150, 2500)
    env = np.minimum(t / 0.3, 1) * np.minimum((t[-1] - t) / 0.6, 1)
    return norm(out * env, 0.5)


def sfx_pop() -> np.ndarray:
    t = t_axis(0.18)
    f = 900 * np.exp(-t * 18) + 250
    return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28)), 0.001, 0.01) * 0.8


def sfx_whoosh() -> np.ndarray:
    t = t_axis(0.6)
    noise = RNG.standard_normal(len(t))
    env = np.sin(np.pi * np.clip(t / 0.6, 0, 1)) ** 2
    # balayage : on mélange plusieurs bandes qui s'allument successivement
    out = np.zeros_like(t)
    for i, (lo, hi) in enumerate(((300, 900), (800, 2000), (1800, 5000))):
        w = np.exp(-((t - 0.15 - i * 0.12) ** 2) / 0.012)
        out += bandpass(noise, lo, hi) * w
    return fade(norm(out * env, 0.8))


def sfx_click() -> np.ndarray:
    t = t_axis(0.12)
    x = RNG.standard_normal(len(t)) * np.exp(-t * 120) + np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 80)
    return fade(norm(bandpass(x, 800, 8000), 0.8), 0.0005, 0.01)


def sfx_power_on() -> np.ndarray:
    t = t_axis(0.9)
    f = 200 * (1 + 7 * (t / 0.9) ** 2)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)
    env = np.minimum(t / 0.02, 1) * np.exp(-np.maximum(t - 0.6, 0) * 12)
    return fade(norm(x * env, 0.6))


def sfx_sparkle() -> np.ndarray:
    t = t_axis(1.2)
    out = np.zeros_like(t)
    for i, f in enumerate((1568, 2093, 2637, 3136, 4186)):
        d = i * 0.07
        tt = np.clip(t - d, 0, None)
        out += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 6) * (t >= d)
    return fade(norm(out, 0.5))


def sfx_cash() -> np.ndarray:
    """« Ka-ching » de caisse enregistreuse."""
    t = t_axis(1.3)
    out = np.zeros_like(t)
    for d in (0.0, 0.09):  # double clic métallique
        tt = np.clip(t - d, 0, None)
        out += RNG.standard_normal(len(t)) * np.exp(-tt * 90) * (t >= d) * 0.6
    tt = np.clip(t - 0.16, 0, None)
    for f, a in ((2637, 1.0), (3520, 0.7), (5274, 0.4), (7040, 0.25)):
        out += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 3.5) * a * (t >= 0.16)
    return fade(norm(out, 0.8))


SFX = {
    "door": sfx_door, "stink": sfx_stink, "buzz": sfx_buzz, "pop": sfx_pop, "whoosh": sfx_whoosh,
    "click": sfx_click, "power_on": sfx_power_on, "sparkle": sfx_sparkle, "cash": sfx_cash,
}


def build_sfx() -> None:
    for name, fn in SFX.items():
        write_wav(OUT / "sfx" / f"{name}.wav", fn())
    print(f"✅ {len(SFX)} bruitages → assets/audio/sfx/")


# ────────────────────────────────── musique ──────────────────────────────────

def build_music(total: float, drop_at: float) -> None:
    bpm = 100
    beat = 60 / bpm
    n = int(total * SR)
    t = np.arange(n) / SR
    mix = np.zeros(n)

    def add(sig: np.ndarray, at: float, gain: float = 1.0) -> None:
        i = int(at * SR)
        if i >= n:
            return
        j = min(n, i + len(sig))
        mix[i:j] += sig[: j - i] * gain

    kt = t_axis(0.45)
    kick = np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-kt * 30)) / SR) * np.exp(-kt * 7)
    st = t_axis(0.25)
    clap = bandpass(RNG.standard_normal(len(st)), 900, 6000) * np.exp(-st * 22)
    ht = t_axis(0.05)
    hat = bandpass(RNG.standard_normal(len(ht)), 6000, 16000) * np.exp(-ht * 90)

    # progression nocturne : Am – F – C – G (une mesure chacun)
    chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]
    roots = [45, 41, 48, 43]
    bar = 4 * beat
    nbars = int(math.ceil(total / bar))
    pad = np.zeros(n)
    bass = np.zeros(n)
    for b in range(nbars):
        c = chords[b % 4]
        start = b * bar
        seg = t_axis(bar)
        env = np.minimum(seg / 0.08, 1) * np.minimum((bar - seg) / 0.15, 1)
        s = np.zeros_like(seg)
        for m in c:
            f = 440 * 2 ** ((m - 69) / 12)
            for det in (-0.12, 0.12):
                ff = f * 2 ** (det / 12)
                s += 2 * ((ff * seg) % 1) - 1
        i = int(start * SR)
        j = min(n, i + len(seg))
        pad[i:j] += (s * env)[: j - i] * 0.06
        fr = 440 * 2 ** ((roots[b % 4] - 69) / 12)
        for k, off in enumerate((0, 1.5, 2.5)):  # rythme de basse
            bt = t_axis(beat * 0.9)
            note = np.sin(2 * np.pi * fr * bt) * np.minimum(bt / 0.01, 1) * np.exp(-bt * 2.5)
            ii = int((start + off * beat) * SR)
            jj = min(n, ii + len(note))
            if ii < n:
                bass[ii:jj] += note[: jj - ii] * 0.35

    beats = int(total / beat) + 1
    for k in range(beats):
        at = k * beat
        if k % 4 in (0,) or (k % 4 == 2 and at >= drop_at):
            add(kick, at, 0.9)
        if k % 4 == 2 and at < drop_at:
            add(kick, at + beat / 2, 0.6)
        if k % 2 == 1:
            add(clap, at, 0.35 if at >= drop_at else 0.2)
        for h in (0, 0.5):
            add(hat, at + h * beat, 0.12 if at >= drop_at else 0.05)

    # avant le drop : tout est étouffé (comme sous la puanteur) ; après : son ouvert
    pre = t < drop_at
    pad_f = np.where(pre, lowpass_fast(pad, 450), lowpass_fast(pad, 3500))
    mix += pad_f + bass
    mix[pre] = lowpass_fast(mix, 900)[pre]
    # petit riser avant le drop
    rt = t_axis(0.8)
    riser = bandpass(RNG.standard_normal(len(rt)), 2000, 9000) * (rt / 0.8) ** 2
    add(riser, max(0, drop_at - 0.8), 0.25)
    env = np.minimum(t / 0.3, 1) * np.minimum((total - t) / 0.8, 1)
    write_wav(OUT / "music.wav", norm(mix * env, 0.85))
    print(f"✅ musique {total:.1f}s (drop à {drop_at:.1f}s) → assets/audio/music.wav")


# ─────────────────────────────────── voix ────────────────────────────────────

async def tts_edge(text: str, voice: dict, out: Path) -> None:
    import edge_tts
    import edge_tts.communicate as comm
    ca = os.environ.get("SSL_CERT_FILE") or os.environ.get("REQUESTS_CA_BUNDLE")
    if ca and Path(ca).exists():  # proxy d'entreprise / bac à sable : on fait confiance à son CA
        comm.SSL_CTX = ssl.create_default_context(cafile=ca)
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    c = edge_tts.Communicate(text, voice["voice"], rate=voice.get("rate", "+0%"),
                             pitch=voice.get("pitch", "+0Hz"), proxy=proxy)
    await c.save(str(out))


def tts_placeholder(text: str, pitch: float) -> np.ndarray:
    """Blabla synthétique (une syllabe par voyelle) : permet de tester le lip-sync hors-ligne."""
    syll = max(2, sum(ch in "aeiouyéèêàâôûùî" for ch in text.lower()))
    out = []
    for i in range(syll):
        d = 0.11 + 0.04 * RNG.random()
        tt = t_axis(d)
        f = pitch * (1 + 0.15 * RNG.standard_normal())
        s = np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * 2 * f * tt)
        out.append(s * np.sin(np.pi * tt / d) * 0.5)
        if text[min(len(text) - 1, int(i / syll * len(text)))] in ",.…!?":
            out.append(np.zeros(int(0.12 * SR)))
    return np.concatenate(out)


def build_voices(cfg: dict, engine: str) -> None:
    scenes = cfg["scenes"]
    total = sum(s["duration"] for s in scenes)
    tracks = {sp: np.zeros(int(total * SR) + SR) for sp in SPEAKERS}
    timing = []
    cache = OUT / "voices"
    cache.mkdir(parents=True, exist_ok=True)
    start = 0.0
    for sc in scenes:
        for i, line in enumerate(sc.get("lines", [])):
            sp = line["speaker"]
            voice = cfg["voices"][sp]
            if engine == "edge":
                key = hashlib.sha1(json.dumps([line["text"], voice], sort_keys=True).encode()).hexdigest()[:10]
                mp3 = cache / f"{sc['id']}_{i}_{sp}_{key}.mp3"
                if not mp3.exists() or mp3.stat().st_size == 0:
                    asyncio.run(tts_edge(line["text"], voice, mp3))
                audio = trim_silence(decode_to_mono(mp3))
            else:
                audio = tts_placeholder(line["text"], 120 if sp == "conducteur" else 170)
            audio = fade(audio) * float(voice.get("volume", 1.0))
            at = start + float(line.get("at", 0))
            dur = len(audio) / SR
            end = at + dur
            scene_end = start + sc["duration"]
            warn = ""
            if end > scene_end + 0.05:
                warn = f"  ⚠️  dépasse la scène de {end - scene_end:.2f}s (raccourcis le texte, avance 'at' ou accélère 'rate')"
            print(f"🎙️  [{sc['id']}] {sp:<10} {at:5.2f}s → {end:5.2f}s  « {line['text']} »{warn}")
            i0 = int(at * SR)
            tr = tracks[sp]
            if i0 + len(audio) > len(tr):
                tr = tracks[sp] = np.concatenate([tr, np.zeros(i0 + len(audio) - len(tr))])
            tr[i0:i0 + len(audio)] += audio
            timing.append({"scene": sc["id"], "speaker": sp, "text": line["text"],
                           "start": round(at, 3), "end": round(end, 3)})
        start += sc["duration"]
    for sp, tr in tracks.items():
        write_wav(OUT / f"voice_{sp}.wav", np.clip(tr[: int(total * SR)] * 0.95, -1, 1))
    (OUT / "timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=2))
    print("✅ pistes voix → assets/audio/voice_conducteur.wav, voice_passager.wav (+ timing.json)")


# ─────────────────────────────────── main ────────────────────────────────────

def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--only", choices=["voices", "sfx", "music"], help="ne générer qu'une partie")
    ap.add_argument("--engine", choices=["edge", "placeholder"], default="edge", help="moteur de voix")
    args = ap.parse_args()

    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    total = sum(s["duration"] for s in cfg["scenes"])
    # le « drop » musical arrive à la première scène où la LED s'allume
    drop_at, acc = total, 0.0
    for s in cfg["scenes"]:
        if s.get("fx", {}).get("led", "off") != "off":
            drop_at = acc
            break
        acc += s["duration"]

    OUT.mkdir(parents=True, exist_ok=True)
    if args.only in (None, "sfx"):
        build_sfx()
    if args.only in (None, "music"):
        build_music(total, drop_at)
    if args.only in (None, "voices"):
        try:
            build_voices(cfg, args.engine)
        except Exception as e:  # pas d'Internet, voix inconnue…
            if args.engine == "edge":
                print(f"⚠️  edge-tts a échoué ({e}). Voix provisoires synthétiques générées à la place.")
                build_voices(cfg, "placeholder")
            else:
                raise
    return 0


if __name__ == "__main__":
    sys.exit(main())
