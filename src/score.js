// The number itself. Time is counted in eighth notes of 6/8, so a bar is 6 and a beat is 3.
// Each line of verse takes two bars: its four strong syllables fall on the beats, and the two weak
// ones before the first beat are a pickup into the line.

export const BAR = 6, LINE = 12;
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const n = (s) => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return PC[m[1]] + (m[2] === '#' ? 1 : m[2] ? -1 : 0) + 12 * (+m[3] + 1); };
const mel = (s) => s.trim().split(/[\s|]+/).map(n);
const chord = (s) => {
  const m = /^([A-G][#b]?)(.*)$/.exec(s), r = (PC[m[1][0]] + (m[1][1] === '#' ? 1 : m[1][1] ? 11 : 0)) % 12;
  const q = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], dim: [0, 3, 6, 9], sus: [0, 5, 7], '7sus': [0, 5, 7, 10], h: [0, 3, 6, 10] }[m[2]];
  return { r, q, s };
};
const bassNote = (c, lo = 36, k = 0) => { const pc = (c.r + (k ? 7 : 0)) % 12; let m = pc; while (m < lo) m += 12; return m; };
// close voicing whose middle sits near `mid`
const voicing = (c, mid = 62, count = 3) => {
  const pcs = c.q.length > 3 && count === 3 ? [c.q[1], c.q[2], c.q[3]] : c.q.slice(0, count), out = pcs.map((q) => { let m = (c.r + q) % 12; while (m < mid - 6) m += 12; return m; });
  return out.sort((a, b) => a - b);
};

