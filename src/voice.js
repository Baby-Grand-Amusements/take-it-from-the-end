// A small singing voice. Phonemes in, samples out: a band-limited glottal wave through a cascade of
// formant filters, with noise for the consonants (after Klatt, 1980). No recordings of anyone.

export const FS = 24000;
const V = { // vowel: [F1, F2, F3] or a pair of targets to glide between
  IY: [285, 2250, 2950], IH: [400, 1950, 2550], EH: [540, 1800, 2480], AE: [680, 1680, 2420], AA: [740, 1120, 2450], AO: [580, 860, 2420],
  UH: [450, 1050, 2250], UW: [320, 900, 2250], AH: [640, 1200, 2400], ER: [490, 1340, 1720], AX: [510, 1450, 2450],
  EY: [500, 1880, 2520, 320, 2180, 2800], AY: [740, 1180, 2430, 350, 2050, 2650], AW: [740, 1240, 2430, 400, 880, 2300],
  OW: [520, 920, 2350, 360, 800, 2250], OY: [570, 860, 2400, 350, 2000, 2600],
};
// consonants: dur, [F1 F2 F3], voicing, aspiration, frication, noise centre, noise width, stop?
const C = {
  M: [.055, [260, 1080, 2200], .42], N: [.05, [260, 1620, 2550], .42], NG: [.055, [270, 1950, 2600], .4],
  L: [.05, [370, 1080, 2750], .72], R: [.052, [340, 1180, 1620], .72], W: [.05, [300, 680, 2250], .62], Y: [.045, [280, 2200, 2950], .62],
  V: [.05, [270, 1150, 2300], .4, 0, .07, 5200, 5000], DH: [.036, [290, 1450, 2600], .42, 0, .05, 5600, 4500], Z: [.055, [270, 1650, 2600], .36, 0, .17, 7200, 2400], ZH: [.06, [270, 1800, 2500], .34, 0, .26, 3200, 1600],
  F: [.075, [330, 1150, 2300], 0, .02, .13, 5200, 5600], TH: [.07, [330, 1450, 2600], 0, .02, .11, 5800, 4500], S: [.078, [330, 1650, 2600], 0, 0, .27, 7000, 2200], SH: [.076, [330, 1800, 2500], 0, 0, .32, 3000, 1500],
  HH: [.05, null, 0, .5],
  P: [.062, [300, 850, 2200], 0, .22, .3, 1100, 1300, 1], T: [.06, [320, 1720, 2650], 0, .18, .5, 4600, 2600, 1], K: [.064, [310, 1900, 2350], 0, .22, .46, 1950, 900, 1],
  B: [.05, [280, 850, 2200], .16, 0, .16, 900, 1200, 1], D: [.045, [280, 1720, 2650], .16, 0, .24, 4000, 2600, 1], G: [.052, [280, 1900, 2350], .16, 0, .24, 1900, 900, 1],
  CH: [.092, [320, 1800, 2500], 0, .05, .5, 3100, 1500, 2], JH: [.075, [290, 1800, 2500], .16, 0, .32, 3000, 1500, 2],
};
const isV = (p) => V[p.replace(/\d/, '')] !== undefined && /\d/.test(p);

