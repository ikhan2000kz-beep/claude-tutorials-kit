"""Ұнаған видеоны талдау: python3 tools/taldau.py <видео не скриншоттар...> <шығатын папка>
Шығады: kadr.jpg — 12 кадр (жалпы көрінісі), auysu.jpg — ауысулар қадамдап, және түстері мен ырғағы жазбаша."""
import subprocess as sp, sys, pathlib, re, json, tempfile
import numpy as np
src, out = sys.argv[1:-1], pathlib.Path(sys.argv[-1]); out.mkdir(parents=True, exist_ok=True)
ff = lambda *a: sp.run(["ffmpeg", "-v", "error", "-y", *map(str, a)], check=True)
def tile(files, name, cols):
    with tempfile.TemporaryDirectory() as t:
        for i, f in enumerate(files): ff("-i", f, "-vf", "scale=300:534:force_original_aspect_ratio=decrease,pad=306:540:(ow-iw)/2:(oh-ih)/2:white", "-frames:v", 1, f"{t}/{i:03d}.png")
        ff("-i", f"{t}/%03d.png", "-vf", f"tile={cols}x{-(-len(files) // cols)}:color=white", "-frames:v", 1, "-q:v", 3, out / name)
def colors(files):
    px = np.concatenate([np.frombuffer(sp.run(["ffmpeg", "-v", "error", "-i", str(f), "-vf", "scale=72:128", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout, np.uint8).reshape(-1, 3) for f in files]).astype(float)
    q, n = np.unique((px // 20).astype(int), axis=0, return_counts=True); res = []
    for c in q[np.argsort(-n)]:
        m = px[((px // 20).astype(int) == c).all(1)].mean(0)
        if all(np.abs(m - r[0]).sum() > 75 for r in res): res.append([m, 0])
        if len(res) == 7: break
    d = np.stack([np.abs(px - r[0]).sum(1) for r in res]).argmin(0)
    share = [(d == i).mean() * 100 for i in range(len(res))]
    return ", ".join(f"#{int(m[0]):02x}{int(m[1]):02x}{int(m[2]):02x} ({p:.0f}%)" for (m, _), p in sorted(zip(res, share), key=lambda x: -x[1]) if p >= 1)
video = len(src) == 1 and pathlib.Path(src[0]).suffix.lower() not in (".jpg", ".jpeg", ".png", ".webp", ".heic")
with tempfile.TemporaryDirectory() as t:
    if not video:
        tile(src, "kadr.jpg", min(6, len(src))); print("Түстері:", colors(src)); print("Скриншотта қозғалыс көрінбейді: ауысуын иесінен сұра не видеосын сұра."); sys.exit()
    v = src[0]; D = float(sp.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v], capture_output=True, text=True, check=True).stdout)
    grab = lambda ts, tag: [(ff("-ss", f"{x:.3f}", "-i", v, "-frames:v", 1, "-vf", "scale=540:-2", f"{t}/{tag}{i:02d}.png"), f"{t}/{tag}{i:02d}.png")[1] for i, x in enumerate(ts)]
    k = grab([D * (i + 0.5) / 12 for i in range(12)], "k"); tile(k, "kadr.jpg", 6)
    # көрші кадрлардың айырмасы: ауысулар мен тыныш жерлер
    raw = np.frombuffer(sp.run(["ffmpeg", "-v", "error", "-i", v, "-vf", "fps=10,scale=36:64", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout, np.uint8).reshape(-1, 64 * 36).astype(float)
    df = np.abs(np.diff(raw, axis=0)).mean(1); th = max(6.0, df.mean() + 1.3 * df.std()); cuts = []
    for i in np.argsort(-df):
        if df[i] < th: break
        if all(abs(i / 10 - c) > 0.9 for c in cuts): cuts.append(i / 10 + 0.05)
    cuts.sort()
    if cuts: tile(grab([max(0, min(D - 0.05, c + d)) for c in cuts[:4] for d in (-0.35, -0.2, -0.05, 0.1, 0.25, 0.5)], "a"), "auysu.jpg", 6)
    print(f"Ұзақтығы: {D:.1f} сек"); print("Түстері:", colors(k)); print("Үлкен ауысулар (сек):", ", ".join(f"{c:.1f}" for c in cuts) or "жоқ, бәрі бір кадрда қозғалады")
    print(f"Қозғалысы: кадрлардың {(df > 1.5).mean() * 100:.0f}% уақытында бірдеңе қимылдап тұр")
print("Қара:", out / "kadr.jpg", (out / "auysu.jpg") if (out / "auysu.jpg").exists() else "")
