#!/bin/bash
# Дайын видеоның музыкасын ауыстыру, видеоны қайта рендерлемей (≈ 10 сек).
# bash tools/muzyka.sh <видео.mp4> <музыка файлы> <шығыс.mp4> [дыбыс эффектілері.mp3]
# Киіз үйде 4-аргумент: public/foley/kiiz-ui.mp3 (жиналу дыбыстары). Бермесең, видеода тек музыка қалады.
set -e
V="$1"; M="$2"; O="$3"; F="$4"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V"); E=$(python3 -c "print(max(0,$D-2))")
G="[1:a]loudnorm=I=-22:TP=-3,aresample=48000,afade=t=out:st=$E:d=2[m]"; A=(); X="[m]"
if [ -n "$F" ]; then A=(-i "$F"); G="$G;[m][2:a]amix=inputs=2:duration=longest:normalize=0[x]"; X="[x]"; fi
ffmpeg -v error -y -i "$V" -stream_loop -1 -i "$M" "${A[@]}" -filter_complex "$G;${X}loudnorm=I=-14:TP=-2.5:LRA=11,alimiter=limit=0.8:level=false[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -t "$D" -movflags +faststart "$O"
echo "дайын: $O"
