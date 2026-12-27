// The pit: plays the score on recorded orchestral notes (VSCO 2 CE, CC0), and gives the singers a room.
import { FS } from './voice.js';

const DESK = { // gain, pan, reverb, attack, release
  vln: [.62, -.45, .4, .05, .22], vlnT: [.55, -.45, .4, .06, .3], vlnS: [.55, -.4, .3, .002, .08], vlnP: [.75, -.4, .3, .002, .15], vla: [.6, .1, .35, .05, .22],
  vc: [.6, .35, .3, .05, .22], vcT: [.6, .35, .35, .06, .3], vcP: [.75, .3, .25, .002, .15], cb: [.85, .4, .18, .002, .2], hn: [.62, -.2, .5, .02, .18], tpS: [.5, .35, .4, .002, .1],
  tp: [.42, .35, .4, .01, .12], tbS: [.52, .45, .35, .002, .12], tb: [.46, .45, .4, .02, .15], tu: [.55, .5, .25, .002, .12], flS: [.5, -.12, .35, .002, .08], fl: [.55, -.12, .4, .03, .12],
  clS: [.55, .02, .3, .002, .08], ob: [.42, .05, .35, .02, .1], bnS: [.62, .12, .25, .002, .1], hp: [.7, -.6, .4, .002, .5], gl: [.34, -.3, .45, .002, .6], xy: [.4, -.25, .3, .002, .2],
  ti: [.8, .15, .4, .002, .6], tiR: [.7, .15, .4, .08, .3], pn: [.66, -.25, .2, .002, .16], perc: [.7, .1, .35, .001, .3],
};

