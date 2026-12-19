"""Жеңіл минимал фон музыка (код арқылы синтез). python3 tools/music.py <секунд>"""
import numpy as np, sys, wave, pathlib
SR = 44100
dur = float(sys.argv[1]) if len(sys.argv) > 1 else 70
bpm = 96; beat = 60 / bpm; bar = 4 * beat
n = int(SR * dur); t = np.arange(n) / SR
out = np.zeros((n, 2))
def note(f): return 440 * 2 ** ((f - 69) / 12)
chords = [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 55, 59]]  # Cmaj7 Am7 Fmaj7 G
rng = np.random.default_rng(3)
def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR); j = min(n, i + len(sig))
    if i >= n: return
    s = sig[: j - i] * gain
    out[i:j, 0] += s * (1 - pan) ; out[i:j, 1] += s * (1 + pan)
# pad
for b in range(int(dur / bar) + 1):
    ch = chords[b % 4]; L = bar + 0.6; tt = np.arange(int(L * SR)) / SR
    env = np.minimum(1, tt / 0.8) * np.minimum(1, (L - tt) / 0.6)
    sig = sum(np.sin(2 * np.pi * note(m) * tt * (1 + d)) for m in ch for d in (-0.002, 0.002)) / 8
    add(sig * env, b * bar, gain=0.10)
    # bass
    tt2 = np.arange(int(bar * SR)) / SR
    add(np.sin(2 * np.pi * note(ch[0] - 12) * tt2) * np.exp(-tt2 * 1.2), b * bar, gain=0.16)
    # pluck arpeggio (8ths)
    for k in range(8):
        m = ch[[0, 2, 1, 3, 2, 3, 1, 2][k]] + 12
        tt3 = np.arange(int(0.5 * SR)) / SR
        pl = (np.sin(2 * np.pi * note(m) * tt3) + 0.3 * np.sin(4 * np.pi * note(m) * tt3)) * np.exp(-tt3 * 9)
        add(pl, b * bar + k * beat / 2, pan=0.3 if k % 2 else -0.3, gain=0.05)
    # soft kick + hat
    for k in range(4):
        tk = np.arange(int(0.25 * SR)) / SR
        kick = np.sin(2 * np.pi * (50 + 90 * np.exp(-tk * 30)) * tk) * np.exp(-tk * 14)
        add(kick, b * bar + k * beat, gain=0.18)
        th = np.arange(int(0.05 * SR)) / SR
        hat = rng.standard_normal(len(th)) * np.exp(-th * 90)
        hat = np.diff(hat, prepend=0)
        add(hat, b * bar + k * beat + beat / 2, pan=0.2, gain=0.025)
fade = np.minimum(1, np.minimum(t / 1.5, (dur - t) / 2.5))[:, None]
out *= fade
out /= np.abs(out).max() / 0.8
pcm = (out * 32767).astype(np.int16)
p = pathlib.Path(__file__).resolve().parent.parent / "public" / "music.wav"
with wave.open(str(p), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(p, dur)
