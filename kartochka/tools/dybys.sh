#!/bin/bash
# Видеодан тек дыбысын алу (экран жазбасы, Reels, кез келген видео): суреті алынбайды, басы мен соңындағы үнсіздік қиылады.
# bash tools/dybys.sh <видео не аудио> <шығыс.wav> [басы, сек] [соңы, сек]
set -e
I="$1"; O="$2"; A=(); [ -n "$3" ] && A+=(-ss "$3"); [ -n "$4" ] && A+=(-to "$4")
if [ -z "$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$I")" ]; then echo "ҚАТЕ: бұл файлда дыбыс жолы жоқ"; exit 1; fi
S="silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05"
ffmpeg -nostdin -v error -y "${A[@]}" -i "$I" -vn -af "$S,areverse,$S,areverse" -ar 48000 -ac 2 "$O"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$O" 2>/dev/null || true); D=${D:-0}
V=$(ffmpeg -nostdin -hide_banner -i "$O" -af volumedetect -f null - 2>&1 | grep -o 'mean_volume: [-0-9.]*' | cut -d' ' -f2)
python3 - "$D" "${V:--91}" <<'P'
import sys
d=float(sys.argv[1] if sys.argv[1] not in("","N/A") else 0); v=float(sys.argv[2])
if d<1 or v<-55: print("ҚАТЕ: дыбыс естілмейді — телефонда дыбыс өшірулі кезде жазылған болуы мүмкін"); sys.exit(1)
print(f"дайын: {d:.1f} сек, орташа {v:.0f} дБ")
P
