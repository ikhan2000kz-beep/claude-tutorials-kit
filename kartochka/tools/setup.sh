#!/bin/bash
# дыбыс эффектілерін жүктеу + фон музыкасын жасау (бір рет)
cd "$(dirname "$0")/.."
mkdir -p public/sfx
for s in whoosh whip page-turn switch mouse-click ding shutter-modern; do
  [ -f public/sfx/$s.wav ] || curl -sfL -o public/sfx/$s.wav https://remotion.media/$s.wav || echo "⚠️ $s.wav жүктелмеді (орнына өзіміз жасаймыз)"
done
python3 tools/sfx.py
python3 tools/music.py 75
python3 tools/marker.py