export async function makeBand(ctx, bin, onProgress = () => {}) {
  const B = { ctx, S: {}, level: 0, live: new Set(), queue: [] };
  const dv = new DataView(bin), hl = dv.getUint32(0, true), index = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, hl))), base = 4 + hl;
  const jobs = Object.entries(index).flatMap(([k, list]) => list.map((e) => [k, e])); let done = 0;
  // decode at the pace the browser likes, a few at a time
  const next = async () => { for (;;) { const j = jobs.shift(); if (!j) return; const [k, [key, off, len]] = j;
    const buf = await ctx.decodeAudioData(bin.slice(base + off, base + off + len)), d = buf.getChannelData(0); let pk = 0, on = 0; for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > pk) pk = Math.abs(d[i]); while (on < 4000 && Math.abs(d[on]) < pk * .02) on++;
    (B.S[k] ??= []).push({ key, buf, on: Math.max(0, on / buf.sampleRate - .001) }); onProgress(++done / total); } };
  const total = jobs.length; await Promise.all(Array.from({ length: 8 }, next)); for (const k in B.S) if (k !== 'perc') B.S[k].sort((a, b) => a.key - b.key);

  const g = (v, to) => { const x = ctx.createGain(); x.gain.value = v; if (to) x.connect(to); return x; };
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -11; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .2; comp.knee.value = 8;
  B.out = g(1, ctx.destination); comp.connect(B.out); B.master = g(.95, comp); B.orch = g(.52, B.master); B.vox = g(1.15, B.master); B.fx = g(.8, B.master); B.house = g(0, B.master);
  // the room: early slaps off the balcony, then a warm tail
  const len = Math.floor(ctx.sampleRate * 1.9), ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { const t = i / ctx.sampleRate, w = Math.random() * 2 - 1, k = .5 * Math.exp(-t * 2.2) + .06; lp += (w - lp) * k; d[i] = lp * Math.exp(-t * 3.6) * Math.min(1, t / .012); } for (const [t, a] of [[.017, .5], [.029, .4], [.041, .34], [.058, .26]]) d[Math.floor((t + c * .004) * ctx.sampleRate)] += a; }
  const rev = ctx.createConvolver(); rev.buffer = ir; rev.connect(B.wet = g(.55, B.master));
  const chan = {}; for (const [k, [v, p, r]] of Object.entries(DESK)) { const c = g(v), pan = ctx.createStereoPanner(); pan.pan.value = p * .8; c.connect(pan); pan.connect(B.orch); pan.connect(g(r, rev)); chan[k] = c; }
  B.rev = rev;

  const track = (src, nodes, end) => { const o = { src, nodes }; B.live.add(o); src.onended = () => { B.live.delete(o); nodes.forEach((n) => n.disconnect()); }; };
  B.note = (e, at, spb) => {
    const list = B.S[e.inst]; if (!list) return; const [, , , atk, rel] = DESK[e.inst]; let s, rate = 1;
    if (e.inst === 'perc') { s = list.find((x) => x.key === e.name); if (!s) return; } else { s = list[0]; for (const x of list) if (Math.abs(x.key - e.midi) < Math.abs(s.key - e.midi)) s = x; rate = 2 ** ((e.midi - s.key) / 12); if (rate > 2.2 || rate < .45) return; }
    const src = ctx.createBufferSource(), a = ctx.createGain(); src.buffer = s.buf; src.playbackRate.value = rate; src.connect(a); a.connect(chan[e.inst]);
    const v = e.vel, hum = e.inst === 'pn' ? Math.random() * .006 : Math.random() * .01; at = Math.max(ctx.currentTime, at + hum);
    const dur = e.inst === 'perc' && !e.swell ? s.buf.duration : e.d * spb;
    if (e.swell) { a.gain.setValueAtTime(v * .12, at); a.gain.exponentialRampToValueAtTime(v, at + dur * .97); } else { a.gain.setValueAtTime(atk > .01 ? 0 : v, at); if (atk > .01) a.gain.linearRampToValueAtTime(v, at + atk); }
    a.gain.setValueAtTime(v, at + Math.max(atk, dur)); a.gain.setTargetAtTime(0, at + Math.max(atk, dur), rel / 3); src.start(at, s.on); src.stop(at + dur + rel * 1.6); track(src, [a]);
  };
  // events wait here until they're nearly due, so the show can still change its mind
  B.add = (evs, t0, spb) => { for (const e of evs) if (e.layer <= B.level) B.queue.push({ e, at: t0 + e.t * spb, spb }); B.queue.sort((a, b) => a.at - b.at); };
  B.tick = (ahead = .4) => { const lim = ctx.currentTime + ahead; while (B.queue.length && B.queue[0].at < lim) { const q = B.queue.shift(); if (q.at > ctx.currentTime - .08) B.note(q.e, q.at, q.spb); } };
  B.sing = (r, at, { gain = 1, pan = 0, muffle = 0, wet = .28, bus } = {}) => {
    const buf = ctx.createBuffer(1, r.data.length, FS); buf.copyToChannel(r.data, 0); const src = ctx.createBufferSource(); src.buffer = buf; const a = ctx.createGain(), p = ctx.createStereoPanner(), w = ctx.createGain(); a.gain.value = gain; p.pan.value = pan; w.gain.value = wet; const nodes = [a, p, w];
    let n = src; if (muffle) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = muffle; f.Q.value = 1.2; n.connect(f); n = f; nodes.push(f); }
    n.connect(a); a.connect(p); p.connect(bus ?? B.vox); p.connect(w); w.connect(rev); const st = at - r.lead; src.start(Math.max(ctx.currentTime, st), Math.max(0, ctx.currentTime - st)); track(src, nodes);
  };
  B.stop = (fade = .25) => { B.queue.length = 0; const t = ctx.currentTime; for (const o of [...B.live]) { const a = o.nodes[0]?.gain; if (a) { a.cancelScheduledValues(t); a.setValueAtTime(a.value, t); a.linearRampToValueAtTime(0, t + fade); } try { o.src.stop(t + fade + .02); } catch {} } };

  // ---- noises off ----
  const make = (sec, fn, ch = 1) => { const b = ctx.createBuffer(ch, Math.floor(sec * ctx.sampleRate), ctx.sampleRate); for (let c = 0; c < ch; c++) fn(b.getChannelData(c), ctx.sampleRate, c); return b; };
  const N = () => Math.random() * 2 - 1;
  const clap = (d, i0, sr, a, f) => { let p1 = 0, p2 = 0; const r = Math.exp(-Math.PI * 900 / sr), b = 2 * r * Math.cos(2 * Math.PI * f / sr); for (let i = 0; i < sr * .035; i++) { const y = N() * Math.exp(-i / sr / .007) + b * p1 - r * r * p2; p2 = p1; p1 = y; if (i0 + i < d.length) d[i0 + i] += y * a * .12; } };
  const crowd = (people) => (d, sr) => { for (let k = 0; k < people; k++) { const per = .19 + Math.random() * .13, f = 700 + Math.random() * 1500, a = .25 + Math.random() ** 3 * 1.1; let t = Math.random() * per; while (t < d.length / sr) { clap(d, Math.floor(t * sr), sr, a, f); t += per * (.9 + Math.random() * .2); } } };
  let ap; B.applause = (vol = .5, sec = 6, at = ctx.currentTime, people = 130) => { if (!ap) ap = make(5, crowd(people), 2); const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = ap; s.loop = true; s.connect(a); a.connect(B.fx); const w = g(.25, rev); a.connect(w); a.gain.setValueAtTime(0, at); a.gain.linearRampToValueAtTime(vol, at + .7); a.gain.setValueAtTime(vol, at + sec * .55); a.gain.linearRampToValueAtTime(0, at + sec); s.start(at, Math.random() * 3); s.stop(at + sec + .1); track(s, [a, w]); return a; };
  B.clap1 = (at = ctx.currentTime, n = 5) => { const b = make(.05, (d, sr) => clap(d, 0, sr, 2.4, 1100)); for (let i = 0; i < n; i++) { const s = ctx.createBufferSource(); s.buffer = b; s.connect(B.fx); s.connect(rev); s.start(at + i * .34 + Math.random() * .04); } };
  const burst = (sec, fn) => (vol = .5, at = ctx.currentTime, pan = 0) => { const s = ctx.createBufferSource(); s.buffer = make(sec, fn); const a = g(vol, B.fx), p = ctx.createStereoPanner(); p.pan.value = pan; s.connect(p); p.connect(a); const w = g(.4 * vol, rev); p.connect(w); s.start(at); track(s, [a, p, w]); };
  B.thud = burst(.5, (d, sr) => { let lp = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; lp += (N() - lp) * .08; d[i] = (Math.sin(2 * Math.PI * (70 * t + 26 * (1 - Math.exp(-t * 30)) / 30 * 10)) * .8 + lp * 2) * Math.exp(-t * 14); } });
  B.crashWood = burst(1.4, (d, sr) => { for (let k = 0; k < 26; k++) { const t0 = Math.random() ** 2 * .7, f = 180 + Math.random() * 1300, a = (1 - t0) * .5; for (let i = 0; i < sr * .09; i++) { const j = Math.floor(t0 * sr) + i; if (j < d.length) d[j] += (Math.sin(2 * Math.PI * f * i / sr) + N() * .7) * a * Math.exp(-i / sr / .018); } } });
  B.whistle = (dur, at = ctx.currentTime) => { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(2300, at); o.frequency.exponentialRampToValueAtTime(420, at + dur); a.gain.setValueAtTime(0, at); a.gain.linearRampToValueAtTime(.07, at + .1); a.gain.setValueAtTime(.09, at + dur - .03); a.gain.linearRampToValueAtTime(0, at + dur); o.connect(a); a.connect(B.fx); a.connect(rev); o.start(at); o.stop(at + dur + .01); track(o, [a]); };
  B.click = burst(.08, (d, sr) => { for (let i = 0; i < d.length; i++) d[i] = (N() * Math.exp(-i / sr / .003) + Math.sin(2 * Math.PI * 160 * i / sr) * Math.exp(-i / sr / .02)) * .8; });
  B.paper = burst(.3, (d, sr) => { let lp = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; lp += (N() - lp) * .5; d[i] = (N() - lp) * .5 * Math.sin(Math.min(1, t / .3) * Math.PI) * (.5 + .5 * Math.sin(t * 90 + N())); } });
  B.type = burst(.05, (d, sr) => { for (let i = 0; i < d.length; i++) d[i] = N() * Math.exp(-i / sr / .004) * .6 + Math.sin(2 * Math.PI * 900 * i / sr) * Math.exp(-i / sr / .006) * .3; });
  B.curtain = burst(1.8, (d, sr) => { let lp = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; lp += (N() - lp) * .12; d[i] = lp * Math.sin(Math.PI * Math.min(1, t / 1.8)) * (1 + .5 * Math.sin(t * 40)); } });
  // the sea under the pier, and a house full of people
  { const s = ctx.createBufferSource(); s.buffer = make(8, (d, sr) => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, w = .35 + .65 * (.5 - .5 * Math.cos(2 * Math.PI * t / 8)) ** 2; a += (N() - a) * (.02 + .07 * w); b += (a - b) * .5; d[i] = b * w * 1.6; } }, 2); s.loop = true; B.sea = g(.05, B.fx); s.connect(B.sea); s.start(); }
  { const s = ctx.createBufferSource(); s.buffer = make(6, (d, sr) => { for (let k = 0; k < 46; k++) { const f = 110 + Math.random() * 150, F = 450 + Math.random() * 500; let p1 = 0, p2 = 0, ph = 0, on = 0; const r = Math.exp(-Math.PI * 140 / sr), a = Math.random() * .5 + .2, sy = 3 + Math.random() * 2.5, o = Math.random() * 6; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += f * (1 + .06 * Math.sin(t * 2 + o)) / sr; on = Math.max(0, Math.sin(t * sy * 2 + o)) * Math.max(0, Math.sin(t * .9 + o)); const y = ((ph % 1) - .5) * on + 2 * r * Math.cos(2 * Math.PI * F / sr) * p1 - r * r * p2; p2 = p1; p1 = y; d[i] += y * a * .006; } } }, 2); s.loop = true; s.connect(B.house); s.connect(g(.6, rev)); s.start(); }
  return B;
}
