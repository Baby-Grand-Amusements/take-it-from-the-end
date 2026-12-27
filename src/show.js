// The performance. Everything hangs off one clock, counted in eighth notes from the first bar.
import { THREE, LAMP, clamp, lerp, ease } from './stage.js';
import * as L from './libretto.js';
import { parts, plan, tune, SONG } from './score.js';
import { VOICES } from './voice.js';
import { WANTS, happy } from './story.js';

const COMPANY = ['crake', 'captain', 'wilf', 'flo'], WIDE = [-.5, -.2, .2, .5], HORSE = ['len', 'bernard'], CAST = [...COMPANY, ...HORSE], PEOPLE = [...CAST, 'tibbs'];
const V3 = THREE.Vector3, col = (c) => new THREE.Color(c), rnd = (a, b) => a + Math.random() * (b - a);
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const LOCK = 2.3; // eighths before the crash when the part is cast

const MOOD = { // wash, hemisphere, colour: while the company sings, and after the crash
  intro: [1.3, .75, '#ffe0ac'], murderer: [.62, .42, '#c9e0b0', .5, '#ff8f76'], heir: [1.2, .7, '#ffd98a', 1.15, '#ffe08a'], lover: [.72, .55, '#ffb9c4', .85, '#ffa9b8'],
  beloved: [.8, .55, '#ffc2b4', 1.1, '#ffbcb0'], doomed: [.7, .42, '#ff9f86', 1, '#ffd9b0'], last: [.32, .38, '#9fb8ff', .05, '#8fa8ff'],
};
const SCRAPS = { murderer: ['#8f2430', '#241a1c', '#d9cba8'], heir: ['#e2b23a', '#f6e3a6', '#fff6d8'], lover: ['#e98a7a', '#e0405a', '#ffd0d4'], beloved: ['#fffaf0', '#e98a7a', '#ffd0d4', '#e2b23a'], doomed: ['#3a2b34', '#fffaf0', '#c9a46a'], last: ['#d8334a', '#e0405a', '#f6e3a6', '#fffaf0'] };

