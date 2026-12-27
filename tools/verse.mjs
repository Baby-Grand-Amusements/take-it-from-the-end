// Turns every sung line into syllables with phonemes, sets each syllable on a slot of the metre
// (w w S  w w S  w w S  w w S) and writes src/verse.json. Lines that don't scan are reported.
import fs from 'node:fs';
import { dictionary as dict } from 'cmu-pronouncing-dictionary';
import { allLines } from '../src/libretto.js';

const EXTRA = {
  "bellwether's": "B EH1 L W EH2 DH ER0 Z", nowt: 'N AW1 T', mrow: 'M R AW1', tumtity: 'T AH1 M T IH0 T IY0', tum: 'T AH1 M',
  gawped: 'G AO1 P T', "get's": 'G EH1 T S', "rope's": 'R OW1 P S', "there'll": 'DH EH1 R L', every: 'EH1 V R IY0', ev: 'EH1 V',
  library: 'L AY1 B R ER0 IY0', "ain't": 'EY1 N T', aglow: 'AH0 G L OW1', piano: 'P Y AE1 N OW0'.replace('P Y', 'P IY0'), interval: 'IH1 N T ER0 V AH0 L',
  handkerchiefs: 'HH AE1 NG K ER0 CH IY0 F S', missus: 'M IH1 S AH0 Z', gallop: 'G AE1 L AH0 P', wickedest: 'W IH1 K IH0 D AH0 S T', loveliest: 'L AH1 V L IY0 AH0 S T',
  misbehave: 'M IH2 S B IH0 HH EY1 V', eighteen: 'EY1 T IY0 N', arsenic: 'AA1 R S N IH0 K', glassware: 'G L AE1 S W EH2 R', adrift: 'AH0 D R IH1 F T',
  'someone': 'S AH1 M W AH0 N', offices: 'AO1 F AH0 S AH0 Z', "there's": 'DH EH1 R Z', somehow: 'S AH0 M HH AW1', dismount: 'D IH0 S M AW1 N T',
  cellos: 'CH EH1 L OW0 Z', perfect: 'P ER1 F IH0 K T', underneath: 'AH0 N D ER0 N IY1 TH', beneath: 'B IH0 N IY1 TH', ladder: 'L AE1 D ER0',
  a: 'AH0', the: 'DH AH0', to: 'T UW0', and: 'AE0 N D', of: 'AH0 V', for: 'F ER0', at: 'AE0 T', our: 'AW1 R', flourish: 'F L ER1 IH0 SH', someday: 'S AH0 M D EY1',
  'poor': 'P UH1 R', giving: 'G IH1 V IH0 NG', years: 'Y IH1 R Z', earl: 'ER1 L', whispered: 'W IH1 S P ER0 D', overhead: 'OW0 V ER0 HH EH1 D', dears: 'D IH1 R Z', dear: 'D IH1 R', without: 'W IH0 DH AW1 T',
};
// everyday words of two syllables that may be tucked between the beats
const LIGHT = new Set('any many very doesn\'t isn\'t rather only shiny over into nobody having seven eighteen final lonely someone never going without before'.split(' '));
const VOWEL = /^(AA|AE|AH|AO|AW|AY|EH|ER|EY|IH|IY|OW|OY|UH|UW)\d$/;
const FUNC = new Set("a an the to and of for at in on is it was i i'm i've i'd i'll it's he he's she she's we we've we'll you you've you'd you're they they've my me his her that this there's with as but so or if from by than there'll do did had has have can could would will may be been are were not don't no by who all then how into till since".split(' '));
const ONSETS = new Set("P T K B D G CH JH F V TH DH S Z SH HH M N L R W Y,P L,P R,P Y,T R,T W,K L,K R,K W,K Y,B L,B R,B Y,D R,D W,G L,G R,G W,F L,F R,F Y,TH R,SH R,S P,S T,S K,S M,S N,S L,S W,S P L,S P R,S T R,S K R,S K W,HH Y,M Y,V Y,M R".split(',').flatMap((s, i) => (i ? [s] : s.split(' '))));

