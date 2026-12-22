"""script.txt -> src/timing.json
  python3 tools/timing.py            # бағалау (дауыс жоқ кезде)
  python3 tools/timing.py voice.m4a  # дауыстан whisper арқылы нақты уақыт

Орта айнымалылары (стильдер үшін): SCRIPT=stil/script.txt OUT=src/stil/timing.json
  PACE=1.3 — бағалауда баяуырақ оқу, GAP=1.2 — сахна арасындағы үзіліс (сек)
"""
import json, os, re, sys, difflib, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
lines = []
for raw in (root / os.environ.get("SCRIPT", "script.txt")).read_text(encoding="utf-8").splitlines():
    raw = raw.strip()
    if not raw or raw.startswith("#"):
        continue
    m = re.match(r"\[(\w+)\]\s*(.*)", raw)
    words = [{"w": t.replace("*", ""), "b": t.startswith("*") or t.startswith("«*") or "*" in t} for t in m.group(2).split()]
    lines.append({"scene": m.group(1), "words": words})

flat = [w for l in lines for w in l["words"]]
if len(sys.argv) > 1:
    from faster_whisper import WhisperModel
    model = WhisperModel("small", compute_type="int8")
    import subprocess, numpy as np
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    segs, _ = model.transcribe(audio, language="kk", word_timestamps=True,
                               initial_prompt=" ".join(w["w"] for w in flat))
    heard = [(x.word.strip(), x.start, x.end) for s in segs for x in s.words]
    print("HEARD:", " ".join(h[0] for h in heard))
    # әріп деңгейінде сәйкестендіру (whisper сөздерді біріктіріп/бөліп жіберсе де жұмыс істейді)
    norm = lambda s: re.sub(r"[^\w]", "", s.lower())
    hc, ht = [], []
    for wd, st, en in heard:
        n = norm(wd)
        for i, ch in enumerate(n):
            hc.append(ch); ht.append(st + (en - st) * (i + 0.5) / max(1, len(n)))
    sc, owner = [], []
    for wi, w in enumerate(flat):
        for ch in norm(w["w"]):
            sc.append(ch); owner.append(wi)
    sm = difflib.SequenceMatcher(None, "".join(sc), "".join(hc), autojunk=False)
    hits = {}
    for a0, b0, n in sm.get_matching_blocks():
        for k in range(n):
            hits.setdefault(owner[a0 + k], []).append(ht[b0 + k])
    for wi, w in enumerate(flat):
        if wi in hits and len(hits[wi]) >= max(1, len(norm(w["w"])) // 3):
            w["s"], w["e"] = min(hits[wi]) - 0.06, max(hits[wi]) + 0.06
    # толтырылмағандарды көршілерден интерполяция
    known = [i for i, w in enumerate(flat) if "s" in w]
    print("matched", len(known), "/", len(flat))
    for i, w in enumerate(flat):
        if "s" in w:
            continue
        p = max([k for k in known if k < i], default=None)
        q = min([k for k in known if k > i], default=None)
        t0 = flat[p]["e"] if p is not None else 0.0
        t1 = flat[q]["s"] if q is not None else t0 + 0.4 * (i - (p or 0) + 1)
        lo = p if p is not None else -1
        hi = q if q is not None else len(flat)
        step = (t1 - t0) / (hi - lo)
        w["s"] = t0 + step * (i - lo - 1) + 0.01
        w["e"] = w["s"] + step * 0.9
    # монотонды болсын
    for i in range(1, len(flat)):
        flat[i]["s"] = max(flat[i]["s"], flat[i - 1]["s"] + 0.05)
        flat[i]["e"] = max(flat[i]["e"], flat[i]["s"] + 0.1)
    total = heard[-1][2] + 1.2 if heard else flat[-1]["e"] + 1.2
else:
    t = 0.4
    pace, gap = float(os.environ.get("PACE", 1)), float(os.environ.get("GAP", 0))
    for li, l in enumerate(lines):
        for w in l["words"]:
            d = (0.14 + 0.048 * len(w["w"])) * pace
            w["s"], w["e"] = round(t, 3), round(t + d, 3)
            t += d + 0.03
        t += 0.25 + (gap if li + 1 == len(lines) or lines[li + 1]["scene"] != l["scene"] else 0)
    total = t + 1.2
for w in flat:
    w["s"], w["e"] = round(w["s"], 3), round(w["e"], 3)
for l in lines:
    l["s"], l["e"] = l["words"][0]["s"], l["words"][-1]["e"]
out = {"duration": round(total, 2), "voice": len(sys.argv) > 1, "lines": lines}
(root / os.environ.get("OUT", "src/timing.json")).write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print("duration", out["duration"], "lines", len(lines))