// ---- melodies: 12 slots a line, written w w S | w w S | w w S | w w S ----
const S = {
  intro: {
    ch: ['C G C G', 'G7 C G7 C'], style: 'galop', dbl: ['vln', 'flS'],
    mel: [mel('G4 G4 C5|G4 G4 D5|G4 G4 E5|F5 E5 D5'), mel('D5 E5 F5|F5 F5 E5|E5 E5 D5|D5 D5 C5')],
  },
  murderer: {
    lead: { ch: ['Gm Gm D7 D7', 'Gm Cm Gm D7'], style: 'sneak', dbl: ['bnS', 'clS'], mel: [mel('D4 D4 G4|G4 A4 Bb4|Bb4 Bb4 A4|G4 G4 F#4'), mel('D4 D4 G4|A4 Bb4 C5|C5 C5 Bb4|A4 A4 D5')] },
    roll: { ch: 'D7', ask: mel('F#4 A4 C5') },
    say: { ch: ['Gm Gm Cm D7', 'Gm Eb D7 Gm'], style: 'oompah', dbl: ['clS', 'vlnP'], mel: [mel('A4 A4 D5|D5 C5 Bb4|Bb4 Bb4 C5|C5 Bb4 A4'), mel('A4 A4 Bb4|Bb4 A4 G4|G4 G4 A4|F#4 F#4 G4')] },
    tag: { ch: ['Gm D7 Gm Bb7'], style: 'march', dbl: ['tpS', 'flS'], mel: [mel('D4 D4 G4|G4 G4 A4|A4 A4 Bb4|Bb4 C5 D5')] },
  },
  heir: {
    lead: { ch: ['Eb Ab Bb7 Eb', 'Cm F7 Bb Bb7'], style: 'march', dbl: ['tp', 'clS'], mel: [mel('Bb4 Bb4 Eb5|Eb5 D5 C5|C5 C5 D5|Bb4 Ab4 G4'), mel('G4 G4 C5|C5 D5 Eb5|Eb5 Eb5 D5|C5 D5 F5')] },
    roll: { ch: 'Bb7', ask: mel('D5 F5 Ab4') },
    say: { ch: ['Eb Eb Ab Eb', 'Ab Ab Bb7 Eb'], style: 'oompah', dbl: ['tpS', 'flS'], mel: [mel('Bb4 Bb4 Eb5|D5 C5 Bb4|Bb4 C5 Ab4|Ab4 Bb4 G4'), mel('G4 G4 Ab4|Ab4 Bb4 C5|Bb4 C5 D5|D5 D5 Eb5')] },
    tag: { ch: ['Eb Eb Bb7 Eb7'], style: 'march', dbl: ['tp', 'hn'], mel: [mel('Eb4 Eb4 G4|G4 G4 Bb4|Bb4 Bb4 D5|D5 D5 Db5')] },
  },
  lover: {
    lead: { ch: ['Ab Fm Db Eb7', 'Ab Db Bbm7 Eb7'], style: 'lyric', dbl: ['ob', 'vln'], mel: [mel('Eb4 Eb4 C5|Bb4 Ab4 Ab4|Ab4 Bb4 Db5|C5 C5 Bb4'), mel('Eb4 Eb4 C5|C5 Db5 F5|F5 Eb5 Db5|C5 C5 Bb4')] },
    roll: { ch: 'Eb7', ask: mel('G4 Bb4 Db5'), soft: 1 },
    say: { ch: ['Ab Fm Db Eb7', 'Ab Db Eb7 Ab'], style: 'lyric', dbl: ['vln', 'fl'], mel: [mel('Eb4 Eb4 C5|C5 Bb4 Ab4|Bb4 C5 Db5|Db5 C5 Bb4'), mel('Eb4 Eb4 Eb5|Eb5 Eb5 F5|Db5 C5 Bb4|G4 G4 Ab4')] },
    tag: { ch: ['Ab Db C7 C7'], style: 'galop', dbl: ['clS', 'vlnP'], mel: [mel('Ab4 Ab4 C5|C5 C5 Db5|Db5 Db5 E5|E5 E5 G5')] },
  },
  beloved: {
    lead: { ch: ['F Dm Gm C7', 'F Bb Gm7 C7'], style: 'lyric', dbl: ['fl', 'vln'], mel: [mel('C4 C4 A4|A4 G4 F4|F4 G4 Bb4|A4 A4 G4'), mel('C4 C4 C5|C5 D5 D5|D5 C5 Bb4|A4 A4 G4')] },
    roll: { ch: 'C7', ask: mel('E4 G4 Bb4'), soft: 1 },
    say: { ch: ['F Bb F C7', 'F Gm C7 F'], style: 'lyric', dbl: ['vln', 'ob'], mel: [mel('C5 C5 F5|E5 D5 D5|D5 C5 C5|Bb4 A4 G4'), mel('G4 G4 A4|A4 Bb4 D5|C5 Bb4 G4|E4 G4 F4')] },
    tag: { ch: ['F Bb G7 G7'], style: 'galop', dbl: ['gl', 'tpS'], mel: [mel('C4 C4 A4|A4 A4 Bb4|Bb4 Bb4 B4|B4 B4 D5')] },
  },
  doomed: {
    lead: { ch: ['Cm Ab Fm G7', 'G7 Dh Cm G7'], style: 'gallop', dbl: ['vlnS', 'tbS'], mel: [mel('G4 G4 C5|C5 D5 Eb5|Eb5 D5 C5|C5 C5 B4'), mel('G4 G4 D5|D5 Eb5 F5|F5 F5 Eb5|Eb5 Eb5 D5')] },
    roll: { ch: 'G7', ask: mel('B4 D5 F5') },
    say: { ch: ['Cm Ab Fm G7', 'Cm Fm G7 C'], style: 'sneak', dbl: ['xy', 'bnS'], mel: [mel('D5 D5 Eb5|D5 C5 C5|C5 Bb4 Ab4|Ab4 Ab4 G4'), mel('G4 G4 Eb5|D5 D5 C5|C5 C5 B4|B4 B4 C5')] },
    tag: { ch: ['C F D7 G7'], style: 'march', dbl: ['tb', 'clS'], mel: [mel('C5 C5 C5|C5 C5 A4|A4 B4 C5|C5 C5 B4')] },
  },
  last: {
    lead: { ch: ['C Em F C', 'Am Em Dm7 G7'], style: 'hymn', dbl: ['fl', 'vla'], mel: [mel('C4 D4 E4|E4 F4 G4|G4 G4 A4|A4 B4 G4'), mel('G4 G4 C5|C5 C5 B4|B4 B4 A4|A4 A4 G4')] },
    roll: { ch: 'G7sus', quiet: 1 },
    say: { ch: ['C Am F G', 'C F G7 C'], style: 'hymn', dbl: ['vln', 'hn'], mel: [mel('G4 G4 E5|D5 C5 C5|C5 B4 A4|A4 C5 D5'), mel('E5 E5 E5|E5 E5 F5|F5 E5 D5|D5 D5 G5')] },
  },
  outro: {
    ch: ['C G C G', 'G7 C G7 C', 'F F G G', 'C F G C'], style: 'galop', dbl: ['vln', 'tp'],
    mel: [mel('G4 G4 C5|G4 G4 D5|G4 G4 E5|F5 E5 D5'), mel('D5 E5 F5|F5 F5 E5|E5 E5 D5|D5 D5 C5'), mel('F4 G4 A4|A4 B4 C5|G4 A4 B4|B4 C5 D5'), mel('E4 F4 G4|G4 G4 A4|A4 A4 B4|B4 B4 C5')],
  },
};
export const SONG = S;