const clean = (w) => w.toLowerCase().replace(/’/g, "'").replace(/^[^a-z']+|[^a-z']+$/g, '');
function word(w) {
  const k = clean(w); if (!k) return null;
  const p = EXTRA[k] ?? dict[k];
  if (!p) throw new Error(`no pronunciation for "${k}"`);
  return p.split(' ');
}
function syllables(ph) {
  const v = ph.map((p, i) => (VOWEL.test(p) ? i : -1)).filter((i) => i >= 0);
  const cut = [0];
  for (let k = 1; k < v.length; k++) {
    let s = v[k];
    while (s - 1 > v[k - 1] && ONSETS.has(ph.slice(s - 1, v[k]).join(' '))) s--;
    cut.push(s);
  }
  return cut.map((c, k) => ph.slice(c, cut[k + 1] ?? ph.length));
}
export function setLine(line) {
  // hyphenated words are sung as separate words, but printed as one
  const toks = line.split(/\s+/).flatMap((w, i) => w.split(/(?<=-)/).map((part) => ({ part, i })));
  const syl = [];
  toks.forEach(({ part, i }) => {
    const ph = word(part.replace(/-$/, '')); if (!ph) return;
    const ss = syllables(ph), mono = ss.length === 1;
    ss.forEach((p) => {
      const st = +p.find((x) => VOWEL.test(x)).at(-1);
      const w = mono ? (FUNC.has(clean(part.replace(/-$/, ''))) ? 0.25 : 0.7) : st === 1 ? 1 : st === 2 ? 0.45 : 0;
      syl.push({ p, w: LIGHT.has(clean(part)) ? w * 0.6 : w, i });
    });
  });
  // place syllables on 12 slots; only weak slots may stay empty
  const N = syl.length, INF = 1e9, best = Array.from({ length: N + 1 }, () => Array(13).fill(INF)), from = Array.from({ length: N + 1 }, () => Array(13).fill(0));
  best[0][0] = 0;
  for (let s = 0; s < 12; s++) for (let n = 0; n <= N; n++) {
    const b = best[n][s]; if (b >= INF) continue;
    const strong = s % 3 === 2;
    if (!strong) { const c = b + (s === 0 ? 0.35 : 1); if (c < best[n][s + 1]) { best[n][s + 1] = c; from[n][s + 1] = 0; } }
    if (n < N) { const c = b + (strong ? (1 - syl[n].w) ** 2 * 2.2 : syl[n].w ** 2 * 1.6); if (c < best[n + 1][s + 1]) { best[n + 1][s + 1] = c; from[n + 1][s + 1] = 1; } }
  }
  if (best[N][12] >= INF) return { error: `${N} syllables`, line };
  const slots = Array(N); for (let s = 12, n = N; s > 0; s--) if (from[n][s]) slots[--n] = s - 1;
  const bad = syl.filter((x, k) => (slots[k] % 3 === 2 ? x.w < 0.2 : x.w >= 1 && (syl[k + 1]?.w ?? 1) < 0.5 && slots[k + 1] % 3 === 2));
  return { syl: syl.map((x, k) => ({ p: x.p.join(' '), s: slots[k], i: x.i })), cost: best[N][12], bad: bad.map((b) => b.p.join(' ')), n: N };
}

if (process.argv[1]?.endsWith('verse.mjs')) {
  const out = {}; let limp = 0;
  for (const l of allLines()) {
    const r = setLine(l);
    if (r.error || r.bad.length || r.n < 10) { limp++; console.log('LIMPS', r.error ?? r.bad.join(' / '), r.n ?? '', '|', l, r.syl ? '| ' + r.syl.map((x) => (x.s % 3 === 2 ? x.p.toUpperCase() + '*' : x.p.toLowerCase()).replace(/ /g, '')).join(' ') : ''); }
    if (r.syl) out[l] = r.syl.map((x) => [x.p, x.s, x.i]);
  }
  fs.writeFileSync(new URL('../src/verse.json', import.meta.url), JSON.stringify(out));
  console.log(`${Object.keys(out).length} lines set, ${limp} limp, ${(fs.statSync(new URL('../src/verse.json', import.meta.url)).size / 1024) | 0} KB`);
  if (limp && process.argv.includes('--strict')) process.exit(1);
}