// one cycle of glottal flow derivative, as tables limited to H harmonics so nothing aliases
const TN = 2048, TABLES = [];
function tables() {
  if (TABLES.length) return TABLES;
  const raw = new Float64Array(TN), To = .62, Tp = .42; let prev = 0;
  for (let i = 0; i <= TN; i++) {
    const x = (i % TN) / TN; const g = x < Tp ? .5 * (1 - Math.cos(Math.PI * x / Tp)) : x < To ? Math.cos(Math.PI / 2 * (x - Tp) / (To - Tp)) : 0;
    if (i) raw[i - 1] = g - prev; prev = g;
  }
  const HM = 128, re = [], im = [];
  for (let h = 1; h <= HM; h++) { let a = 0, b = 0; for (let i = 0; i < TN; i++) { const w = 2 * Math.PI * h * i / TN; a += raw[i] * Math.cos(w); b += raw[i] * Math.sin(w); } re.push(a / TN * 2); im.push(b / TN * 2); }
  for (let H = 6; ; H = Math.min(HM, Math.round(H * 1.5))) {
    const t = new Float32Array(TN + 1);
    for (let i = 0; i < TN; i++) { let s = 0; for (let h = 1; h <= H; h++) { const w = 2 * Math.PI * h * i / TN, e = Math.cos(Math.PI / 2 * Math.max(0, h / H - .7) / .3); s += (re[h - 1] * Math.cos(w) + im[h - 1] * Math.sin(w)) * e; } t[i] = s; }
    t[TN] = t[0]; TABLES.push({ H, t }); if (H === HM) break;
  }
  return TABLES;
}

/** sing: syl = [{p:'B EH1 L', t:seconds of the vowel, end:seconds, midi}], v = voice settings.
 *  returns {data, lead, mouth}: `lead` seconds of consonant before t=0, mouth = [[t, open, wide], ...] */
