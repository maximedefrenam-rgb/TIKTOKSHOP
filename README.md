# 🎬 Modèle vidéo TikTok Shop (Remotion)

Génère une vidéo **TikTok verticale 1080×1920, 30 fps, ~25 s** pour un produit TikTok Shop :
deux personnages 2D en SVG (le **conducteur** en sweat orange et le **passager** en sweat bleu) dans une
voiture de nuit, style néon. Leur bouche suit le volume de leur voix. Le produit est montré avec ses
**vraies photos détourées**.

Rien n'est en dur dans le code : **le produit et le script se règlent dans `config/`**.

---

## ⚡ Refaire une vidéo pour un autre produit en 3 étapes

### 1. Mettre les photos et lancer le détourage
Mets les photos du vendeur (JPG/PNG/WebP) dans `assets/product/`, puis :
```bash
npm run cutout          # = python3 scripts/cutout.py  (ajoute --force pour refaire les détourages)
```
→ PNG transparents dans `assets/product/cutout/`. Recadre d'abord les captures d'écran pour ne garder
que la photo, sans l'interface de l'application.

### 2. Remplir les deux fichiers de config
- **`config/product.json`** : nom, prix, arguments (4 maximum à l'écran), chemins des photos détourées
  (`hero`, `ledGreen`, `ledBlue`, `studio`), couleurs LED, texte du bouton panier.
- **`config/script.json`** : les scènes, dans l'ordre. Pour chaque scène :

| champ | rôle |
|---|---|
| `duration` | durée en secondes (la durée totale de la vidéo est calculée automatiquement) |
| `text` | texte à l'écran : `content`, `keyword` (affiché en vert néon), `zone` (`hook` = accroche tout en haut, `top`, `middle`) |
| `expressions` | `conducteur` / `passager` : `normal`, `degoute`, `fier`, `yeux_coeur`, `pouce_leve` |
| `lines` | répliques : `speaker`, `text`, `at` (secondes depuis le début de la scène) |
| `fx` | effets : `tint` (`stink`/`clear`), `door` (`open`), `stinkCloud` (`burst`/`linger`/`dissipate`/`none`), `flies` (`true`/`"flee"`/`false`), `product` (`hidden`/`reveal`/`on`/`hero`), `led` (`off`/`first`/`second`/`cycle`), `mist`, `shake`, `benefits`, `cta` |
| `sfx` | bruitages : `name` (`door`, `stink`, `buzz`, `pop`, `whoosh`, `click`, `power_on`, `sparkle`, `cash`), `at`, `volume` (facultatif) |

Les voix sont réglées dans `voices` (voix edge-tts, `rate`, `pitch`) et la musique dans `music`.

### 3. Générer l'audio et faire le rendu
```bash
npm run audio           # voix + bruitages + musique → assets/audio/
npm run studio          # aperçu interactif (facultatif)
npm run render          # → out/video.mp4
```
Le script audio affiche le minutage réel de chaque réplique et prévient (⚠️) si une réplique dépasse
la fin de sa scène. Dans ce cas, raccourcis le texte, avance `at` ou augmente `rate`.

---

## Installation (une seule fois)
```bash
npm install
pip install -r requirements.txt     # rembg, edge-tts, numpy, scipy…
```
Il faut aussi **ffmpeg** pour décoder les voix (sinon le script se rabat sur `npx remotion ffmpeg`).
Au premier lancement, rembg télécharge son modèle (~180 Mo).

> Derrière un proxy d'entreprise, définis `SSL_CERT_FILE=/chemin/ca.pem` : `generate_audio.py` le
> transmet à edge-tts. Sans Internet, `npm run audio -- --engine placeholder` produit des voix
> provisoires en « blabla » synthétique, ce qui suffit pour caler le lip-sync.

## Structure
```
config/product.json       infos produit (nom, prix, arguments, photos, couleurs LED)
config/script.json        scènes, textes, répliques, expressions, effets, bruitages
assets/product/           photos du vendeur (+ cutout/ : PNG détourés)
assets/audio/             voice_conducteur.wav, voice_passager.wav, music.wav, sfx/, timing.json
scripts/cutout.py         détourage rembg (nettoyage des résidus de fond inclus)
scripts/generate_audio.py voix (edge-tts) + bruitages et musique synthétisés (numpy)
src/Video.tsx             composition : lit la config et orchestre tout
src/components/           Character (SVG + expressions), LipSync, CarInterior, Stink (nuage + mouches),
                          Product (photos réelles + halo LED + brume), Overlays (textes, arguments, panier)
```

## Direction artistique (réglée dans le code, commune à toutes les vidéos)
- Fond nuit `#0E1530` · puanteur `#7A8F3A` · LED `#39FF88` puis `#2F8BFF` (depuis `product.json`) · panier `#FF6A13`
- Police **Poppins ExtraBold** (`@remotion/google-fonts`), texte blanc à contour noir, mot-clé en vert néon
- Les textes sont des calques Remotion animés (pop-in avec rebond), jamais incrustés dans une image
- **Zones TikTok** : les 15 % du haut et les 20 % du bas restent libres (sauf l'accroche). Pour les
  afficher en rouge dans le Studio, coche la prop `showSafeZones`.
- Lip-sync : chaque personnage a sa propre piste voix. `visualizeAudio` (`@remotion/media-utils`)
  en extrait le volume à chaque frame. Sans piste voix, la bouche bouge d'après le texte du script.
- La musique reste étouffée tant que ça pue, puis le son s'ouvre (« drop ») quand la LED s'allume.