export function makeShow({ G, B, choir, V, ui, now, calm = false }) {
  const P = G.P, v = new V3(), v2 = new V3(); let S = null; const T = { fx: [] };
  const at = (e) => S.t0 + e * S.spb;

  // ---- who's in the light ----
  const spot = (id) => { if (id === 'moon') return [[G.moon.position, .32]]; const p = P[id]; if (!p.root.visible && id !== 'ghost') return []; const c = p.anchor('chest', new V3()), t = p.anchor('crown', new V3()); return id === 'cat' || id === 'maestro' || id === 'ghost' ? [[c, .1]] : [[c, .12], [t.lerp(c, .3), .1], [new V3(c.x, .75, c.z), .16]]; };
  const lit = () => { let best = 'nobody', bd = 1; const all = {}; if (G.onT) for (const id of L.TARGETS) { if (id === 'nobody') continue; const d = Math.min(9, ...spot(id).map(([p, r]) => G.offAxis(p) - r)); all[id] = d; if (d < bd * .999 && d < .92) { bd = d; best = id; } } T.near = all; return best; };

  // ---- standing about ----
  const units = (o) => o.flatMap((u) => (u === 'horse' ? HORSE : [u]));
  function spread(order, z = [.1, .8], pace) { // left to right across the stage, alternately back and front
    let x = -4.6; order.forEach((u, i) => { const w = u === 'horse' ? 3.05 : u === 'flo' ? 2.05 : 1.72, zz = z[i % 2]; if (u === 'horse') { P.len.go(x + .85, zz, pace); P.bernard.go(x + 2.1, zz, pace); } else P[u].go(x + w / 2, zz, pace); x += w; });
    if (pace === undefined) { const far = Math.max(...units(order).map((u) => Math.abs(P[u].tx - P[u].x))); units(order).forEach((u) => { P[u].speed = Math.max(2.2, far / 1.5); }); } T.order = order;
  }
  const arms = (id, a, b = a) => { P[id].armT[0] = a; P[id].armT[1] = b; };
  const still = () => PEOPLE.forEach((u) => { P[u].tilt = 0; P[u].bowT = 0; P[u].nod = 0; P[u].jump = 0; arms(u, 0); });
  function places() {
    spread(T.order ?? ['crake', 'flo', 'wilf', 'captain', 'horse']); CAST.forEach((u) => { const p = P[u]; p.place(p.tx, p.tz); p.squash = 1; p.dead = 0; p.home = 1; }); still(); P.tibbs.place(-5.95, 1.15); P.tibbs.home = 1; P.cat.place(Math.random() < .5 ? 8.1 : -8.1, 1.85); P.len.parts.head.visible = false; P.len.muffled = true;
    for (const u in P) P[u].halo = P[u].flat = P[u].dead = 0; G.moonBusy = false; G.moonMat.emissiveIntensity = 1; G.moonHome.set(2.9, 4.75, -4.3); G.clearProps(); G.link = null; G.sweep(); P.ghost.opacity(0); G.assist = 0;
  }

  // ---- singing ----
  const key = (who, id, text) => `${who}|${id}|${S.bpm}|${text[0]}`;
  const timed = (who, syl) => { const t0 = syl[0].t, o = VOICES[who].oct; return syl.map((x) => ({ p: x.p, t: (x.t - t0) * S.spb, end: (x.end - t0) * S.spb, midi: x.midi + o })); };
  const ask = (who, id, syl, text) => choir.ask(key(who, id, text), who, timed(who, syl));
  function sing(who, id, syl, text, { gain = .9, pan = 0, mouths = [who] } = {}) {
    const r = choir.need(key(who, id, text), who, timed(who, syl)), q = VOICES[who], t = at(syl[0].t);
    B.sing(r, t, { gain: gain * q.gain, pan, muffle: who === 'len' && !P.len.muffled ? 0 : q.muffle || 0, wet: q.wet ?? .28 }); S.mouths.push({ r, t: t - r.lead, ids: mouths });
  }
  const chorus = (id, syl, text) => COMPANY.forEach((w, i) => sing(w, id, syl, text, { gain: .34, pan: WIDE[i], mouths: i ? [w] : [w, 'bernard', 'tibbs*'] }));
  const askAll = (id, syl, text) => COMPANY.forEach((w) => ask(w, id, syl, text));
  const words = (text, syl, who, part) => S.caps.push({ part, from: syl[0].t - .8, to: syl.at(-1).end + 1.5, text, who, syl });
  const solo = (who) => L.SOLO[who];

  // ---- the parts, landing ----
  function anchorFor(who, kind) {
    const top = kind === 'crown'; if (who === 'moon') return (o) => o.copy(G.moon.position).add(v2.set(0, top ? .78 : -.1, .15));
    if (who === 'nobody') { const x = clamp(G.aim.x, -6, 6), z = .9, y = top ? .2 : 1.1; return (o) => o.set(x, y, z); }
    return (o) => P[who].anchor(top ? 'crown' : 'chest', o);
  }
  const small = { cat: 1, ghost: 1, maestro: 1 };
  function award(i, who) {
    const id = L.CUES[i].id, had = (k) => S.picks.slice(0, i).some((w, j) => w === who && L.CUES[j].id === k), top = anchorFor(who, 'crown'), mid = anchorFor(who, 'chest'), here = mid(new V3()).clone();
    if (id === 'murderer') G.lower('murderer', mid, { who, off: [0, small[who] ? -.35 : -.25, .13] });
    if (id === 'heir') G.lower('heir', top, { who, off: [0, .16, .12] });
    if (id === 'lover') G.lower('lover', mid, { who, off: [had('murderer') ? -.6 : -.12, had('murderer') ? .4 : .12, .15] });
    if (id === 'beloved') { const a = S.picks[2], b = anchorFor(a, 'chest'); G.lower('beloved', mid, { who, off: [had('murderer') || had('lover') ? .6 : .1, had('murderer') || had('lover') ? .4 : .12, .17] }); if (a !== who) G.link = [b, mid]; }
    if (id === 'last') G.lower('last', top, { who, off: [0, had('heir') ? 1.05 : had('doomed') ? .95 : .62, .16] });
    if (id !== 'doomed') G.toss(calm ? 12 : 46, here.clone().setY(here.y + .6), [1.2, .8, .4], [3.4, 5], SCRAPS[id]); G.shake = calm || id === 'last' ? 0 : id === 'doomed' ? .3 : .1;
    if (PEOPLE.includes(who)) { P[who].squash = .82; if (id !== 'doomed') forward(who); }
    if (who === 'len' && id === 'heir') { const p = P.len; p.parts.head.visible = true; p.muffled = false; p.squash = .4; B.paper(.5); }
    PEOPLE.forEach((u) => { if (u === who || S.gone?.[u]) return; const s = Math.sign(P[u].x - here.x) || 1; if (id === 'murderer') { P[u].tilt = -s * .16; arms(u, 1.1); } if (id === 'heir') P[u].bowT = .55; if (id === 'doomed') arms(u, 1.9); });
    if (PEOPLE.includes(who)) arms(who, id === 'murderer' ? 1.5 : id === 'heir' ? 1.1 : id === 'doomed' ? 0 : .8);
    if (WANTS[id] === who && !S.opening) { S.glad++; if (S.glad > B.level) { B.level = S.glad; arrive(S.glad - 1); } }
  }
  const forward = (who) => { G.front(who); (HORSE.includes(who) ? HORSE : [who]).forEach((h) => P[h].go(P[h].tx, Math.max(P[h].tz, 1.3), 5)); };
  const arrive = (k) => { const o = G.players[k]; if (!o || o.visible) return; o.visible = o.userData.g.visible = true; const y = o.position.y; T.fx.push({ t: 0, d: .7, f: (u) => { o.position.y = y - (1 - ease(u)) * 1.4 + Math.sin(u * Math.PI) * .3; } }); };
  function piano(who, dur) {
    if (PEOPLE.includes(who)) forward(who); // up to the front, so it lands on them and nobody else
    const x = who === 'nobody' ? clamp(G.aim.x, -6, 6) : who === 'moon' ? G.moon.position.x : P[who].x, z = who === 'moon' ? -3.7 : who === 'nobody' ? .9 : who === 'ghost' ? 3.6 : who === 'maestro' ? 4.75 : Math.max(P[who].z, P[who].tz) + .2, y0 = who === 'moon' ? G.moon.position.y - .7 : who === 'maestro' ? -1.95 : who === 'ghost' ? -7 : 0;
    const q = G.dropPiano(x, z, y0, dur, () => {
      B.thud(.9); if (who !== 'ghost') B.crashWood(.75); if (!calm) G.shake = .34; G.toss(calm ? 10 : 60, v.set(x, Math.max(.3, y0 + .5), z + .3), [2, .4, .4], [7, 5], SCRAPS.doomed);
      if (who === 'moon') { G.moonBusy = true; G.moonMat.emissiveIntensity = .12; q.follow = () => v.set(G.moon.position.x, G.moon.position.y - .8, G.moon.position.z + .3); T.fx.push({ t: 0, d: 2.2, f: (u) => { G.moon.position.y = 4.75 - 1.5 * ease(u * 1.6) + Math.sin(u * 22) * .16 * (1 - u); G.moon.rotation.z = Math.sin(u * 16) * .3 * (1 - u) - .14 * u; } }); return; }
      if (who === 'nobody' || who === 'ghost') return; const p = P[who]; p.squash = .1; p.sv = 0; p.flat = S.e + 7;
    }); if (who !== 'ghost') T.piano = q;
  }

  // ---- the running order ----
  function start(o) {
    const q = plan({ vamp: o.vamp ?? 12, long: o.opening }); S = { ...o, q, bpm: o.bpm, spb: 60 / o.bpm / 3, t0: now() + .35, e: 0, picks: [], glad: 0, mouths: [], caps: [], run: [], mood: '', house: o.opening }; B.level = o.level; choir.forget(); places(); T.fx.length = 0; T.piano = null;
    const on = (e, f) => S.run.push({ e, f }), I = SONG.intro, add = (e, f) => on(e - 6, () => B.add(f(), S.t0, S.spb));
    G.curtainT = 0; G.playing = true; G.players.forEach((p, i) => { p.visible = p.userData.g.visible = i < o.level || o.opening; }); mood('intro');
    B.add(parts.vamp(0, q.intro / 6), S.t0, S.spb); { const s = tune(I, q.intro, L.INTRO, V); askAll('intro', s, L.INTRO); words(L.INTRO, s, 'company'); add(q.intro, () => parts.intro(q.intro, L.INTRO, V)); on(q.intro - 3.4, () => chorus('intro', s, L.INTRO)); on(q.intro - 2, () => { S.step = 'galop'; }); }
    L.CUES.forEach((c, i) => {
      const k = q.cues[i], sec = SONG[c.id], lead = tune(sec.lead, k.lead, c.lead, V), last = c.id === 'last'; let who, say, text;
      // the verse that asks
      on(k.lead - 16, () => { if (c.id === 'beloved' && solo(S.picks[2])) ask(S.picks[2], 'lead', lead, c.lead); else askAll('lead', lead, c.lead); });
      add(k.lead, () => parts.lead(c.id, k.lead, c.lead, V));
      on(k.lead - 3.4, () => { const a = S.picks[2]; if (c.id === 'beloved' && solo(a)) sing(a, 'lead', lead, c.lead, { pan: -.1 }); else chorus('lead', lead, c.lead); words(c.lead, lead, c.id === 'beloved' && solo(a) ? a : 'company'); });
      on(k.lead - 1.5, () => { still(); mood(c.id); S.step = { murderer: 'sneak', heir: 'march', lover: 'sway', beloved: 'sway', doomed: 'gallop', last: 'still' }[c.id]; S.cue = i; spread(shuffle(T.order), last ? [.2, .3] : [.1, .9]); if (c.id === 'beloved' && PEOPLE.includes(S.picks[2]) && S.picks[2] !== 'tibbs') { const a = S.picks[2]; (HORSE.includes(a) ? HORSE : [a]).forEach((h) => P[h].go(P[h].tx, 1.7, 4)); } });
      // lights down: find somebody
      on(k.lead + 6, () => { for (const w of o.opening ? [WANTS[c.id]] : L.TARGETS) { const t = c.id === 'beloved' && c.self && w === S.picks[2] && solo(w) ? c.self : c.say[w], s = tune(sec.say, k.hit, t, V, last ? 24 : 1.6); solo(w) ? ask(w, 'say', s, t) : askAll('say', s, t); } });
      add(k.roll, () => parts.roll(c.id, k.roll, S.spb));
      on(k.roll - .5, () => { still(); mood('dark'); S.step = 'tiptoe'; S.asking = c; spread(shuffle(T.order), [-.1, 1.1]); ui.ask(c.blank, (k.hit - S.e) * S.spb); });
      if (!o.opening && o.quick) on(k.roll + 8, () => spread(shuffle(T.order), [1.1, -.1]));
      if (c.id === 'doomed') on(k.hit - 9, () => B.whistle(9 * S.spb, at(k.hit - 9)));
      if (o.opening) { on(k.roll + 9, () => { S.coming = WANTS[c.id]; G.front(S.coming); }); on(k.hit - 5, () => { S.pull = 1; }); on(k.hit + (last ? 60 : 20), () => { S.pull = 0; }); }
      on(k.hit - LOCK, () => {
        who = o.opening ? WANTS[c.id] : lit(); S.picks[i] = who; S.coming = null; S.asking = null; ui.lock(who); o.onPick?.(i, who);
        text = c.self && who === S.picks[2] && solo(who) ? c.self : c.say[who]; say = tune(sec.say, k.hit, text, V, last ? 24 : 1.6);
        B.add(parts.say(c.id, k.hit, text, V, who, S.spb), S.t0, S.spb); if (last) B.add(parts.hold(q.hold, o.opening || S.glad > 3), S.t0, S.spb);
        if (who === 'len' && c.id === 'heir') P.len.muffled = false;
        if (solo(who)) sing(who, 'say', say, text); else chorus('say', say, text); words(text, say, solo(who) ? who : 'company', [c.role, L.NAMES[who]]); if (c.id === 'doomed') piano(who, Math.max(.2, at(k.hit) - now()));
      });
      on(k.hit, () => { mood(c.id, 1); G.now.spot = calm ? 1.2 : 2.4; if (last && !calm) G.zoom = .34; S.step = last ? 'still' : 'react'; award(i, who); if (last && who === 'tibbs') { P.tibbs.go(.2, 2.2, 1.9); S.pull = 1; } if (last) PEOPLE.forEach((u) => { P[u].bowT = 0; }); });
      if (c.id === 'beloved') on(k.hit + 11, () => { const a = S.picks[2], b = who; if (a !== b && CAST.includes(a) && CAST.includes(b) && !(HORSE.includes(a) && HORSE.includes(b))) { const w = HORSE.includes(b) ? 2.5 : 1.35, s = P[a].x < P[b].x ? -1 : 1, x = clamp(P[b].tx + s * w, -5, 5.4); if (HORSE.includes(a)) { P.len.go(x - (s < 0 ? 1.4 : 0), 1.4, 4); P.bernard.go(x + (s < 0 ? -.15 : 1.25), 1.4, 4); } else P[a].go(x, 1.5, 4); } });
      on(k.hit + 3, () => choir.forget('|say|')); if (c.tag) { const s = tune(sec.tag, k.tag, [c.tag], V); on(k.hit + 4, () => askAll('tag', s, [c.tag])); add(k.tag, () => parts.tag(c.id, k.tag, [c.tag], V)); on(k.tag - 3.4, () => { chorus('tag', s, [c.tag]); words([c.tag], s, 'company'); }); on(k.tag - 1, () => { still(); S.step = 'hop'; mood('intro'); }); }
    });
    // the last note, and home
    on(q.hold + 7, () => { G.look.wash = .55; G.look.hemi = .5; G.look.col = col('#ffd9a0'); G.look.foot = o.opening ? .9 : .3; S.step = 'arms'; }); on(q.hold + 14, () => { G.look.wash = 1.3; G.look.hemi = .75; petals(o.opening ? 90 : 12 + S.glad * 14); });
    if (o.opening) { const s = tune(SONG.outro, q.outro, L.OUTRO, V); [0, 1].forEach((h) => { const t = L.OUTRO.slice(h * 2, h * 2 + 2), z = s.filter((x) => (x.line >> 1) === h).map((x) => ({ ...x, line: x.line % 2 })); on(q.hold + 2, () => askAll('outro' + h, z, t)); on(q.outro + h * 24 - 3.4, () => { chorus('outro' + h, z, t); words(t, z, 'company'); }); }); add(q.outro, () => parts.outro(q.outro, L.OUTRO, V)); on(q.outro - 1.5, () => { still(); S.pull = 0; mood('intro'); G.look.foot = .9; S.step = 'hop'; spread(['captain', 'crake', 'flo', 'wilf', 'horse'], [.3, .9]); }); on(q.outro + 24, () => petals(60)); }
    add(q.button, () => parts.button(q.button)); on((o.opening ? q.outro : q.button) - 1, () => { G.zoom = 0; }); on(q.button - .5, () => { still(); S.step = 'tada'; S.pull = 0; }); on(q.button + 3, () => { PEOPLE.forEach((u) => { arms(u, 2.3); P[u].squash = 1.2; }); if (!calm) G.shake = .12; petals(o.opening ? 60 : S.glad * 8); });
    on(q.button + 7, () => { const n = happy(S.picks).length; if (o.opening) B.applause(.9, 14); else if (n) B.applause(.1 + n * .12, 2.6 + n * .5); else B.clap1(now() + .4, 4); still(); G.playing = false; });
    on(q.button + 10, () => PEOPLE.forEach((u) => { P[u].bowT = 1; })); on(q.button + (o.opening ? 17 : 14), () => { PEOPLE.forEach((u) => { P[u].bowT = 0; }); }); on(q.button + 17, () => { G.curtainT = 1; B.curtain(.6); });
    on(q.button + 24, () => { const p = S.picks, f = o.done; S = null; ui.quiet(); f?.(p); }); S.run.sort((a, b) => a.e - b.e);
  }
  const petals = (n) => G.toss(calm ? Math.min(n, 14) : n, v.set(0, 7.2, 2.2), [12, 1, 1.4], [1.5, .5], SCRAPS.last, { s: 1.15, drag: 3.2 });
  function mood(id, after) { const k = G.look; if (id === 'dark') { k.wash = .06; k.hemi = .17; k.col = col('#8fa0ff'); k.spot = 1.15; k.foot = S.opening ? .12 : 0; return; } const m = MOOD[id]; k.wash = after ? m[3] : m[0]; k.hemi = after && id === 'last' ? .2 : m[1]; k.col = col(after ? m[4] : m[2]); k.spot = 1; k.foot = S.opening ? (id === 'last' ? .1 : .55) : 0; }

  // ---- every frame ----
  function step(e, dt) { // the dancing
    const s = S.step, b = e / 3, w = Math.abs(Math.sin(b * Math.PI)), alt = Math.floor(b) % 2 ? 1 : -1, who = S.picks[S.cue];
    CAST.forEach((u, i) => { const p = P[u], me = u === who && s === 'react'; p.jump = 0;
      if (s === 'hop') { p.jump = w * (calm ? .06 : .3); const k = (i + Math.floor(b)) % 2; arms(u, k ? 1.7 : .4, k ? .4 : 1.7); }
      else if (s === 'galop') { p.jump = w * .12; p.tilt = alt * .05; arms(u, .5 + w * .5); }
      else if (s === 'march') { p.jump = w * .1; arms(u, alt > 0 ? 1 : .1, alt > 0 ? .1 : 1); }
      else if (s === 'sneak') { p.tilt = Math.sin(b * Math.PI / 2) * .1; arms(u, .9, .25 + w * .3); }
      else if (s === 'sway') { p.tilt = Math.sin(b * Math.PI / 2) * .06; arms(u, .35 + .2 * Math.sin(b * Math.PI / 2)); }
      else if (s === 'gallop') { p.jump = w * .07; arms(u, 1.2 + w * .6); }
      else if (s === 'arms') arms(u, 1.2 + .8 * Math.sin(Math.min(1, (e - S.q.hold - 7) / 14) * 1.5));
      else if (me) p.jump = w * .1;
      if (p.flat && e > p.flat) { p.flat = 0; p.squash = .5; G.front(u); p.go(clamp(p.x + 1.2, -5.2, 5.4), 1.65, 2.4); if (HORSE.includes(u)) P[u === 'len' ? 'bernard' : 'len'].go(p.tx + (u === 'len' ? 1.25 : -1.25), 1.65, 2.4); p.dead = 1; if (!p.halo) { p.halo = 1; G.lower('halo', anchorFor(u, 'crown'), { who: u, off: [0, .34, .14] }); } }
    });
    for (const u of ['cat', 'tibbs', 'maestro']) { const p = P[u]; if (p.flat && e > p.flat) { p.flat = 0; p.squash = .5; G.front(u); G.lower('halo', anchorFor(u, 'crown'), { who: u, off: [0, .3, .14] }); if (u === 'cat') p.y = 1.7; if (u !== 'maestro') p.go(p.x + .9, p.z + .5, 1.5); } }
  }
  const mouth = (m, t) => { const a = m.r.mouth; let i = m.i ?? 0; while (i < a.length - 1 && a[i + 1][0] <= t) i++; m.i = i; const [t0, o, w] = a[i], n = a[i + 1]; if (!n) return [o, w]; const k = clamp((t - t0) / Math.max(.001, n[0] - t0)); return [lerp(o, n[1], k), lerp(w, n[2], k)]; };
  function cat(dt, t) { const p = P.cat; if (p.y > 0 && !p.flat) p.y = Math.max(0, p.y - dt * 1.4); const l = G.aim, on = G.onT && Math.abs(l.z - .5) < .6 && l.y < 1.7 && Math.abs(l.x - p.x) < 3.4 && Math.abs(l.x) < 6.3; // cats and lights
    if (on) { p.go(l.x + Math.sin(t * 3) * .12, 1.85, 3.6); p.pause = 1.2; } else if (Math.abs(p.tx - p.x) < .1) { p.pause = (p.pause ?? 0) - dt; if (p.pause < 0) { p.pause = rnd(1, 5); p.go(rnd(-6, 6), 1.85, rnd(.8, 1.7)); } } }

  function update(dt) {
    const t = now(); let e = 0; for (const f of T.fx) { f.t += dt; f.f(Math.min(1, f.t / f.d)); } T.fx = T.fx.filter((f) => f.t < f.d); choir.tick();
    PEOPLE.forEach((u) => { P[u].open = 0; }); ['ghost', 'maestro', 'cat'].forEach((u) => { P[u].open = 0; }); G.beat = 0;
    if (S) {
      e = S.e = (t - S.t0) / S.spb; while (S && S.run.length && S.run[0].e <= e) S.run.shift().f(); if (!S) return; B.tick();
      G.beat = Math.exp(-(((e % 3) + 3) % 3) * 1.6); step(e, dt); P.maestro.armT[0] = 1.2 + Math.sin(e * Math.PI / 3) * .7; P.maestro.armT[1] = 1.2 + Math.cos(e * Math.PI / 3) * .7;
      S.mouths = S.mouths.filter((m) => t < m.t + m.r.data.length / 24000 + .1); for (const m of S.mouths) if (t >= m.t) { const [o, w] = mouth(m, t - m.t); for (const id of m.ids) { const quiet = id === 'tibbs*', p = P[quiet ? 'tibbs' : id]; if (quiet && S.mouths.some((q) => q.ids.includes('tibbs'))) continue; p.open = quiet ? o * .5 : o; p.wide = w; } }
      const c = S.caps.findLast((q) => e >= q.from && e < q.to); if (S.asking) { /* the question's up */ } else if (c) { let k = null; for (const x of c.syl) if (x.t <= e + .15) k = x; ui.sung(c, k ? k.line : 0, k ? k.word : -1); } else ui.sung(null);
      if (S.coming) { const u = S.coming, slow = u === 'crake' || u === 'tibbs', x = clamp(G.aim.x, -5, 5); if (HORSE.includes(u)) { P.len.go(clamp(x, -5, 4), 1.5, 7); P.bernard.go(clamp(x, -5, 4) + 1.25, 1.5, 7); } else P[u].go(x, 1.5, slow ? 3.4 : 7); }
      if (S.pull) { const u = S.picks[S.cue] ?? S.coming ?? WANTS[S.asking?.id]; if (u && P[u]) G.assistAt = (o) => P[u].anchor('chest', o); G.assist = lerp(G.assist, G.assistAt ? 1 : 0, clamp(dt * 3)); } else G.assist = lerp(G.assist, 0, clamp(dt * 2));
    }
    const id = T.lit = lit(), eyes = v.copy(G.aim); if (S?.asking) ui.guess(id);
    for (const u in P) { const p = P[u], near = T.near[u] < .9; p.look.copy(near ? LAMP : eyes); if (near && S?.asking && PEOPLE.includes(u) && u === id) arms(u, .5 + .3 * Math.sin(t * 9)); }
    if (S && S.step === 'react' && S.picks[S.cue] && P[S.picks[S.cue]]) { const w = P[S.picks[S.cue]]; PEOPLE.forEach((u) => { if (P[u] !== w) P[u].look.set(w.x, w.y + 2, w.z); }); }
    cat(dt, t); T.gh = lerp(T.gh ?? 0, T.near.ghost < .95 || S?.house ? .92 : .05 + .05 * Math.sin(t * .9), clamp(dt * 5)); P.ghost.opacity(T.gh); P.ghost.y = 3.35 + Math.sin(t * 1.1) * .08;
    if (S?.asking || !S) { const q = v2.copy(id === 'moon' ? G.moon.position : id === 'nobody' ? G.aim : P[id].anchor('chest', v2)); ui.plate?.(id, G.project(q)); } else ui.plate?.(null);
    if (!S?.asking && !G.moonBusy) G.moonHome.x = Math.sin(t * .05 + 1) * 3.1;
  }
  return { start, update, places, still, arms, spread, petals, mood: (...a) => { S ? mood(...a) : (S = {}, mood(...a), S = null); }, stop() { if (!S) return; S = null; B.stop(.3); G.playing = false; G.link = null; G.assist = 0; G.zoom = 0; still(); ui.quiet(); }, get on() { return !!S; }, get e() { return S?.e; }, get lit() { return T.lit; }, get S() { return S; }, T };
}
