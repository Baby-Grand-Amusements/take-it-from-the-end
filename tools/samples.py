"""Build assets/orchestra.bin from the VSCO 2 Community Edition (CC0) recordings.

usage: python3 tools/samples.py path/to/vsco-2-ce

Each note is trimmed to its attack, tuned (we measure the pitch, the file names use mixed octave
conventions), cut to length, levelled and packed as a small mono MP3.
"""
import json, os, re, struct, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
import parselmouth

root = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
pick = json.load(open(os.path.join(here, 'samples.json')))
# seconds kept, release-fade, kbps, lowest and highest expected midi note
SPEC = dict(vln=(3.6,.5,64,53,90), vlnT=(3.2,.4,64,53,90), vlnS=(.6,.15,56,53,95), vlnP=(.8,.3,56,53,95), vla=(3.4,.5,56,46,80),
  vc=(3.4,.5,56,34,70), vcT=(3.2,.4,56,34,70), vcP=(1.0,.4,48,34,70), cb=(1.3,.5,48,26,56), hn=(3.0,.5,56,34,78), tpS=(.6,.2,64,50,86),
  tp=(2.8,.4,64,50,86), tbS=(.6,.2,56,32,66), tb=(2.8,.4,56,32,66), tu=(.7,.2,48,24,60), flS=(.5,.15,56,58,98), fl=(2.6,.4,56,58,98),
  clS=(.5,.15,56,48,92), ob=(2.4,.4,56,56,92), bnS=(.6,.2,48,32,74), hp=(2.4,.9,56,22,104), gl=(1.8,.8,64,74,112), xy=(.6,.2,56,64,112),
  pn=(1.9,.8,64,24,100), ti=(2.2,.9,56,34,60), tiR=(3.6,.6,56,34,60))
PERC = dict(BDrumNewhit_v5='bd', BDrumNewhit_v7='bdL', **{'cymbal-crash1_ff':'crash','cymbal-crash1_mf':'crashS','susCymb1-cresc-Median':'swell',
  'susCymb1-cresc-Short':'swellS','Snare2-HitSN_v5_rr1':'sn','Snare2-HitSN_v5_rr2':'sn2','Snare2-HitSN_v9':'snL','Snare2-HitSN_v3':'snS',
  'Snare2-rollSN_v5':'snR','Tamb1-Hit':'tamb','Triangle3-Hit_':'tri','Triangle3-Roll':'triR','BellTree':'tree','gongHit':'gong',
  'Ratchet1':'ratchet','Sleighbells':'sleigh','TB_hit_C5':'bellC','TB_hit_G4':'bellG','Cowbell':'cow'})
NOTE = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def label(f):
    m = re.search(r'_([A-G])(#?)(\d)[_.]', f)
    return NOTE[m[1]] + (1 if m[2] else 0) if m else None

def measure(x, sr, lo, hi, pc):
    """fundamental in midi (float): autocorrelation, checked against the pitch class in the name"""
    a = x[int(.04*sr):int(.9*sr)]
    if len(a) < sr*.1: a = x
    f0 = parselmouth.Sound(a.astype(float), sr).to_pitch_ac(time_step=.02, pitch_floor=max(28, 440*2**((lo-70)/12)), pitch_ceiling=min(5000, 440*2**((hi-68)/12))).selected_array['frequency']
    f0 = f0[f0 > 0]
    m = 69 + 12*np.log2(np.median(f0)/440) if len(f0) else None
    return m

def load(path):
    x, sr = sf.read(path, always_2d=True)
    return x.mean(1), sr

def cut(x, sr, dur, fade):
    pk = np.abs(x).max(); on = np.argmax(np.abs(x) > pk*.03); on = max(0, on - int(.002*sr))
    x = x[on:on+int(dur*sr)].copy(); n = min(len(x), int(fade*sr))
    x[-n:] *= np.cos(np.linspace(0, np.pi/2, n))**2
    x[:32] *= np.linspace(0, 1, min(32, len(x)))
    return x

def mp3(x, sr, kbps):
    with tempfile.TemporaryDirectory() as d:
        sf.write(d+'/a.wav', x, sr, subtype='PCM_16')
        subprocess.run(['ffmpeg','-v','error','-i',d+'/a.wav','-ac','1','-ar','32000','-b:a',f'{kbps}k','-map_metadata','-1',d+'/a.mp3'], check=True)
        return open(d+'/a.mp3','rb').read()

def job(a):
    inst, rel = a; f = rel.rsplit('/',1)[1]; x, sr = load(os.path.join(root, rel))
    if inst == 'perc':
        name = next((v for k, v in PERC.items() if f.startswith(k)), None)
        if not name: return None
        long = name in ('swell','crash','gong','snR','triR','tree','bellC','bellG')
        x = cut(x, sr, dict(swell=3.2,swellS=1.6,crash=3.2,crashS=2,gong=3.6,snR=3.4,triR=1.6,tree=2.6,bellC=3,bellG=3,bd=1,bdL=1.4,ratchet=1).get(name,.6), .8 if long else .25)
        x /= np.abs(x).max()/.9
        return ('perc', name, 0, mp3(x, sr, 64), '')
    dur, fade, kb, lo, hi = SPEC[inst]
    x = cut(x, sr, dur, fade); pc = label(f); m = measure(x, sr, lo, hi, pc); note = ''
    if inst == 'pn': m = 21 + 2*int(f[-7:-4])  # the piano's files are numbered by key
    if m is None: return ('skip', inst, f, b'', 'no pitch')
    if pc is not None:
        off = (m - pc + 6) % 12 - 6
        if abs(off) > .6: note = f'{f}: measured {m:.2f}, name says pc {pc}'
    # level by loudness of the first half second, not by peak
    r = np.sqrt(np.mean(x[:int(.5*sr)]**2)); g = min(.16/r, .95/np.abs(x).max()); x = x*g
    return (inst, f, round(float(m),2), mp3(x, sr, kb), note)

jobs = [(k, r) for k, v in pick.items() for r in v]
with ThreadPoolExecutor(8) as ex: res = [r for r in ex.map(job, jobs) if r]
index, blob = {}, b''
for inst, name, m, data, note in sorted((r for r in res if r[0] != 'skip'), key=lambda r: (r[0], r[2] if r[0] != 'perc' else 0, r[1])):
    if note: print('CHECK', note)
    index.setdefault(inst, []).append([name if inst == 'perc' else m, len(blob), len(data)]); blob += data
for r in res:
    if r[0] == 'skip': print('SKIP', r)
head = json.dumps(index, separators=(',',':')).encode()
open(os.path.join(here, '../assets/orchestra.bin'), 'wb').write(struct.pack('<I', len(head)) + head + blob)
# where each swell peaks, so it can be timed to land on the beat
for r in res:
    if r[0]=='perc' and r[1] in ('swell','swellS','snR'):
        import io; x,sr=sf.read(io.BytesIO(r[3])); e=np.convolve(x**2,np.ones(sr//20),'same'); print(r[1],'peak at',round(float(np.argmax(e)/sr),2),'of',round(len(x)/sr,2))
print(len(blob)//1024, 'KB', {k: ([round(v[0],1) for v in vs] if k != 'perc' else [v[0] for v in vs]) for k, vs in index.items()})
