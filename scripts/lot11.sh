#!/usr/bin/env bash
# Lot 11 : voix (1 prise, Simon, eleven_v3, stabilité 0) → tighten → prise retenue → musique → configs → rendus.
#   bash scripts/lot11.sh voix     (consomme ~7 100 caractères ElevenLabs)
#   bash scripts/lot11.sh rendu
set -euo pipefail
cd "$(dirname "$0")/.."
IDS=$(grep -oE "^  '[a-z0-9-]+': \{p:" videos/variantes/lot11-specs.ts | cut -d"'" -f2)
case "${1:-}" in
  voix)
    npm run -s eleven:test
    for id in $IDS; do
      [ -f public/videos/$id/timings.json ] && { echo "= $id déjà fait"; continue; }
      rm -f public/videos/$id/voix-prise1-brut.mp3 public/videos/$id/timings-prise1-brut.json
      npm run -s tts -- --video $id --take 1
      python3 scripts/tighten.py --video $id --take 1
      node scripts/choose-take.mjs $id 1
      python3 scripts/gen_music.py --video $id
    done
    node scripts/gen-lot11.mjs
    npx tsc --noEmit
    npm run -s eleven:test ;;
  rendu)
    for id in $IDS; do [ -f out/$id-v1.mp4 ] || node scripts/render.mjs $id; done ;;
  *) echo "usage : bash scripts/lot11.sh voix|rendu"; exit 1 ;;
esac
