"""Жарнама музыкасы: 100 соққы/мин (1 соққы = 0.6 сек), біртіндеп күшейеді.  python3 tools/music_ad.py <секунд>"""
import numpy as np, sys, wave, pathlib
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; dur = float(sys.argv[1]); n = int(SR * dur); rng = np.random.default_rng(3); bt = 0.6; bar = 4 * bt
hz = lambda m: 440 * 2 ** ((m - 69) / 12); T = lambda d: np.arange(int(d * SR)) / SR
flt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output="sos"), x)
dry = np.zeros((n, 2)); wet = np.zeros((n, 2)); duck = np.ones(n)
def add(s, t, g=1., pan=0., rev=0.):
    i = int(t * SR); j = min(n, i + len(s))
    if i >= n or j <= i: return
    st = s[: j - i, None] * g * np.array([1 - max(0, pan), 1 + min(0, pan)]); dry[i:j] += st; wet[i:j] += st * rev
def saw(m, d, det): t = T(d); return sum(2 * ((hz(m) * (1 + x) * t) % 1) - 1 for x in (-det, 0, det)) / 3
CH = [(33, [57, 60, 64, 71]), (29, [57, 60, 65, 72]), (36, [55, 60, 64, 67]), (31, [55, 59, 62, 69])]   # Am9 F C G
tk = T(.42); kick = np.sin(2 * np.pi * np.cumsum(44 + 110 * np.exp(-tk * 34)) / SR) * np.exp(-tk * 8.5)
tc = T(.24); clap = flt(rng.standard_normal(len(tc)), [900, 6500], "bandpass") * (np.exp(-tc * 24) + .5 * np.exp(-((tc - .018) * 220) ** 2))
th = T(.06); hat = flt(rng.standard_normal(len(th)), 8000, "highpass") * np.exp(-th * 75)
for b in range(int(dur / bar) + 1):
    t0 = b * bar; root, ch = CH[b % 4]; full = b >= 1; peak = b >= 3; end = t0 + bar > dur - 1.2
    for m in ch:
        p = saw(m, bar + .3, .004); p = flt(p, 700 + 500 * min(b, 4), "lowpass"); e = np.minimum(1, np.minimum(T(bar + .3) / .12, (bar + .3 - T(bar + .3)) / .3)); add(p * e, t0, .055, (m % 3 - 1) * .4, .5)
    for k in range(16):
        m = ch[[0, 2, 3, 1, 2, 3, 0, 2][k % 8]] + 12 * (1 + (k % 8 == 5)); t = T(.35); f = hz(m)
        add((np.sin(2 * np.pi * f * t + 1.1 * np.sin(4 * np.pi * f * t) * np.exp(-t * 18))) * np.exp(-t * 9), t0 + k * bt / 4, .05 + .03 * (k % 4 == 0), .5 if k % 2 else -.5, .55)
    if full:
        for k in range(4):
            if end and k: break
            add(kick, t0 + k * bt, .4); i = int((t0 + k * bt) * SR); L = int(.3 * SR); j = min(n, i + L)
            if i < n: duck[i:j] = np.minimum(duck[i:j], .42 + .58 * np.linspace(0, 1, L)[: j - i] ** .7)
            if k % 2: add(clap, t0 + k * bt, .3, 0, .35)
            for q in (.5,) + ((.25, .75) if peak else ()): add(hat, t0 + (k + q) * bt, .13, .3, .1)
        for k in (0, .75, 1.5, 2.5, 3.25): t = T(.4); add(np.tanh(1.8 * np.sin(2 * np.pi * hz(root + 12) * t)) * np.minimum(1, t / .008) * np.exp(-t * 6), t0 + k * bt, .1)
    if b % 4 == 3 or b == 0:   # күшею
        d = bt * 2; t = T(d); add(flt(rng.standard_normal(len(t)), 3500, "highpass") * (t / d) ** 2.5, t0 + bar - d, .07, 0, .3)
d = np.exp(-T(1.6) * 3.2)[:, None] * rng.standard_normal((int(1.6 * SR), 2)); W = np.stack([fftconvolve(wet[:, c], flt(d[:, c], 5200, "lowpass"))[:n] for c in (0, 1)], 1); W /= max(1e-9, np.abs(W).max()) / .3
o = (dry * np.where(True, duck, 1)[:, None] * .9 + dry * .1) + W; t = np.arange(n) / SR
o = np.stack([flt(o[:, c], 48, "highpass") for c in (0, 1)], 1)   # гуіл болмасын
o *= np.minimum(1, np.minimum(t / .05, (dur - t) / .9))[:, None]; o = np.tanh(o / np.percentile(np.abs(o), 99.7) * .95) * .82
p = pathlib.Path(__file__).resolve().parent.parent / "public/music.wav"
with wave.open(str(p), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype(np.int16).tobytes())
print(p, dur)