export function sing(syl, v) {
  const tb = tables(), tract = v.tract ?? 1, speed = v.speed ?? 1, segs = [], mouth = [];
  // lay the consonants out around each vowel
  const parts = syl.map((s) => {
    const ph = s.p.split(' '), k = ph.findIndex(isV);
    return { on: ph.slice(0, k), v: ph[k], off: ph.slice(k + 1), ...s };
  });
  const dur = (list) => list.map((p, i) => C[p][0] * speed * (list.length > 1 ? .78 : 1));
  parts.forEach((s, i) => { s.dOn = dur(s.on); s.dOff = dur(s.off); });
  parts.forEach((s, i) => {
    const nx = parts[i + 1], room = (nx ? nx.t : s.end) - s.t, tail = s.dOff.reduce((a, b) => a + b, 0) + (nx && nx.t - s.end < .02 ? nx.dOn.reduce((a, b) => a + b, 0) : 0);
    const k = Math.min(1, room * .56 / (tail || 1)); s.dOff = s.dOff.map((d) => d * k); if (nx) nx.dOn = nx.dOn.map((d) => d * k);
  });
  const lead = parts[0].dOn.reduce((a, b) => a + b, 0) + .02;
  parts.forEach((s, i) => {
    const nx = parts[i + 1]; let t = s.t - s.dOn.reduce((a, b) => a + b, 0);
    const key = s.v.replace(/\d/, ''), f = V[s.v === 'AH0' ? 'AX' : key], open = Math.min(1, (f[0] - 220) / 480), wide = (f[1] - 700) / 1600;
    s.on.forEach((p, j) => { segs.push({ c: C[p], t0: t, t1: t + s.dOn[j], next: f, midi: s.midi }); mouth.push([t, /^[MBP]$/.test(p) ? 0 : .22, .4]); t += s.dOn[j]; });
    const nextOn = nx && nx.t - s.end < .02 ? nx.t - nx.dOn.reduce((a, b) => a + b, 0) : s.end;
    const vEnd = nextOn - s.dOff.reduce((a, b) => a + b, 0);
    segs.push({ v: f, t0: s.t, t1: vEnd, midi: s.midi, long: vEnd - s.t, w: s.w ?? 1 }); mouth.push([s.t, .3 + .7 * open, wide]);
    if (f.length > 3 && vEnd - s.t > .1) mouth.push([s.t + (vEnd - s.t) * .6, .3 + .5 * Math.min(1, (f[3] - 220) / 480), (f[4] - 700) / 1600]);
    t = vEnd;
    s.off.forEach((p, j) => { segs.push({ c: C[p], t0: t, t1: t + s.dOff[j], next: f, midi: s.midi, coda: 1 }); mouth.push([t, /^[MBP]$/.test(p) ? 0 : .2, .4]); t += s.dOff[j]; });
    if (!nx || nx.t - s.end >= .02) mouth.push([t, 0, .4]);
  });
  const end = segs.at(-1).t1 + .12, N = Math.ceil((end + lead) * FS), out = new Float32Array(N);
  // running state
  const F = [500, 1500, 2500], T = [500, 1500, 2500]; let av = 0, ah = 0, af = 0, nf = 5000, nw = 2000, lf = Math.log2(440 * 2 ** ((parts[0].midi - 69) / 12)), phase = 0, si = 0, seed = v.seed ?? 7, vib = 0, drift = 0, bright = 0;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };
  const Y = new Float64Array(16), CO = new Float64Array(15), HOP = 48; let nA = 0, nB = 0, nC = 0, n1 = 0, n2 = 0, f0 = 200, tab = tb[0].t, lp = 0, hum = 0;
  const reson = (i, f, bw) => { const r = Math.exp(-Math.PI * bw / FS), c = -r * r, b = 2 * r * Math.cos(2 * Math.PI * f / FS); CO[i * 3] = 1 - b - c; CO[i * 3 + 1] = b; CO[i * 3 + 2] = c; };
  const ring = v.ring ?? 0, kF = 1 - Math.exp(-HOP / FS / (v.slur ?? .013)), kA = 1 - Math.exp(-HOP / FS / .006), kP = 1 - Math.exp(-HOP / FS / (v.glide ?? .02));
  for (let n = 0; n < N; n++) {
    if (n % HOP === 0) {
      const t = n / FS - lead; while (si < segs.length - 1 && t >= segs[si + 1].t0) si++;
      const s = segs[si], inside = t >= s.t0 && t < s.t1; let tv = 0, th = 0, tf = 0, note = s.midi, scoop = 0, vd = 0, swell = 1;
      if (inside && s.v) {
        const u = (t - s.t0) / Math.max(.001, s.t1 - s.t0), g = s.v.length > 3 ? Math.min(1, Math.max(0, (u - (s.long > .5 ? .82 : .38)) / (s.long > .5 ? .16 : .5))) : 0;
        for (let k = 0; k < 3; k++) T[k] = s.v[k] + (g ? ((s.v[k + 3] ?? s.v[k]) - s.v[k]) * g : 0);
        tv = s.w; th = v.breath ?? .03; const age = t - s.t0; vd = Math.min(1, Math.max(0, (age - .14) / .3)) * (v.vib ?? .3); scoop = -(v.scoop ?? .5) * Math.exp(-age / .035);
        if (s.long > 1) swell = .72 + .5 * Math.min(1, age / (s.long * .7));
      } else if (inside && s.c) {
        const [d, f, vo, asp = 0, fr = 0, c, w, stop] = s.c, tgt = f ?? s.next, u = (t - s.t0) / (s.t1 - s.t0);
        for (let k = 0; k < 3; k++) T[k] = f ? tgt[k] : tgt[k];
        if (c) { nf = c; nw = w; }
        if (stop) { const rel = stop === 2 ? .42 : .6; tv = vo * (u < rel ? 1 : 1.6); if (u >= rel) { tf = fr * (stop === 2 ? 1 : Math.exp(-(u - rel) * 5)); th = asp; } else av *= .8; }
        else { tv = vo; th = asp; tf = fr; }
        if (s.coda && stop) tf *= .55;
      }
      for (let k = 0; k < 3; k++) F[k] += (T[k] - F[k]) * kF * (s.c?.[7] ? 1.6 : 1);
      av += (tv * swell - av) * kA; ah += (th - ah) * kA; af += (tf - af) * kA * 1.6;
      drift += (rnd() * .16 - drift) * .02; vib += 2 * Math.PI * (v.rate ?? 5.6) * HOP / FS * (1 + drift);
      const m = note + scoop + vd * Math.sin(vib) + drift * (v.wander ?? .5); lf += (Math.log2(440 * 2 ** ((m - 69) / 12)) - lf) * kP; f0 = 2 ** lf;
      const maxH = (FS * .46) / f0; tab = tb[0].t; for (const x of tb) if (x.H <= maxH) tab = x.t;
      const hi = f0 > 330 ? Math.min(1, (f0 - 330) / 300) : 0;
      const f1 = Math.max(F[0] * tract, f0 * 1.03), f2 = Math.max(F[1] * tract, f1 + 180), f3 = Math.max(F[2] * tract * (1 - .04 * ring), f2 + 220);
      reson(0, f1, 70 + 60 * hi); reson(1, f2, 95 + 60 * hi); reson(2, f3, 140 - 40 * ring); reson(3, (ring ? 2950 : 3500) * tract, 200 - 60 * ring); reson(4, (ring ? 3400 : 4400) * tract, 280 - 60 * ring);
      { const f = Math.min(FS * .46, nf), r = Math.exp(-Math.PI * nw / FS); nC = -r * r; nB = 2 * r * Math.cos(2 * Math.PI * f / FS); nA = (1 - r) * 1.4; }
    }
    phase += f0 / FS; if (phase >= 1) phase -= 1;
    const x = phase * TN, i = x | 0, g = tab[i] + (tab[i + 1] - tab[i]) * (x - i), w = rnd();
    lp += (w - lp) * .55; // softer breath
    let s = g * av * 90 + lp * ah * (.12 + .28 * (phase < .6 ? 1 : .3));
    for (let k = 0; k < 5; k++) { const a = k * 3, b = k * 2, y = CO[a] * s + CO[a + 1] * Y[b] + CO[a + 2] * Y[b + 1]; Y[b + 1] = Y[b]; Y[b] = y; s = y; }
    const q = nA * w * af + nB * n1 + nC * n2; const bp = q - n2; n2 = n1; n1 = q;
    out[n] = s + bp * .8;
  }
  // level
  let e = 0, c = 0; for (let n = 0; n < N; n += 3) { const a = out[n] * out[n]; if (a > 1e-6) { e += a; c++; } }
  const g = .16 / Math.sqrt(e / (c || 1)); for (let n = 0; n < N; n++) { const x = out[n] * g; out[n] = Math.tanh(x * 1.1) / 1.1; }
  return { data: out, lead, mouth };
}