// ---- the band. `layer` is how many happy cast members it takes before that player turns up. ----
const LAYER = { pn: 0, cb: 0, sn: 0, cym: 0, vlnP: 1, vcP: 1, vlnS: 1, clS: 2, bnS: 2, flS: 2, ob: 2, fl: 2, tpS: 3, tbS: 3, tu: 3, hn: 3, tp: 3, tb: 3, vln: 4, vla: 4, vc: 4, vlnT: 1, vcT: 1, hp: 5, gl: 5, xy: 2, ti: 0, tiR: 0, perc: 0 };
class Part {
  constructor() { this.ev = []; }
  add(t, d, inst, midi, vel = .7, layer = LAYER[inst] ?? 0) { if (Array.isArray(midi)) midi.forEach((m) => this.add(t, d, inst, m, vel, layer)); else this.ev.push({ t, d, inst, midi, vel, layer }); return this; }
  hit(t, name, vel = .7, layer = 0) { this.ev.push({ t, d: 1, inst: 'perc', name, vel, layer }); return this; }
}

const STYLES = {
  galop(P, t, c, k, last) {
    P.add(t, 1, 'cb', bassNote(c, 28, k % 2), .8).add(t, .8, 'tu', bassNote(c, 36, k % 2), .55).add(t, .9, 'pn', bassNote(c, 36, k % 2), .7);
    const v = voicing(c, 62); for (const o of [1, 2]) { P.add(t + o, .5, 'pn', v, .42).add(t + o, .4, 'vlnP', v.slice(1), .5).add(t + o, .4, 'hn', v.slice(0, 2), .3).add(t + o, .4, 'clS', v[2], .3); P.hit(t + o, 'snS', .22, 1); }
    P.add(t, 3, 'vla', v[1] - 0, .32).add(t, 3, 'vc', bassNote(c, 43), .38);
    if (k % 2 === 0) P.hit(t, 'bd', .5); else P.hit(t, 'tamb', .3, 2);
  },
  oompah(P, t, c, k) {
    P.add(t, 1, 'cb', bassNote(c, 28, k % 2), .8).add(t, .8, 'bnS', bassNote(c, 36, k % 2), .6).add(t, .9, 'pn', bassNote(c, 36, k % 2), .62);
    const v = voicing(c, 62); for (const o of [1, 2]) P.add(t + o, .4, 'pn', v, .36).add(t + o, .4, 'vlnP', v.slice(1), .45).add(t + o, .4, 'vcP', v[0] - 12, .35);
    P.add(t, 2.8, 'hn', v[0], .24).add(t, 2.9, 'vla', v[1], .26);
  },
  sneak(P, t, c, k) {
    const b = bassNote(c, 40), v = voicing(c, 60);
    P.add(t, 1, 'cb', b - 12, .8).add(t, .7, 'vcP', b, .7).add(t + 1.5, .5, 'vcP', b + 7 > 52 ? b - 5 : b + 7, .4).add(t + 2, .5, 'vcP', b + 12 > 56 ? b : b + 12, .45).add(t, .8, 'pn', b, .5).add(t + 2, .4, 'pn', b + (c.q[1]) + 12, .25);
    P.add(t + 1, .4, 'vlnP', v, .3).add(t, .6, 'bnS', b, .45); if (k % 2) P.hit(t + 1.5, 'snS', .16);
  },
  march(P, t, c, k) {
    const v = voicing(c, 62), b = bassNote(c, 36, k % 2);
    P.add(t, 1, 'cb', bassNote(c, 28, k % 2), .85).add(t, .9, 'pn', [b, ...v], .55).add(t + 2, .4, 'pn', v, .34).add(t, .8, 'tbS', bassNote(c, 43), .5).add(t, .7, 'tpS', v.slice(1), .42).add(t + 2, .4, 'tpS', v.slice(1), .26).add(t, .8, 'tu', b, .5).add(t, 2.6, 'vla', v[1], .3).add(t, 2.6, 'vc', bassNote(c, 43), .4).add(t, .5, 'vlnS', v[2], .4).add(t + 2, .4, 'vlnS', v[2], .3);
    P.hit(t, 'sn', .3).hit(t + 1, 'snS', .2).hit(t + 1.5, 'snS', .2).hit(t + 2, 'snS', .26); if (k % 2 === 0) P.hit(t, 'bd', .55);
  },
  lyric(P, t, c, k) {
    const v = voicing(c, 64), b = bassNote(c, 40), arp = [b, v[0] - 0, v[1], v[2], v[1] + 0, v[2]];
    [0, .5, 1, 1.5, 2, 2.5].forEach((o, i) => P.add(t + o, 1.6, 'hp', arp[i], i ? .34 : .5)); [0, 1, 2].forEach((o, i) => P.add(t + o, 1.4, 'pn', [b, v[1], v[2]][i], i ? .3 : .46));
    P.add(t, 1.6, 'cb', b - 12, .6).add(t, 3, 'vc', b < 45 ? b + 12 : b, .42).add(t, 3, 'vla', [v[0], v[1]], .3).add(t, 1.4, 'vcP', b, .3); if (k % 4 === 0) P.hit(t, 'tri', .22, 5);
  },
  gallop(P, t, c, k) {
    const v = voicing(c, 64), b = bassNote(c, 36);
    P.add(t, .8, 'cb', b - 12 < 28 ? b : b - 12, .9).add(t, .9, 'pn', [b, b + 12], .62).add(t, .8, 'tbS', b + 12 > 50 ? b : b + 12, .5).add(t, .7, 'tu', b, .5);
    for (const o of [0, 1, 1.5, 2, 2.5]) P.add(t + o, .4, 'vlnS', v.slice(1), o ? .3 : .5); for (const o of [1, 2]) P.add(t + o, .4, 'pn', v, .32);
    P.hit(t, 'bd', .6).hit(t + 1, 'snS', .22).hit(t + 2, 'snS', .3); if (k % 2 === 0) P.add(t, 1, 'ti', b, .5);
  },
  hymn(P, t, c, k) {
    const v = voicing(c, 62), b = bassNote(c, 36);
    P.add(t, 3, 'vc', b < 40 ? b + 12 : b, .46).add(t, 3, 'vla', [v[0], v[1]], .36).add(t, 3, 'vln', v[2], .3).add(t, 2, 'cb', b - 12 < 28 ? b : b - 12, .55).add(t, 3, 'hn', v[0], .22);
    [0, 1, 2].forEach((o, i) => P.add(t + o, 2, 'pn', [b, v[0], v[2]][i], i ? .22 : .42)); P.add(t, 3, 'hp', [b, v[0], v[1], v[2]][k % 4] + 12, .3);
  },
};
const OCT = { bnS: -24, tbS: -12, tb: -12, hn: -12, clS: 0, gl: 24, xy: 24, flS: 12, fl: 12, ob: 0, vln: 0, vlnS: 0, vlnP: 0, tp: 0, tpS: 0, vla: -12 };

