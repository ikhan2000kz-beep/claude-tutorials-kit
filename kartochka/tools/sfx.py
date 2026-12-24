"""Жүктелмеген дыбыс эффектілерін өзіміз жасаймыз (бары өзгермейді) → public/sfx/*.wav"""
import math, pathlib, random, struct, wave
SR = 48000
D = pathlib.Path(__file__).resolve().parent.parent / "public/sfx"; D.mkdir(parents=True, exist_ok=True)
R = random.Random(7)

def swish(dur, f0, f1, peak=0.45, rough=0.0):
    """сүзгіден өткен шу: жиілігі f0 → f1, дауысы көтеріліп-басылады"""
    n, lo, bd, out = int(dur * SR), 0.0, 0.0, []
    for i in range(n):
        t = i / n; k = 2 * math.sin(math.pi * f0 * (f1 / f0) ** t / SR)
        lo += k * bd; bd += k * (R.uniform(-1, 1) - lo - 0.7 * bd)
        e = (t / peak) ** 2 if t < peak else ((1 - t) / (1 - peak)) ** 2
        out.append(bd * e * (1 - rough * (0.5 + 0.5 * math.sin(t * 95))))
    return out

def click(dur, hits):
    """қысқа шертпе: hits = [(уақыты, жиілігі, күші)]"""
    out = [0.0] * int(dur * SR)
    for at, f, v in hits:
        s = int(at * SR)
        for i in range(min(int(0.05 * SR), len(out) - s)):
            t = i / SR
            out[s + i] += v * (math.sin(2 * math.pi * f * t) * math.exp(-t * 160) + 0.6 * R.uniform(-1, 1) * math.exp(-t * 500))
    return out

def bell(dur):
    return [min(1, i / 96) * sum(a * math.sin(2 * math.pi * f * i / SR) * math.exp(-i / SR * d) for f, a, d in ((1318.5, 1, 5), (2637, 0.45, 8), (3951, 0.2, 13))) for i in range(int(dur * SR))]

ALL = {
    "whoosh": lambda: swish(0.55, 350, 1800),
    "whip": lambda: swish(0.24, 900, 4200, 0.6),
    "page-turn": lambda: swish(0.42, 2600, 1300, 0.3, 0.6),
    "switch": lambda: click(0.14, [(0, 1900, 1), (0.045, 1300, 0.6)]),
    "mouse-click": lambda: click(0.14, [(0, 2600, 1), (0.07, 3100, 0.55)]),
    "ding": lambda: bell(1.1),
    "shutter-modern": lambda: click(0.2, [(0, 1500, 1), (0.02, 2300, 0.5), (0.085, 1100, 0.8)]),
}
for name, make in ALL.items():
    p = D / f"{name}.wav"
    if p.exists() and p.stat().st_size > 44: continue
    x = make(); g = 0.7 / max(abs(v) for v in x)
    with wave.open(str(p), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(v * g * 32767)) for v in x))
    print("жасалды:", p.name)
