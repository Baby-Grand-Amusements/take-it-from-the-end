import { makeStage } from './stage.js';
import { makeBand } from './band.js';
import { makeChoir } from './choir.js';
import { makeShow } from './show.js';
import { makeFinale } from './finale.js';
import { makeUI } from './ui.js';
import { notes, happy } from './story.js';
import { CUES } from './libretto.js';
import { cut } from './paper.js';
import V from './verse.json';
import WORKER from 'worker:voice';

const $ = (s) => document.querySelector(s), KEY = 'take-it-from-the-end', calm = matchMedia('(prefers-reduced-motion: reduce)').matches, coarse = matchMedia('(pointer: coarse)').matches;
const fresh = () => ({ runs: 0, best: 0, opened: false, heard: [], log: [], said: {}, pleased: {}, mute: false }); let st = fresh();
try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* a private window, perhaps */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* then it lasts as long as the tab */ } };

async function start(kept) {
  if (kept?.st) st = { ...fresh(), ...kept.st }; const ui = makeUI(), front = ui.front(st, () => enter(false), () => enter(true)); let G;
  await Promise.all(['40px "Gravitas One"', '20px "Libre Caslon Text"'].map((f) => document.fonts.load(f))).catch(() => {});
  try { G = makeStage($('#stage'), { low: coarse && Math.min(innerWidth, innerHeight) < 700 }); } catch { front.fail('This theatre needs WebGL, which this browser has switched off'); return; }
  const AC = window.AudioContext || window.webkitAudioContext, ctx = new AC({ latencyHint: 'interactive' }); let B = null, show = null, fin = null, last = performance.now(), idle = 0, busy = '';
  const now = () => ctx.currentTime, wake = () => { if (ctx.state !== 'running') ctx.resume().catch(() => {}); };

  // ---- the title, painted on the curtain so the lamp has something to find ----
  const sign = (narrow) => { const w = narrow ? 900 : 1240, h = narrow ? 720 : 480, F = '"Gravitas One", Georgia'; const o = G.cutout(cut(w, h, (p) => { const T = (s, x, y, z, c = '#f2c94c') => { p.g.font = `400 ${z}px ${F}`; z = Math.floor(z * Math.min(1, (w - 70) / p.g.measureText(s).width)); p.g.lineWidth = 15; p.g.strokeStyle = '#241a1c'; p.g.font = `400 ${z}px ${F}`; p.g.textAlign = 'center'; p.g.textBaseline = 'middle'; p.g.strokeText(s, x, y); p.t(s, x, y, `400 ${z}px ${F}`, c); }; if (narrow) { T('Take It', w / 2, 120, 190); T('From the', w / 2, 316, 190, '#fff3d6'); T('End', w / 2, 556, 300); } else { T('Take It From', w / 2, 116, 200); T('the End', w / 2, 330, 260, '#fff3d6'); } }, 7, 10), narrow ? 6.3 : 9.8, { glow: .16 }); o.visible = false; G.scene.add(o); return o; };
  const signs = [sign(false), sign(true)]; let billed = true;

  // ---- size, and how hard the machine is being asked to work ----
  let dpr = Math.min(devicePixelRatio || 1, coarse ? 1.75 : 2), slow = 0, frames = 0; const size = () => G.resize(innerWidth, innerHeight, dpr); size(); addEventListener('resize', size);
  // ---- hands on the lamp ----
  const keys = {}, aim = (x, y) => { idle = performance.now(); G.point(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); };
  addEventListener('pointermove', (e) => aim(e.clientX, e.clientY)); addEventListener('pointerdown', (e) => { wake(); aim(e.clientX, e.clientY); });
  addEventListener('keydown', (e) => { wake(); if (/^Arrow/.test(e.key) && (busy || !e.target.closest?.('.scroll, .end'))) { keys[e.key] = 1; e.preventDefault(); } if (e.key === 'Escape' && busy) $('#stop').click(); }); addEventListener('keyup', (e) => { delete keys[e.key]; }); addEventListener('blur', () => { for (const k in keys) delete keys[k]; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) ctx.suspend?.(); else if (B) wake(); last = performance.now(); });

  function frame(t) {
    requestAnimationFrame(frame); const raw = (t - last) / 1000, dt = Math.min(.16, Math.max(.001, raw)); last = t;
    const kx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), ky = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0); if (kx || ky) { const n = G.ndc, s = dt * 1.35; idle = t; G.point(Math.max(-1, Math.min(1, n.x + kx * s * Math.min(1, innerHeight / innerWidth * 1.4))), Math.max(-1, Math.min(1, n.y + ky * s))); }
    if (!busy && (!idle || t - idle > 9000)) G.point(Math.sin(t / 2300) * (G.narrow ? .5 : .36), .16 + Math.sin(t / 1500) * .2); // nobody's on the lamp, so it wanders
    if (busy === 'bows') { fin.update(dt); show.T.lit = null; } else if (busy === 'ghost') fin.update(dt); else show?.update(dt);
    signs.forEach((s, i) => { s.visible = billed && G.curtainY > .02 && G.narrow === !!i; s.position.set(0, (i ? .5 : 1.3) + (1 - G.curtainY) * 7.4, 1.72); });
    G.update(dt, t / 1000);
    if (raw < .2 && !document.hidden) { slow = slow * .97 + raw * .03; if (++frames > 90 && slow > .027 && dpr > 1) { dpr = Math.max(1, dpr - .4); frames = 0; size(); } else if (frames > 240 && slow > .034 && G.foot.castShadow) { G.foot.castShadow = false; frames = 0; } }
  }
  Object.assign(G.look, { wash: .34, hemi: .42, foot: 0, spot: 1.1 }); G.curtainT = G.curtainY = 1; requestAnimationFrame(frame);

  // ---- the orchestra ----
  const b64 = $('#orch').textContent, bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer; $('#orch').remove();
  try { B = await makeBand(ctx, bin, front.load); } catch { front.fail('The orchestra couldn’t find the pier. Try reloading'); return; }
  const mute = $('#snd'), hush = () => { B.out.gain.value = st.mute ? 0 : 1; mute.textContent = st.mute ? 'Sound on' : 'Sound off'; }; hush(); mute.onclick = () => { st.mute = !st.mute; hush(); save(); };
  show = makeShow({ G, B, choir: makeChoir(WORKER), V, ui, now, calm }); fin = makeFinale({ G, B, ui, show, now, calm }); show.places(); front.ready();
  const stop = $('#stop'); stop.onclick = () => { if (busy === 'show') { show.stop(); const o = st.opened; backstage(); st.last ? desk() : (o ? ending() : wire()); } else if (busy === 'bows') { fin.strike(); B.stop(.4); backstage(); ending(true); } };
  const cards = () => { Object.assign(G.look, { wash: .3, hemi: .4, foot: 0, spot: 1 }); G.look.col.set('#ffd9b0'); };
  function backstage() { busy = ''; stop.hidden = true; G.curtainT = 1; show.places(); cards(); G.onT = 1; G.rows.forEach((r) => { r.heads.visible = false; }); G.boxFolk.forEach((o) => { o.visible = false; }); G.boss.visible = G.bossLamp.visible = true; G.players.forEach((p, i) => { p.visible = p.userData.g.visible = i < st.best; }); B.house.gain.setTargetAtTime(0, now(), .4); ui.title('', ''); ui.quiet(); }

  function enter(again) { wake(); B.click(.5); if (again) return opening(); if (st.last && st.runs) return desk(); wire(); }
  function wire() { ui.wire(() => B.type(.16), rehearse); }
  function perform(o) { ui.clear(); busy = 'show'; stop.hidden = false; B.curtain(.6); show.start({ bpm: 104 + Math.min(4, st.runs) * 3, onPick(i, who) { const k = `${CUES[i].id}.${who}`; if (!st.heard.includes(k)) st.heard.push(k); }, ...o }); setTimeout(() => { billed = false; }, 2500); }
  function rehearse() { perform({ vamp: st.runs ? 12 : 24, level: st.best, quick: st.runs > 1, done(picks) { st.runs++; st.best = Math.max(st.best, happy(picks).length); const n = notes(picks, st); n.forEach((k) => { if (!st.log.some((x) => x.text === k.text)) st.log.push({ text: k.text, sign: k.sign }); }); st.last = { picks, notes: n }; save(); backstage(); B.paper(.5); desk(); } }); }
  function desk() { billed = false; ui.desk(st, st.last.picks, st.last.notes, (open) => { B.click(.5); open ? opening() : rehearse(); }); n0 = 0; }
  let n0 = 0;
  function opening() {
    ui.clear(); G.rows.forEach((r) => { r.heads.visible = true; }); G.boxFolk.forEach((o) => { o.visible = true; }); G.boss.visible = G.bossLamp.visible = false; B.house.gain.setTargetAtTime(.16, now(), .8); busy = 'show'; stop.hidden = false; G.players.forEach((p) => { p.visible = p.userData.g.visible = true; }); Object.assign(G.look, { wash: .5, hemi: .5, foot: .4 });
    ui.title('Opening night', 'Tonight they’ll come to you. Just hold the light steady.'); const me = n0 = Math.random(); setTimeout(() => { if (n0 !== me || busy !== 'show') return; ui.title('', ''); B.house.gain.setTargetAtTime(0, now(), 1.2); perform({ opening: true, bpm: 112, vamp: 24, level: 6, done(picks) { st.opened = true; save(); busy = 'bows'; fin.start(() => { busy = 'ghost'; stop.hidden = true; ending(); }); } }); }, 5200);
  }
  function ending(plain) { if (plain) { ui.end(st, relight, bows); return; } ui.end(st, relight, bows); }
  function relight() { fin.strike(); backstage(); billed = false; st.last && happy(st.last.picks).length < 6 ? desk() : rehearse(); }
  function bows() { fin.strike(); ui.clear(); G.rows.forEach((r) => { r.heads.visible = true; }); G.players.forEach((p) => { p.visible = p.userData.g.visible = true; }); busy = 'bows'; stop.hidden = false; billed = false; fin.start(() => { busy = 'ghost'; stop.hidden = true; ending(); }); }
  window.claude?.hot?.snapshot?.(() => ({ st })); if (location.hash === '#house') Object.assign(window, { G, B, show, fin, ctx, st, ui, opening, bows, rehearse, desk, __go(p) { const n = notes(p, st); st.last = { picks: p, notes: n }; desk(); } });
}
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