function lines(P, sec, t0, text, verse, { voice, over = {} } = {}) {
  const st = over.style ?? sec.style;
  sec.ch.forEach((row, l) => row.split(' ').forEach((s, b) => STYLES[st](P, t0 + l * LINE + b * 3, chord(s), l * 4 + b)));
  // instruments shadow the tune
  text.forEach((ln, l) => (verse[ln] || []).forEach(([, s], i, a) => {
    const t = t0 + l * LINE + s - 2, d = (a[i + 1] ? a[i + 1][1] - s : 1.4), m = sec.mel[l][s];
    (over.dbl ?? sec.dbl).forEach((inst, k) => P.add(t, d * .95, inst, m + (OCT[inst] ?? 0), k ? .3 : .42));
    P.add(t, d * .9, 'pn', m, .34);
  }));
}
/** syllables with absolute eighth-times and pitches, for the singers */
export function tune(sec, t0, text, verse, hold = 1.6) {
  const out = [];
  text.forEach((ln, l) => verse[ln].forEach(([p, s, w]) => out.push({ p, t: t0 + l * LINE + s - 2, midi: sec.mel[l][s], line: l, word: w, strong: s % 3 === 2 })));
  out.forEach((x, i) => { x.end = out[i + 1] ? Math.min(out[i + 1].t, x.t + 3) : x.t + hold; });
  return out;
}

