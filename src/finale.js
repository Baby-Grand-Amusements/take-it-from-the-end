// The curtain call. Somebody from thirty-two of the games made this week, and then one more person.
import { THREE, clamp, lerp, ease } from './stage.js';
import { CAMEOS } from './cameos.js';
import { cut } from './paper.js';
import { parts } from './score.js';

const V3 = THREE.Vector3, CREAM = ['#fffaf0', '#f6e3a6', '#e98a7a', '#e2b23a', '#8fd4e8', '#d8334a'];
// across, and back: between the wings and the top step, with neighbours well clear of each other
const COMPANY = [['wilf', -4.35, -1.6], ['crake', -2.95, -1.36], ['captain', -1.55, -1.62], ['tibbs', -.42, -1.12], ['flo', 1, -1.32], ['len', 2.7, -1.65], ['bernard', 3.79, -1.65]];
export const BPM = 122, CAMEO_BARS = 2;

export function makeFinale({ G, B, ui, show, now, calm = false }) {
  const P = G.P; let S = null, cast = null, risers = null, lamp = null, naps = null;
  const v = new V3();
  function build() { // cut the paper out once, a few at a time, while the audience is clapping
    risers = [[-.75, 2.35], [-.25, 1.55], [.3, .78]].map(([z, h], i) => { const c = cut(1200, 90, (p) => { p.p('M4 4 H1196 V88 H4z', ['#6a1c28', '#7a2030', '#8f2430'][i], 3.4).p('M4 4 H1196 V22 H4z', '#e2b23a', 3); for (let x = 40; x < 1190; x += 92) p.p(`M${x} 36 h64 v38 h-64z`, null, 2.4, { ink: '#e2b23a' }); }, 0); const o = G.cutout(c, 12.2, { h: .92 }); o.position.set(0, -4, z); o.userData.y = h - .92; G.scene.add(o); return o; });
    cast = CAMEOS.map((c, i) => ({ ...c, i, x: 0, y: 0, z: 0, hop: 0, o: null }));
    // three rows, as even as they'll go, filled from the back, middle outwards; each arrival stands a card's width in front of the last
    const most = Math.ceil(cast.length / 3), row = (r) => cast.slice(r * most, (r + 1) * most).length, spot = (k, n) => (n % 2 ? (k % 2 ? 1 : -1) * Math.ceil(k / 2) : (k % 2 ? 1 : -1) * (Math.floor(k / 2) + .5)) * 10.2 / (n - 1);
    cast.forEach((c, i) => { const r = Math.floor(i / most); c.slot = new V3(spot(i % most, row(r)), [1.55, .78, 0][r], [-.6, -.1, .48][r] + (i % most) * .018); c.k = 1 / 182 * (r === 2 ? 1 : .96); });
  }
  const make = (c) => { const k = cut(c.w, c.h, c.draw, 5, 10), g = new THREE.Group(), m = G.cutout(k, k.width * c.k, { glow: .05 }); g.add(m); G.scene.add(g); c.o = g; g.visible = false; G.renderer.initTexture(m.material.map); };
  const on = (t, f) => { S.run.push({ t, f }); S.run.sort((a, b) => a.t - b.t); };

  function start(done) {
    S = { t: 0, run: [], done, last: now() }; if (!cast) build(); G.pointed = 1; show.places(); G.curtainT = G.curtainY = 1; Object.assign(G.look, { wash: 1.25, hemi: .75, foot: 1, spot: 1 }); G.look.col.set('#ffe0ac'); G.rows.forEach((r) => { r.heads.visible = true; });
    const line = [['wilf', -4.9, .4], ['crake', -3.3, .7], ['captain', -1.8, .4], ['flo', 1.75, .7], ['len', 3.5, .3], ['bernard', 4.75, .3]]; line.forEach(([u, x, z]) => P[u].place(x, z)); P.len.parts.head.visible = true; P.tibbs.place(-.15, 1.1); P.cat.place(-5.6, 1.85); P.ghost.opacity(1); G.link = [(o) => P.captain.anchor('chest', o), (o) => P.crake.anchor('chest', o)]; G.linkAge = 2;
    const bow = (a) => ['wilf', 'crake', 'captain', 'flo', 'len', 'bernard', 'tibbs'].forEach((u) => { P[u].bowT = a; }), up = (a) => ['wilf', 'crake', 'captain', 'flo', 'len', 'bernard'].forEach((u) => show.arms(u, a));
    B.applause(.95, 17); on(.6, () => { G.curtainT = 0; B.curtain(.6); }); on(2.6, () => bow(1)); on(4, () => { bow(0); show.petals(70); }); on(5, () => { P.tibbs.go(-.15, 2.35, 1.6); up(1.5); ui.title('Miss Tibbs', 'who knew all of it'); }); on(6.2, () => { P.tibbs.bowT = 1; show.petals(90); }); on(7.8, () => { P.tibbs.bowT = 0; up(0); });
    on(9, () => { ui.title('And everybody else', 'who worked at Christmas'); G.look.wash = .5; G.look.hemi = .45; G.link = null; COMPANY.forEach(([u, x, z]) => P[u].go(x * 1.12, z, 5)); show.still(); });
    CAMEOS.forEach((c, i) => on(1 + i * .28, () => make(cast[i])));
    on(10.4, () => { S.rise = 0; }); on(11.2, () => { S.music = now() + .5; S.spb = 60 / BPM / 3; const bars = cast.length * CAMEO_BARS + 2; B.level = 6; B.add(parts.bows(0, bars), S.music, S.spb); B.add(parts.button(bars * 6), S.music, S.spb); G.playing = true; G.look.wash = 1.25; G.look.hemi = .75; S.bars = bars; B.applause(.22, 40); });
  }
  function you() { // the lights come round
    const t = S.t; B.applause(1, 9); G.shake = calm ? 0 : .16; show.petals(120); S.all = 1;
    on(t + 5.2, () => { ui.title('', ''); G.look.wash = .3; G.look.hemi = .3; G.look.spot = 1; S.hush = 1; B.sea.gain.setTargetAtTime(.1, now(), .5); });
    on(t + 6.6, () => ui.title('“And who’s on the lamp?”', 'Mrs. Pargeter, stalls')); on(t + 9.2, () => { S.turn = 1; G.onT = 0; ui.glow(1); B.click(.7); });
    on(t + 11, () => ui.bow(() => { S.bowed = 1; const b = S.t; ui.title('', ''); B.applause(1.3, 12, now(), 1); B.thud(.3); G.toss(calm ? 20 : 260, v.set(0, 5, 10), [16, 3, 8], [6, 3], CREAM, { s: 1.6, drag: 1.3 }); show.petals(calm ? 14 : 90); S.all = 1;
      on(b, () => { G.camYT = -6; }); on(b + 1.5, () => { G.camYT = 0; }); on(b + 4.4, () => { G.camYT = -4; }); on(b + 5.4, () => { G.camYT = 0; }); on(b + 7.5, () => ui.black(1)); on(b + 10.5, ghostlight); }));
  }
  function clear() { cast?.forEach((c) => { if (c.o) c.o.visible = false; }); risers?.forEach((o) => { o.position.y = -4; }); G.sweep(); G.clearProps(); G.link = null; G.playing = false; }
  function hide(yes) { for (const u of ['wilf', 'crake', 'captain', 'flo', 'len', 'bernard', 'tibbs', 'maestro', 'cat']) P[u].root.visible = !yes; G.tibbsLamp.visible = G.boss.visible = G.bossLamp.visible = !yes; G.rows.forEach((r) => { r.heads.visible = false; }); G.boxFolk.forEach((o) => { o.visible = false; }); G.players.forEach((o) => { if (yes) o.visible = o.userData.g.visible = false; }); }
  function ghostlight() { // the one lamp a theatre leaves on
    S.music = 0; clear(); hide(true); S.quiet = 1; G.camYT = 0; G.onT = 1; Object.assign(G.look, { wash: 0, hemi: .1, foot: 0, spot: .75 }); G.look.col.set('#8fa0ff'); B.house.gain.value = 0; B.sea.gain.setTargetAtTime(.16, now(), 1);
    if (!lamp) { lamp = new THREE.Group(); const c = cut(120, 420, (p) => { p.p('M20 410 Q60 384 100 410z', '#2b2530', 3.4).l('M60 396 V96', 9).l('M60 396 V96', 4, '#6b7a80').c(60, 66, 30, '#fff3c4', 3.4, 34).l('M50 70 q10 -16 20 0', 3, '#e8a22c').p('M48 94 h24 v18 h-24z', '#8a8a86', 3); }, 4, 6); lamp.add(G.cutout(c, .82, { glow: .35 })); const g = G.sprite('#ffdf9a', 6.5, .75); g.position.set(0, 2.35, .1); lamp.add(g); const l = new THREE.PointLight('#ffd58a', 26, 14, 1.5); l.position.set(0, 2.4, .9); lamp.add(l); lamp.userData.l = l; lamp.position.set(-.6, 0, .6); G.scene.add(lamp);
      const nap = (open) => G.cutout(cut(230, 130, (p) => { p.p('M20 104 Q10 44 86 34 Q186 26 206 84 Q212 122 170 122 L52 124 Q24 124 20 104z', '#d98a3f', 3.4, { hatch: [80, 34, 206, 124, 7, .3, 1.1] }).l('M112 36 l-4 24 M136 36 l0 24 M160 42 l4 22', 5, '#a85f24').p('M204 96 Q206 132 150 128 Q96 126 70 120 Q110 108 150 112 Q182 112 204 96z', '#c97a32', 3).p('M22 88 L18 50 L42 64 Q58 58 72 64 L96 48 L94 88 Q92 116 58 116 Q24 114 22 88z', '#d98a3f', 3.2); open ? p.eye(74, 86, 8) && p.c(75, 87, 3, '#241a1c', 0, 7) : p.l('M66 88 q8 6 16 0', 3); p.l('M34 88 q8 6 16 0', 3).p('M54 96 h9 l-4.5 5z', '#e98a7a', 2); }, 4, 6), 1.25, { glow: .05 }); naps = [nap(0), nap(1)]; naps.forEach((n) => { n.position.set(.75, 0, 1.2); G.scene.add(n); }); }
    lamp.visible = true; naps[0].visible = true; naps[1].visible = false; G.moonBusy = false; G.moonMat.emissiveIntensity = 1; G.curtainT = G.curtainY = 0; ui.black(0); ui.glow(0); on(S.t + 2.4, () => S.done?.());
  }
  function update(dt) {
    if (!S) return; S.t += dt; while (S && S.run.length && S.run[0].t <= S.t) S.run.shift().f(); if (!S) return; B.tick(); const t = S.t;
    if (S.rise !== undefined && risers && !S.quiet) { S.rise += dt; risers.forEach((o, i) => { o.position.y = lerp(-2.4, o.userData.y, ease((S.rise - i * .15) / .8)); }); const k = ease(S.rise / .9); for (const [u] of COMPANY) P[u].y = 2.35 * k; G.moonHome.set(3.4, 5.1, -4.3); }
    if (S.music) {
      const e = (now() - S.music) / S.spb, bar = e / 6; G.beat = Math.exp(-(((e % 3) + 3) % 3) * 1.6); const w = Math.abs(Math.sin(e / 3 * Math.PI)); P.maestro.armT[0] = 1.2 + Math.sin(e) * .6; P.maestro.armT[1] = 1.2 - Math.sin(e) * .6;
      const soft = (k, to) => { S[k] = lerp(S[k] ?? 0, to, clamp(dt * 5)); }; soft('hop', e < S.bars * 6 + 4 ? 1 : 0); soft('joy', S.all && !S.hush ? 1 : 0); soft('glee', S.bowed ? 1 : 0); // nobody starts or stops with a jolt
      let name = null; cast.forEach((c, i) => { if (!c.o) return; const b = bar - 1 - i * CAMEO_BARS, side = i % 2 ? 1 : -1; if (b < -1.4) return; c.o.visible = true; let rot = 0, big = 1;
        if (b < 0) { c.x = lerp(side * 8.6, 0, ease((b + 1.4) / 1.4)); c.y = w * .34; c.z = 1.6; rot = side * .09 * Math.sin(e / 3 * Math.PI); big = 1.2; } // on they come
        else if (b < 1) { c.x = 0; c.y = Math.abs(Math.sin(b * Math.PI * 2)) * .42; c.z = 1.6; rot = Math.sin(b * Math.PI * 4) * .07; big = lerp(1.2, 1.35, ease(b * 5)); } // a turn in the middle
        else if (b < 2) { const u = ease(b - 1); c.x = lerp(0, c.slot.x, u); c.y = lerp(0, c.slot.y, u) + Math.sin(u * Math.PI) * 1.3; c.z = lerp(1.6, c.slot.z, u); rot = -side * Math.sin(u * Math.PI) * .25; big = lerp(1.35, 1, u); } // and over the others' heads to a place on the steps
        else { c.lit = G.onT && G.offAxis(v.set(c.slot.x, c.slot.y + .7, c.slot.z)) < .55 ? 1 : 0; c.hop = lerp(c.hop, c.lit, clamp(dt * 8)); c.x = c.slot.x; c.y = c.slot.y + w * .1 * S.hop + Math.abs(Math.sin(t * 7)) * .22 * c.hop + Math.abs(Math.sin(t * 6 + i)) * .16 * S.joy; c.z = c.slot.z; rot = Math.sin(t * 2 + i) * .02 * clamp(b - 2); }
        c.o.position.set(c.x, c.y, c.z); c.o.rotation.z = rot; c.o.scale.setScalar(big); if (b > -.12 && b < CAMEO_BARS - .15) name = c.name; if (!c.hit && b >= 0) { c.hit = 1; if (!calm) G.toss(16, v.set(0, 1.4, 2), [1.4, .8, .3], [3.6, 4.4], CREAM); } });
      if (!S.all) { if (name !== S.name) { S.name = name; ui.title(name ?? '', ''); } } else if (!S.hush) { const l = cast.find((c) => c.lit); ui.title(l ? l.name : 'Everybody', ''); }
      COMPANY.forEach(([u], i) => { if (!S.hush) { const k = (i + Math.floor(e / 3)) % 2; show.arms(u, k ? 1.6 : .5, k ? .5 : 1.6); P[u].open = S.all ? .5 : 0; } else { show.arms(u, S.turn ? (S.bowed ? 1.9 : 1.2) : 0); P[u].open = S.bowed ? .6 : 0; } P[u].jump = w * .08 * S.hop + Math.abs(Math.sin(t * 7 + i)) * .14 * S.glee; });
      if (!S.end && e > S.bars * 6 + 4) { S.end = 1; G.playing = false; you(); }
    }
    for (const u in P) P[u].look.copy(S.turn || S.t < 9 ? G.cam.position : G.aim); if (S.quiet) { const lit = G.onT && G.offAxis(v.set(.75, .4, 1.2)) < .6; naps[1].visible = lit; naps[0].visible = !lit; lamp.userData.l.intensity = 26 + Math.sin(t * 13) * 1.2 + Math.sin(t * 7.3) * .8; }
  }
  function strike() { if (!S) return; S = null; clear(); hide(false); if (lamp) { lamp.visible = false; naps.forEach((n) => { n.visible = false; }); } P.wilf && ['wilf', 'crake', 'captain', 'flo', 'len', 'bernard', 'tibbs'].forEach((u) => { P[u].y = 0; }); G.camYT = 0; G.onT = 1; cast?.forEach((c) => { c.hit = 0; }); B.sea.gain.setTargetAtTime(.05, now(), .5); ui.glow(0); ui.black(0); ui.title('', ''); }
  return { start, update, strike, build, get on() { return !!S; }, get S() { return S; } };
}