export const VOICES = {
  crake: { oct: -24, tract: .9, ring: .7, vib: .32, rate: 5.1, scoop: .8, glide: .026, breath: .03, seed: 11, gain: 1.25 },
  captain: { oct: -12, tract: .95, ring: .35, vib: .5, rate: 5.0, scoop: 1, glide: .03, breath: .1, wander: 1.4, seed: 23, gain: 1 },
  wilf: { oct: -12, tract: 1.04, ring: .5, vib: .26, rate: 5.8, scoop: .5, glide: .016, breath: .05, seed: 37, gain: .95 },
  bernard: { oct: -12, tract: .92, ring: .1, vib: .2, rate: 5.4, scoop: .9, glide: .02, breath: .06, seed: 41, gain: 1.1, muffle: 2100 },
  len: { oct: -12, tract: 1.0, ring: 0, vib: .12, rate: 5.2, scoop: .7, glide: .022, breath: .12, seed: 53, gain: 1.2, muffle: 1100 },
  flo: { oct: 0, tract: 1.13, ring: .4, vib: .85, rate: 5.9, scoop: 1.2, glide: .024, breath: .03, seed: 61, gain: .85 },
  tibbs: { oct: 0, tract: 1.17, ring: 0, vib: .16, rate: 5.5, scoop: .3, glide: .018, breath: .14, seed: 71, gain: .85 },
  ghost: { oct: 0, tract: 1.15, ring: 0, vib: .5, rate: 4.2, scoop: 2.2, glide: .06, breath: .8, slur: .024, seed: 83, gain: .8, wet: 1 },
  maestro: { oct: -12, tract: .99, ring: .3, vib: .2, rate: 6.2, scoop: .2, glide: .012, breath: .04, seed: 97, gain: 1 },
};
