"""Add the audience's hands to assets/orchestra.bin (run it again after samples.py). Every recording is CC0, from freesound.org:

  115921 Clapping, Small audience, far away (issalcake)   138114 Small Crowd Clapping 2 (snakebarney)   149465 clapping (Clagnut)
  181278 applause 29.1.11 (toiletrolltube)                221567 cheering and clapping crowd 2 (AlaskaRobotics)   76408 Clap (therabidfrog)

usage: python3 tools/applause.py folder [out-folder]
The folder holds the five-second excerpts as ESC-50 names them (3-138114-A-22.wav and so on). Voices and whistles are taken out, then short
pieces are laid over one another round a circle, so the loops have no seam: a full house, and a handful of people. The single claps are one person's.
"""
import json, os, struct, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from scipy import signal, ndimage
SR = 32000; rng = np.random.default_rng(5); src = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__)); BIN = os.path.join(here, '../assets/orchestra.bin')

def load(name):
    x, sr = sf.read(os.path.join(src, name + '-22.wav')); x = x if x.ndim == 1 else x.mean(1)
    on = np.flatnonzero(np.abs(x) > 1e-4); x = signal.resample_poly(x[on[0]:on[-1] + 1], SR // 100, sr // 100)
    return signal.sosfilt(signal.butter(2, 180, 'high', fs=SR, output='sos'), x)
def hands(x):
    """what's sudden stays, what's sung goes: a clap is a line across every pitch at once, a voice is a line along one"""
    _, _, S = signal.stft(x, SR, nperseg=1024, noverlap=768); M = np.abs(S); T = ndimage.median_filter(M, (1, 41)); C = ndimage.median_filter(M, (41, 1))
    _, y = signal.istft(S * (C**2 / (C**2 + T**2 + 1e-12)), SR, nperseg=1024, noverlap=768); return y[:len(x)]
def even(x):
    """no swells or fades: hold the level of each half second steady"""
    e = np.sqrt(ndimage.uniform_filter1d(x**2, int(.5 * SR), mode='nearest')); return x / np.maximum(e, e.max() * .15) * .1
def ring(sec, streams, lo, hi):
    """streams of pieces, cross-faded end to end round a circle"""
    n = int(sec * SR); out = np.zeros((n, 2))
    for clip, pan, gain, dark in streams:
        t = int(rng.integers(n)); end = t + n
        while t < end:
            rate = rng.uniform(lo, hi); want = min(rng.uniform(1.1, 2.2), (end - t) / SR + .25); m = int(want * rate * SR); i = int(rng.integers(max(1, len(clip) - m))); g = clip[i:i + m]
            g = np.interp(np.arange(0, len(g) - 1, rate), np.arange(len(g)), g); f = min(int(.22 * SR), len(g) // 2); w = np.ones(len(g)); r = np.sin(np.linspace(0, np.pi / 2, f)); w[:f] = r; w[-f:] = r[::-1]
            if dark: g = signal.sosfilt(signal.butter(1, dark, fs=SR, output='sos'), g)
            at = (t + np.arange(len(g))) % n; a = (pan + 1) * np.pi / 4; out[at, 0] += g * w * gain * np.cos(a); out[at, 1] += g * w * gain * np.sin(a); t += len(g) - f
    return out
def mp3(x, kbps, pad=.12):
    if x.ndim > 1: p = int(pad * SR); x = np.concatenate([x[-p:], x, x[:p]])  # the encoder smudges both ends, so the loop points sit inside them
    with tempfile.TemporaryDirectory() as d:
        sf.write(d + '/a.wav', x, SR, subtype='PCM_16'); subprocess.run(['ffmpeg', '-v', 'error', '-i', d + '/a.wav', '-b:a', f'{kbps}k', '-map_metadata', '-1', d + '/a.mp3'], check=True); return open(d + '/a.mp3', 'rb').read()
def level(x, rms): x = x * rms / np.sqrt((x**2).mean()); return np.tanh(x / .8) * .8

near = [even(hands(load(n))) for n in ('3-149465-A', '3-138114-A')]; far = [even(hands(load(n))) for n in ('1-115921-A', '3-181278-A', '5-221567-A')]
house = ring(11, [(near[i % 2], rng.uniform(-.9, .9), .8, [None, 5200, 3600][i % 3]) for i in range(9)] + [(far[i % 3], rng.uniform(-1, 1), .6, 4200) for i in range(5)], .92, 1.08)
few = ring(9, [(near[0], -.35, 1, None), (near[1], .4, .55, 6000)], .97, 1.03)
claps = []
for name, at in [('2-76408-A', 3.92), ('2-76408-C', 4.15), ('2-76408-C', 4.51), ('2-76408-D', 2.67), ('2-76408-D', 4.24)]:
    x = load(name); c = int(at * SR); c = c - 1600 + int(np.argmax(np.abs(x[c - 1600:c + 1600]))); g = x[c - int(.004 * SR):c + int(.26 * SR)].copy(); g[:64] *= np.linspace(0, 1, 64); k = int(.12 * SR); g[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))**2; claps.append(g / np.abs(g).max() * .6)
house, few = level(house, .14), level(few, .09)
add = [('house', mp3(house, 96)), ('few', mp3(few, 80))] + [(f'clap{i}', mp3(c, 56)) for i, c in enumerate(claps)]
raw = open(BIN, 'rb').read(); hl = struct.unpack('<I', raw[:4])[0]; index = json.loads(raw[4:4 + hl]); blob = raw[4 + hl:]
if 'hands' in index: blob = blob[:min(o for _, o, _ in index.pop('hands'))]
index['hands'] = []
for name, data in add: index['hands'].append([name, len(blob), len(data)]); blob += data
head = json.dumps(index, separators=(',', ':')).encode(); open(BIN, 'wb').write(struct.pack('<I', len(head)) + head + blob)
print({n: f'{len(d) / 1024:.0f} KB' for n, d in add}, 'total', len(blob) // 1024, 'KB')
if len(sys.argv) > 2: [sf.write(f'{sys.argv[2]}/{n}.wav', x, SR) for n, x in [('house', house), ('few', few), ('claps', np.concatenate([np.pad(c, (0, 6000)) for c in claps]))]]