export const FORM = { lead: 24, roll: 24, say: 24, tag: 12, hold: 24, button: 9 };
/** where everything falls. opts.long adds the closing chorus. */
export function plan(opts = {}) {
  let t = opts.vamp ?? 12; const out = { vamp: 0, intro: t, cues: [] }; t += 24;
  for (let i = 0; i < 6; i++) { const c = { lead: t, roll: t + 24, hit: t + 48, tag: t + 72 }; out.cues.push(c); t += i < 5 ? 84 : 72; }
  out.hold = t - 3; out.after = t + 21; t = out.after;
  if (opts.long) { out.outro = t; t += 48; }
  out.button = t; out.end = t + FORM.button; return out;
}

export const parts = {
  vamp(t0, bars) { const P = new Part(); for (let b = 0; b < bars * 2; b++) STYLES.galop(P, t0 + b * 3, chord(['C', 'G7'][b % 2]), b); if (bars > 2) mel('G4 C5 E5 G5 E5 C5 D5 G4 B4 D5 F5 D5').forEach((m, i) => P.add(t0 + 12 + i, .6, 'flS', m + 12, .4).add(t0 + 12 + i, .6, 'pn', m + 12, .36)); P.hit(t0, 'snS', .3); return P.ev; },
  intro(t0, text, verse) { const P = new Part(); lines(P, S.intro, t0, text, verse); P.hit(t0, 'crashS', .4).hit(t0, 'bdL', .6); return P.ev; },
  lead(id, t0, text, verse) { const P = new Part(); lines(P, S[id].lead, t0, text, verse); return P.ev; },
  roll(id, t0, spb) {
    const P = new Part(), r = S[id].roll, c = chord(r.ch), v = voicing(c, 62, 4), b = bassNote(c, 36);
    if (r.quiet) { for (const [k, o] of [0, 6, 12, 18].entries()) P.add(t0 + o, 6, 'vln', n('G5') + (k % 2 ? 0 : 12), .2, 0).add(t0 + o, 4, 'pn', [n('G5'), n('C6'), n('D6'), n('G5')][k], .22).add(t0 + o, 4, 'hp', [n('G5'), n('C6'), n('D6'), n('G5')][k], .3); P.add(t0, 12, 'vc', b + 12, .2, 0).add(t0 + 12, 12, 'vc', b + 12, .2, 0); return P.ev; }
    const g = r.soft ? .62 : 1;
    for (const o of [0, 12]) { const f = (o ? 1 : .62) * g; P.add(t0 + o, 12, 'vlnT', [v[1] + 12 > 78 ? v[1] : v[1] + 12, v[3]], .4 * f, 0).add(t0 + o, 12, 'vcT', b + 12 > 55 ? b : b + 12, .5 * f, 0).add(t0 + o, 12, 'tiR', b, .55 * f); }
    // a line that climbs the chord, half a step at a time at the end
    const run = []; for (let o = 0; o < 24; o++) run.push(v[o % 3] + 12 * (o / 9 | 0) - (o / 9 | 0 ? 0 : 0)); run.forEach((m, o) => { P.add(t0 + o, .5, 'pn', Math.min(m, 92), .2 + .012 * o).add(t0 + o, .4, 'vlnS', Math.min(m, 86), .2 + .012 * o); if (o % 3 === 0) P.add(t0 + o, .5, 'xy', 91, r.soft ? .1 : .18, 0); });
    if (!r.soft) P.ev.push({ t: t0 + 12, d: 11.6, inst: 'perc', name: 'snR', vel: .5, layer: 0, swell: 1 }); else for (let o = 0; o < 24; o += 6) P.add(t0 + o, .8, 'ti', b, .42).add(t0 + o + 1, .8, 'ti', b, .3); // a heart
    P.ev.push({ t: t0 + 24 - 2.5 / spb, d: 4, inst: 'perc', name: 'swell', vel: .5 * g, layer: 0 });
    return P.ev;
  },
  say(id, t0, text, verse, who, spb) {
    const P = new Part(), s = S[id].say; lines(P, s, t0, text, verse);
    const c = chord(s.ch[0].split(' ')[0]), v = voicing(c, 64), b = bassNote(c, 36);
    if (id === 'last') { P.add(t0, 3, 'hp', [b, b + 12, v[0], v[1], v[2]], .4); return P.ev; }
    P.add(t0, 1.4, 'tb', [b + 12, v[0]], .6).add(t0, 1.2, 'tpS', v, .6).add(t0, 1.4, 'vlnS', [v[2], v[0] + 12], .7).add(t0, 1.6, 'pn', [b, b + 12, ...v], .8).add(t0, 2, 'ti', b, .8);
    P.hit(t0, id === 'lover' || id === 'beloved' ? 'crashS' : 'crash', .6).hit(t0, 'bdL', .8);
    if (id === 'heir') [0, .5, 1, 2].forEach((o, i) => P.add(t0 + o, .5, 'tpS', [n('Bb4'), n('Bb4'), n('Eb5'), n('G5')][i], .5, 0));
    if (id === 'lover' || id === 'beloved') { P.hit(t0, 'tree', .5); for (let i = 0; i < 12; i++) P.add(t0 + i * .22, 3, 'hp', v[i % 3] + 12 * (i / 3 | 0) - 12, .3 + i * .012, 0); }
    if (id === 'beloved') P.hit(t0, 'bellC', .4).hit(t0 + 12, 'bellG', .3);
    if (id === 'doomed') { const r = [24, 25, 28, 30, 33, 35, 37, 42, 43, 46, 49, 54]; r.forEach((m, i) => P.add(t0 + i * .05, 5, 'pn', m + 9, .95).add(t0 + i * .04, 5, 'pn', m + 30, .6)); [0, .7, 1.1, 1.9, 2.4, 3.2].forEach((o, i) => P.add(t0 + 1 + o, 2, 'pn', [71, 58, 83, 66, 90, 47][i], .5 - i * .06)); P.hit(t0, 'gong', .5).hit(t0 + .1, 'ratchet', .3); }
    return P.ev;
  },
  tag(id, t0, text, verse) { const P = new Part(); lines(P, S[id].tag, t0, text, verse); P.hit(t0, 'crashS', .3); return P.ev; },
  hold(t0, big) { // four bars under the last note: C, E flat, G, C. The singer's G is in all of them.
    const P = new Part();
    ['C', 'Eb', 'G', 'C'].forEach((s, k) => { const c = chord(s), v = voicing(c, 64), b = bassNote(c, 36), t = t0 + 3 + k * 6 - (k ? 0 : 3), d = k ? 6 : 9, f = .34 + k * .09;
      P.add(t, d, 'vln', [v[1] + 12, v[2]], f).add(t, d, 'vla', [v[0], v[1]], f).add(t, d, 'vc', [b + 12, b + 19 > 58 ? b : b + 19], f).add(t, d, 'hn', v.slice(0, 2), f * .8).add(t, d, 'tb', b + 12, f * .7).add(t, 2, 'cb', b - 12 < 28 ? b : b - 12, .7).add(t, 5, 'pn', [b, b + 12, ...v], .3 + k * .08);
      for (let i = 0; i < 12; i++) P.add(t + i * .5, 2, 'hp', v[i % 3] + 12 * (i / 3 | 0) - 12, .24 + k * .05); for (let i = 0; i < 6; i++) P.add(t + i, 1.6, 'pn', v[i % 3] + 12, .2 + k * .05);
      if (k > 1) P.add(t, d, 'tp', v[2], f * .8); if (big) P.add(t, 1, 'gl', v[2] + 24, .4).add(t + 3, 1, 'gl', v[1] + 24, .3); });
    P.add(t0 + 9, 12, 'tiR', 36, .4); P.ev.push({ t: t0 + 9, d: 6, inst: 'perc', name: 'triR', vel: .16, layer: 5 }); return P.ev;
  },
  outro(t0, text, verse) { const P = new Part(); lines(P, S.outro, t0, text, verse); [0, 24].forEach((o) => P.hit(t0 + o, 'crash', .5).hit(t0 + o, 'bdL', .7)); for (let k = 0; k < 16; k++) P.hit(t0 + k * 3, 'tamb', .3); for (let i = 0; i < 24; i++) P.add(t0 + 24 + i, .5, 'flS', [77, 81, 84, 79, 83, 86, 79, 84][(i / 3) % 8 | 0] + [0, 0, 5][i % 3] * 0, .22); return P.ev; },
  button(t0) { const P = new Part(), tut = (t, m, b, v) => P.add(t, .7, 'pn', [b, b + 12, ...m], v).add(t, .6, 'tpS', m, v * .8).add(t, .6, 'tbS', b + 12, v * .8).add(t, .6, 'tu', b, v * .8).add(t, .6, 'vlnS', m.map((x) => x + 12), v * .9).add(t, .8, 'cb', b - 0, v).add(t, .8, 'ti', b, v * .9);
    tut(t0, [60, 64, 67], 36, .7); tut(t0 + 1, [60, 64, 67], 36, .45); tut(t0 + 2, [62, 65, 67], 43, .5); tut(t0 + 3, [60, 64, 72], 36, .95); P.hit(t0 + 3, 'crash', .7).hit(t0 + 3, 'bdL', .9).hit(t0 + 2, 'snL', .4); return P.ev; },
  bows(t0, bars) { // the play-out: the tune again, round and round, for as long as it takes
    const P = new Part(), rows = [...S.outro.ch, 'Am Em F G', 'F C D7 G7', 'C G Am F', 'C G C C'];
    const tunes = [...S.outro.mel, mel('C5 D5 E5|E5 D5 B4|B4 C5 A4|A4 B4 G4'), mel('G4 A4 C5|C5 D5 E5|E5 D5 F#5|F#5 E5 D5'), mel('E5 F5 G5|G5 F5 D5|D5 E5 C5|C5 B4 A4'), mel('G4 A4 G4|G4 A4 B4|B4 B4 C5|C5 C5 C5')];
    const from = 8 - bars / 2 % 8; // so that whatever the length, it stops on the last line of the tune
    for (let l = 0; l < bars / 2; l++) { const r = rows[(l + from) % 8], m = tunes[(l + from) % 8], t = t0 + l * LINE, lead = [['vln', 0], ['tp', 0], ['fl', 12], ['ob', 0]][(l >> 1) % 4];
      r.split(' ').forEach((s, b) => STYLES[l % 16 > 7 ? 'march' : 'galop'](P, t + b * 3, chord(s), l * 4 + b)); m.forEach((x, s) => { const d = s % 3 === 2 ? 1 : .9; P.add(t + s - 2, d, lead[0], x + lead[1], .5); P.add(t + s - 2, d, 'pn', x + 12, .3); if (l % 4 > 1) P.add(t + s - 2, .6, 'gl', x + 24, .3); });
      if (l % 4 === 0) P.hit(t, 'crashS', .4); }
    return P.ev;
  },
};
