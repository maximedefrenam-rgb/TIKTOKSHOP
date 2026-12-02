#!/usr/bin/env python3
"""Détoure automatiquement les photos produit avec rembg.

Entrée  : assets/product/*.jpg|jpeg|png|webp
Sortie  : assets/product/cutout/<nom>.png  (PNG transparent, recadré au plus près)

Usage :
    python3 scripts/cutout.py                    # modèle par défaut (isnet-general-use)
    python3 scripts/cutout.py --model u2net      # autre modèle rembg
    python3 scripts/cutout.py --force            # refait même si le PNG existe déjà

Le produit n'est jamais redessiné : on ne fait que retirer le fond de la vraie photo.
"""
import argparse
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "product"
DST = SRC / "cutout"
EXTS = {".jpg", ".jpeg", ".png", ".webp"}


def clean_alpha(img, floor: int):
    """Supprime les pixels presque transparents et ne garde que la plus grande zone (le produit)."""
    import numpy as np
    from PIL import Image
    a = np.array(img)
    alpha = a[..., 3]
    alpha[alpha < floor] = 0
    try:
        from scipy import ndimage
        labels, n = ndimage.label(alpha > 0)
        if n > 1:
            sizes = ndimage.sum(np.ones_like(alpha), labels, range(1, n + 1))
            keep = 1 + int(np.argmax(sizes))
            # on garde aussi les zones d'au moins 15 % de la principale (ex : pince détachée)
            keep_ids = [i + 1 for i, s in enumerate(sizes) if s >= 0.15 * sizes[keep - 1]]
            alpha[~np.isin(labels, keep_ids)] = 0
    except ImportError:
        pass
    a[..., 3] = alpha
    return Image.fromarray(a, "RGBA")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--model", default="isnet-general-use",
                    help="modèle rembg : isnet-general-use (défaut), u2net, birefnet-general…")
    ap.add_argument("--force", action="store_true", help="écrase les détourages existants")
    ap.add_argument("--padding", type=int, default=12, help="marge transparente autour du produit (px)")
    ap.add_argument("--alpha-floor", type=int, default=90,
                    help="pixels moins opaques que ce seuil (0-255) deviennent transparents (retire les restes de fond)")
    ap.add_argument("--alpha-matting", action="store_true", help="bords plus fins (plus lent)")
    args = ap.parse_args()

    try:
        from rembg import new_session, remove
        from PIL import Image
    except ImportError:
        print("❌ rembg n'est pas installé :  pip install \"rembg[cpu]\"", file=sys.stderr)
        return 1

    DST.mkdir(parents=True, exist_ok=True)
    photos = sorted(p for p in SRC.iterdir() if p.is_file() and p.suffix.lower() in EXTS)
    if not photos:
        print(f"⚠️  Aucune photo dans {SRC}")
        return 1

    session = new_session(args.model)
    for p in photos:
        out = DST / (p.stem + ".png")
        if out.exists() and not args.force:
            print(f"⏭️  {out.relative_to(ROOT)} existe déjà (--force pour refaire)")
            continue
        img = Image.open(p).convert("RGBA")
        cut = remove(img, session=session, alpha_matting=args.alpha_matting)
        cut = clean_alpha(cut, args.alpha_floor)
        bbox = cut.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
        if bbox:
            l, t, r, b = bbox
            pad = args.padding
            cut = cut.crop((max(0, l - pad), max(0, t - pad),
                            min(cut.width, r + pad), min(cut.height, b + pad)))
        cut.save(out)
        print(f"✅ {p.name} → {out.relative_to(ROOT)}  ({cut.width}x{cut.height})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
