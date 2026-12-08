#!/usr/bin/env bash
# Lot 17 : voix Simon (1 prise, stabilité 0) → tighten au tempo qui vise ~20 s → musique → configs → rendus STUDIO.
#   bash scripts/lot17.sh voix      bash scripts/lot17.sh rendu
set -euo pipefail
cd "$(dirname "$0")/.."
IDS=$(grep -oE "^  '[a-z0-9-]+': \{p:" videos/variantes/lot17-specs.ts | cut -d"'" -f2)
case "${1:-}" in
  voix)
    npx tsx scripts/write-voix-lot17.ts
    npm run -s eleven:test
    for id in $IDS; do
      [ -f public/videos/$id/timings.json ] && { echo "= $id déjà fait"; continue; }
      rm -f public/videos/$id/voix-prise1-brut.mp3 public/videos/$id/timings-prise1-brut.json
      npm run -s tts -- --video $id --take 1 </dev/null
      python3 scripts/tighten.py --video $id --take 1 </dev/null >/dev/null
      d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 public/videos/$id/voix-prise1.mp3)
      t=$(python3 -c "print(round(min(1.30,max(1.0,1.18*$d/19.5)),2))")
      python3 scripts/tighten.py --video $id --take 1 --tempo $t </dev/null >/dev/null
      node scripts/choose-take.mjs $id 1 </dev/null
      python3 scripts/gen_music.py --video $id </dev/null
      echo "-> $id tempo $t"
    done
    node scripts/gen-lot17.mjs
    npx tsc --noEmit
    npm run -s eleven:test ;;
  rendu)
    for id in $IDS; do [ -f out/$id-v1-studio.mp4 ] || node scripts/render.mjs $id --studio </dev/null; done ;;
  *) echo "usage : bash scripts/lot17.sh voix|rendu"; exit 1 ;;
esac
