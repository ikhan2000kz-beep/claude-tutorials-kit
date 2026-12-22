"""Маркердің тақтаға сызылу дыбысы → public/sfx/marker.wav"""
import numpy as np, wave, pathlib
SR = 44100; n = int(SR * 0.5); r = np.random.default_rng(5); t = np.arange(n) / SR
X = np.fft.rfft(r.normal(size=n)); f = np.fft.rfftfreq(n, 1 / SR); X *= np.exp(-((f - 2600) / 1300) ** 2)
s = np.fft.irfft(X, n); s = s / abs(s).max() * (0.55 + 0.45 * np.sin(2 * np.pi * 7 * t)) * np.minimum(1, t / 0.04) * np.minimum(1, (0.5 - t) / 0.12)
p = pathlib.Path(__file__).resolve().parent.parent / "public/sfx/marker.wav"; p.parent.mkdir(exist_ok=True)
w = wave.open(str(p), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((s * 0.8 * 32767).astype("<i2").tobytes()); w.close()
