"""3D жиналу дыбыстары (код арқылы синтез): snap — «шырт», motor — дрон қозғалтқышы. python3 tools/sfx3d.py"""
import numpy as np, wave, pathlib
SR = 44100; out = pathlib.Path(__file__).resolve().parent.parent / "public/sfx"; rng = np.random.default_rng(5)
def save(name, x, peak):
    x = x / np.abs(x).max() * peak
    with wave.open(str(out / f"{name}.wav"), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
def lp(x, k): return np.convolve(x, np.ones(k) / k, "same")
t = np.arange(int(.35 * SR)) / SR
click = lambda d, f, a: np.where(t >= d, a * np.exp(-np.maximum(t - d, 0) * 190) * (np.sin(2 * np.pi * f * (t - d)) + .5 * rng.normal(size=len(t))), 0)
save("snap", click(0, 2300, .7) + click(.034, 1500, 1) + .9 * np.sin(2 * np.pi * 150 * t) * np.exp(-t * 34) * (t > .034), .7)
t = np.arange(5 * SR) / SR; up = np.minimum(1, t / 1.3); f = 70 + 125 * up + 3 * np.sin(2 * np.pi * 5 * t); ph = 2 * np.pi * np.cumsum(f) / SR
x = sum(np.sin(ph * k + k) / k ** 1.25 for k in (1, 2, 3, 4, 6, 8)) + sum(.6 * np.sin(ph * 1.012 * k) / k ** 1.3 for k in (1, 2, 3)) + .8 * lp(rng.normal(size=len(t)), 9)
save("motor", lp(x, 5) * up ** 1.5 * np.clip((5 - t) / 1.1, 0, 1), .5)
