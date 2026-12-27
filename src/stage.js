// The theatre in three dimensions: flat cards, stood up and lit.
import * as THREE from 'three';
import { CAST, cut, canvas, Pen, INK } from './paper.js';
import * as SET from './set.js';
import { makeLayers } from './layers.js';

const PX = 1 / 185, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export { THREE, clamp, lerp, ease };
export const LAMP = new THREE.Vector3(-3.4, 9.6, 18.5);
export const BEAM_R = 1.3;

const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const Q = { glow: null };
export function card(c, w, { h = w * c.height / c.width, glow = 0, cast = true, solid = false, ox = 0, oy = 0, seg = 1 } = {}) {
  const t = tex(c), m = new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, ...(solid ? {} : { alphaTest: .5, alphaToCoverage: true }) });
  if (glow) { m.emissive = new THREE.Color(glow, glow, glow); m.emissiveMap = t; }
  const g = new THREE.PlaneGeometry(w, h, seg, 1); g.translate(ox, oy, 0); const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o;
}
// a card whose bottom middle is the origin
const stood = (c, w, o = {}) => card(c, w, { ...o, oy: (o.h ?? w * c.height / c.width) / 2 });
function glowSprite(col, size, a = 1) {
  if (!Q.glow) { const c = canvas(128, 128), g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,255,255,.55)'); r.addColorStop(.5, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); Q.glow = new THREE.CanvasTexture(c); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: Q.glow, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: a })); s.scale.setScalar(size); return s;
}

const mouthTex = () => { const c = canvas(96, 72), p = new Pen(c.getContext('2d')); p.c(48, 36, 42, '#4a1420', 5, 31).p('M16 24 Q48 2 80 24 L76 30 Q48 16 20 30z', '#fffaf0', 0); p.g.save(); p.g.beginPath(); p.g.ellipse(48, 36, 40, 29, 0, 0, 7); p.g.clip(); p.c(48, 66, 24, '#d8606a', 0, 18); p.g.restore(); return tex(c); };
const lineTex = () => { const c = canvas(96, 32), p = new Pen(c.getContext('2d')); p.l('M14 12 Q48 24 82 12', 8); return tex(c); };

export class Puppet {
  constructor(id, spec, scale = 1) {
    this.id = id; this.spec = spec; this.s = PX * scale; this.root = new THREE.Group(); this.flip = new THREE.Group(); this.root.add(this.flip); this.parts = {}; this.mats = [];
    const S = this.s, pad = 14, order = { tailp: -.05, armL: -.035, body: 0, head: .05, armR: .03 };
    for (const k of ['tailp', 'armL', 'body', 'armR', 'head']) {
      const q = spec[k]; if (!q) continue; const c = cut(q.w, q.h, q.draw, 5, pad), W = (q.w + pad * 2) * S, H = (q.h + pad * 2) * S, [px, py] = q.pivot ?? [0, 0];
      const m = card(c, W, { h: H, ox: W / 2 - (px + pad) * S, oy: -H / 2 + (py + pad) * S, glow: .035 }), g = new THREE.Group(); g.position.set(q.at[0] * S, -q.at[1] * S, order[k]); g.add(m); this.flip.add(g); this.parts[k] = g; g.userData.y = g.position.y; this.mats.push(m.material); if (q.hidden) g.visible = false;
    }
    const at = (x, y, z) => { const q = spec.head; return new THREE.Vector3((x - q.pivot[0]) * S, -(y - q.pivot[1]) * S, z); };
    if (spec.mouth) { const [x, y, w] = spec.mouth; Q.m ??= mouthTex(); Q.l ??= lineTex(); const mk = (t, W, H) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(W * S, H * S), new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: .1, depthWrite: false })); o.position.copy(at(x, y, .012)); o.receiveShadow = true; this.parts.head.add(o); this.mats.push(o.material); return o; }; this.mo = mk(Q.m, w * 1.5, w * 1.15); this.ml = mk(Q.l, w * 1.1, w * .4); this.mo.visible = false; }
    this.pup = (spec.eyes ?? []).map(([x, y]) => { const o = new THREE.Mesh(new THREE.CircleGeometry(5.4 * S, 14), new THREE.MeshBasicMaterial({ color: '#1c1214' })); if (spec.slit) o.scale.set(.62, 2, 1); o.position.copy(at(x, y, .014)); o.userData.p = o.position.clone(); this.parts.head.add(o); return o; });
    this.lids = (spec.eyes ?? []).map(([x, y]) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(27 * S, 27 * S), new THREE.MeshLambertMaterial({ color: spec.lid ?? '#e9c3a0' })); o.position.copy(at(x, y, .016)); o.visible = false; this.parts.head.add(o); return o; });
    Object.assign(this, { x: 0, y: 0, z: 0, tx: 0, tz: 0, speed: 3.2, hop: 0, dir: 1, face: 1, jump: 0, tilt: 0, squash: 1, sv: 0, open: 0, wide: .4, look: new THREE.Vector3(0, 4, 20), blink: Math.random() * 4, arm: [0, 0], armT: [0, 0], nod: 0, bow: 0, bowT: 0, mood: '', seed: Math.random() * 9, lit: 0, dead: 0 });
  }
  place(x, z, y = 0) { this.x = this.tx = x; this.z = this.tz = z; this.y = y; this.put = 1; return this; }
  go(x, z = this.tz, speed = 3.2) { this.tx = x; this.tz = z; this.speed = speed; return this; }
  anchor(k, v = new THREE.Vector3()) {
    const S = this.s, sp = this.spec; this.root.updateMatrixWorld();
    if (k === 'crown' && this.parts.head.visible) { const q = sp.head; v.set((sp.crown[0] - q.pivot[0]) * S, -(sp.crown[1] - q.pivot[1]) * S, .05); return this.parts.head.localToWorld(v); }
    v.set(sp.chest[0] * S, -sp.chest[1] * S * (k === 'crown' ? 1.5 : 1), .08); return this.flip.localToWorld(v);
  }
  /** how far this one sticks out, left and right, with the arms where they are and where they're going */
  reach(dt) {
    const S = this.s, q = this.spec; if (!this.wide0) { const side = (k) => { const p = q[k]; if (!p) return [0, 0]; const x = p.at[0] - (p.pivot?.[0] ?? 0); return [-x, x + p.w]; }, b = side('body'), h = side('head'), l = Math.max(b[0], h[0]) * .9, r = Math.max(b[1], h[1]) * .9; this.wide0 = q.jaw || q.tail ? [l * S, r * S] : [Math.max(l, r) * S, Math.max(l, r) * S]; this.out = 0; }
    let a = 0; for (const [i, k] of ['armL', 'armR'].entries()) if (q[k]) { const w = Math.min(1.57, Math.max(this.arm[i], this.armT[i], 0)); a = Math.max(a, (Math.abs(q[k].at[0]) + (q[k].h - q[k].pivot[1]) * Math.sin(w) + q[k].w * .3) * S); }
    this.out = Math.max(a, this.out - dt * .6); const m = .08 + Math.abs(this.tilt) * 1.6 + (Math.abs(this.tx - this.x) > .05 ? .1 : 0); return [Math.max(this.wide0[0], this.out) + m, Math.max(this.wide0[1], this.out) + m];
  }
  update(dt, t, beat) {
    const dx = this.tx - this.x, dz = this.tz - this.z, d = Math.hypot(dx, dz), P = this.parts;
    if (d > .02) { const st = Math.min(d, this.speed * dt); this.x += dx / d * st; this.z += dz / d * st; this.hop += dt * (6 + this.speed * 1.5); if (Math.abs(dx) > .15) this.dir = Math.sign(dx); } else { this.hop = lerp(this.hop, Math.round(this.hop / Math.PI) * Math.PI, clamp(dt * 8)); if (this.home) this.dir = this.home; }
    const moving = d > .05, hp = Math.abs(Math.sin(this.hop)), idle = Math.sin(t * 1.7 + this.seed);
    this.face = lerp(this.face, this.spec.jaw || this.spec.tail ? 1 : this.dir, clamp(dt * 11)); this.flip.scale.x = Math.abs(this.face) < .08 ? .08 : this.face;
    for (let n = Math.ceil(dt / .02), h = dt / n; n--;) { this.sv += ((1 - this.squash) * 190 - this.sv * 13) * h; this.squash = clamp(this.squash + this.sv * h, .1, 1.5); }
    const bob = this.dead ? 0 : (beat ?? 0) * .022; this.flip.scale.y = this.squash * (1 + bob); this.root.position.set(this.x, this.y + this.jump + hp * .14 * (moving ? 1 : .4), this.z);
    this.bow = lerp(this.bow, this.bowT, clamp(dt * 7)); this.flip.rotation.z = Math.sin(this.hop) * .075 + this.tilt + idle * .006; this.flip.rotation.x = this.bow * .46; this.root.scale.z = lerp(1, .07, clamp(this.bow * 5)); // a bow is shorter and lower, but it's only card: it doesn't lean out over the one in front
   
    if (P.head) { P.head.rotation.z = lerp(P.head.rotation.z, this.nod + idle * .022 + (this.open > .1 ? Math.sin(t * 9 + this.seed) * .028 : 0), clamp(dt * 10)); P.head.rotation.x = this.bow * .34; if (this.jaw) P.head.rotation.z -= this.open * .1; }
    for (const [i, k] of ['armL', 'armR'].entries()) if (P[k]) { this.arm[i] = lerp(this.arm[i], this.armT[i], clamp(dt * 9)); P[k].rotation.z = (i ? 1 : -1) * (this.arm[i] + Math.sin(t * 2.1 + this.seed + i) * .035); }
    if (P.tailp) P.tailp.rotation.z = Math.sin(t * 2.4) * .22;
    if (this.mo) { const o = this.open; this.mo.visible = o > .07; this.ml.visible = !this.mo.visible; this.mo.scale.set(.62 + .5 * this.wide, clamp(o, .12, 1.1), 1); }
    if (this.pup.length) { const h = this.root.position, vx = clamp((this.look.x - h.x) * .22, -1, 1) * Math.sign(this.flip.scale.x), vy = clamp((this.look.y - h.y - 2) * .16, -1, 1); this.pup.forEach((p) => p.position.set(p.userData.p.x + vx * 4.6 * this.s, p.userData.p.y + vy * 4 * this.s, p.userData.p.z)); }
    this.blink -= dt; const shut = (this.blink < .12 && this.blink > 0) || this.shut; if (this.blink < 0) this.blink = 1.6 + Math.random() * 4; this.lids.forEach((l) => { l.visible = false; }); this.pup.forEach((p) => { p.scale.y = (this.spec.slit ? 2 : 1) * (shut ? .12 : 1); });
  }
  opacity(o) { this.mats.forEach((m) => { m.transparent = o < .99; m.opacity = o; m.alphaTest = Math.max(.02, .5 * o); }); this.pup.forEach((p) => { p.material.transparent = true; p.material.opacity = o; }); this.root.visible = o > .02; }
}

export function makeStage(el, { low = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.setClearColor('#0a0709');
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1.6, 4, 60), G = { renderer, scene, cam, t: 0, beat: 0 }; scene.fog = new THREE.Fog('#0a0709', 26, 48);
  // ---- light ----
  const hemi = new THREE.HemisphereLight('#8fa9d8', '#3a2426', .5), wash = new THREE.DirectionalLight('#ffe2b0', 1), foot = new THREE.SpotLight('#ffcf8a', 0, 0, .95, .8, 0), spot = new THREE.SpotLight('#fff2d2', 4.4, 0, .062, .22, 0);
  wash.position.set(3, 9, 14); wash.target.position.set(0, 2, -1); foot.position.set(0, -.5, 7.2); foot.target.position.set(0, 3.6, -4); spot.position.copy(LAMP);
  for (const [l, n, near, far, r] of [[spot, low ? 512 : 1024, 8, 40, 2], [foot, 512, 2, 20, 3]]) { l.castShadow = true; l.shadow.mapSize.set(n, n); l.shadow.camera.near = near; l.shadow.camera.far = far; l.shadow.radius = r; l.shadow.bias = -.002; l.shadow.normalBias = .02; }
  if (low) foot.castShadow = false; scene.add(hemi, wash, wash.target, foot, foot.target, spot, spot.target); Object.assign(G, { hemi, wash, foot, spot });
  // ---- the building ----
  const put = (o, x, y, z, p = scene) => { o.position.set(x, y, z); p.add(o); return o; };
  put(card(SET.backdrop(), 16.8, { solid: true, cast: false, glow: .05 }), 0, 3.4, -5);
  G.moon = new THREE.Group(); { const m = card(SET.moon(), 1.75, { glow: .5 }); G.moon.add(m); G.moonMat = m.material; G.moonEyes = [-.236, .238].map((x) => { const p = new THREE.Mesh(new THREE.CircleGeometry(.05, 14), new THREE.MeshBasicMaterial({ color: '#1c1214' })); p.position.set(x, .036, .02); p.userData.x = x; G.moon.add(p); return p; }); const rope = new THREE.Mesh(new THREE.PlaneGeometry(.035, 5), new THREE.MeshLambertMaterial({ color: '#c9a46a' })); rope.position.set(0, 3.3, -.01); G.moon.add(rope); G.moonGlow = put(glowSprite('#ffe9a8', 5, .3), 0, 0, -.1, G.moon); G.moonHome = new THREE.Vector3(2.9, 4.75, -4.3); put(G.moon, 2.9, 4.75, -4.3); }
  G.ship = put(card(SET.ship(), 1.5), -1.5, 1.25, -3.95);
  G.waves = [0, 1, 2].map((k) => put(card(SET.wave(k), 19), 0, .85 - k * .34, -4.1 + k * .55));
  { const f = card(SET.floor(), 15, { h: 8.2, solid: true, cast: false }); f.rotation.x = -Math.PI / 2; put(f, 0, 0, -1.1); }
  SET.wings.forEach((w, i) => { const side = i < 3 ? -1 : 1, k = i % 3; const o = stood(w(), [3.7, 3.2, 2.9][k], { glow: .05 }); put(o, side * [6.55, 5.7, 5.0][k], 0, [-.7, -1.9, -2.9][k]); });
  G.borders = [[0, 1.75, 6.15], [1, -.4, 6.45], [2, -2.4, 6.6]].map(([k, z, y]) => put(card(SET.border(k), 14.4), 0, y, z));
  const arch = put(card(SET.arch(), SET.ARCH.w, { h: SET.ARCH.h, glow: .02 }), 0, SET.ARCH.y0 + SET.ARCH.h / 2, 2); arch.material.alphaTest = .5; G.arch = arch;
  put(card(SET.front(), 27, { h: 2.1, glow: .03 }), 0, -1.06, 3);
  G.boxes = [[-9.55, 4.55, '2'], [-9.55, 1.1, '1'], [9.55, 4.55, '5'], [9.55, 1.1, '4']].map(([x, y, n]) => put(card(SET.parapet(n), 2.95), x, y - .95, 2.55));
  { const c = tex(SET.curtainTex()), g = new THREE.PlaneGeometry(14.2, 7.9, 110, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / 14.2 + .5) * Math.PI * 28) * .1); g.computeVertexNormals(); G.curtain = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: c, side: THREE.DoubleSide })); G.curtain.receiveShadow = true; put(G.curtain, 0, 3.75, 1.45); G.curtainY = 1; G.curtainT = 1; }
  G.shells = []; for (let i = 0; i < 9; i++) { const x = (i - 4) * 1.42, s = put(card(SET.shell(), .5, { glow: .1 }), x, .16, 2.96); G.shells.push(s); const gl = put(glowSprite('#ffc977', 1.5, 0), x, .3, 2.8); s.userData.g = gl; }
  // ---- the pit ----
  put(card(SET.rail(), 23, { h: 1.5, glow: .03 }), 0, -1.95, 5.2); G.players = SET.PIT.map((q) => { const o = stood(cut(q.w, q.h, q.draw, 5, 8), (q.w + 16) / 175, { glow: .16 }); put(o, q.x, -1.95, 4.2 + Math.abs(q.x) * .02); const g = put(glowSprite('#ffb45a', 1.5, .3), q.x + .1, -1.1, 4.6); o.userData.g = g; o.visible = g.visible = false; return o; });
  // ---- the house ----
  G.rows = [[8.2, -3.45, 15], [10.8, -3.35, 12], [13.2, -2.75, 9]].map(([z, y, n], i) => { const seats = put(card(SET.seats(n + 4), (n + 4) * 1.0, { cast: false }), i % 2 ? .5 : 0, y, z); const heads = put(card(SET.heads(n + 4), (n + 4) * 1.0, { cast: false, glow: .05 }), i % 2 ? .5 : 0, y + .5, z - .1); heads.visible = false; return { seats, heads }; });
  G.boxFolk = [[-8.95, 4.0], [-8.95, .55], [8.95, .55]].map(([x, y]) => { const o = put(stood(SET.heads(2), 1.7, { cast: false, glow: .06 }), x, y - .35, 2.3); o.visible = false; return o; });
  // ---- the company ----
  const P = {}; for (const id of Object.keys(CAST)) { P[id] = new Puppet(id, CAST[id], { tibbs: .95, cat: .82, ghost: .82, maestro: .92 }[id] ?? 1); scene.add(P[id].root); } G.P = P;
  // everybody on the stage takes a turn in the queue from back to front; the two ends of the horse take one between them
  const L = G.layers = makeLayers(), HORSE = .14, WORN = .22; for (const ps of [[P.wilf], [P.crake], [P.captain], [P.flo], [P.len, P.bernard], [P.tibbs], [P.cat]]) { const u = L.add({ ps, x: 0, hw: 1, z: 0, last: ps[0] === P.cat }); ps.forEach((p) => { p.unit = u; }); }
  G.front = (id) => { if (P[id]?.unit) L.front(P[id].unit); };
  const wall = (z) => (z < -.8 ? -.95 : z < 1.75 && (G.curtainT > .5 || G.curtainY > .02) ? 1.28 : z < 1.95 ? 1.9 : 2.85); // the risers, the curtain, the arch, the front of the stage
  function depths(dt) {
    let put = 0; for (const u of L.units) { if (u.ps) { let lo = 99, hi = -99; u.z = -99; for (const p of u.ps) { const r = p.reach(dt); lo = Math.min(lo, p.x - r[0]); hi = Math.max(hi, p.x + r[1]); u.z = Math.max(u.z, p.z); put |= p.put ?? 0; p.put = 0; } u.x = (lo + hi) / 2; u.hw = (hi - lo) / 2; u.on = u.ps[0].root.visible; u.thick = (u.ps.length - 1) * HORSE + (u.worn ? WORN : 0); } u.max = wall(u.z) - (u.thick ?? 0); }
    if (put) L.settle(); else L.step(dt); for (const u of L.units) { u.ps?.forEach((p, i) => { p.root.position.z = u.d + i * HORSE; }); if (u.prop) u.prop.g.position.z = u.d; }
  }
  P.tibbs.place(-5.95, 1.15); P.tibbs.home = 1; P.ghost.place(9.5, 2.25, 3.35); P.ghost.home = -1; P.maestro.place(0, 4.55, -2.1); P.cat.place(-9, 1.9);
  G.tibbsLamp = put(glowSprite('#ffd38a', .9, .35), -5.6, 1.15, 1.3);
  // Mrs. Pargeter, in the stalls, with a lamp and opinions
  { const c = cut(220, 250, (p) => { p.p('M20 250 Q30 150 110 146 Q190 150 200 250z', '#4b3560', 3, { hatch: [20, 150, 110, 250, 7, .4, 1.1] }).c(110, 104, 36, '#c9b7a6', 3, 40).p('M40 84 Q110 40 180 84 Q150 96 110 94 Q70 96 40 84z', '#8f2430', 3).p('M74 78 Q78 34 110 34 Q142 34 146 78z', '#8f2430', 3).p('M140 60 Q176 4 196 20 Q190 60 150 76z', '#e2b23a', 2.6); }); G.boss = put(card(c, 1.45, { cast: false, glow: .06 }), 3.1, -3.0, 9.4); G.bossLamp = put(glowSprite('#ffcf8a', 1.9, .4), 3.9, -3.2, 9.6); }
  G.cutout = (c, w, o) => stood(c, w, o); G.sprite = glowSprite;
  // ---- things on strings ----
  G.props = []; const strMat = new THREE.MeshBasicMaterial({ color: '#d9cba8', transparent: true });
  const PW = { murderer: 1.45, heir: 1.02, lover: 1.05, beloved: .8, halo: .95, last: .95 };
  const ptex = Object.fromEntries(Object.entries(SET.PROPS).map(([k, f]) => [k, f()])); const pianoC = SET.piano();
  /** lower a prop until it meets `anchor()`; it stays there afterwards, wherever that goes */
  G.lower = (kind, anchor, o = {}) => { const m = card(ptex[kind], PW[kind], { glow: .12 }), g = new THREE.Group(); g.add(m); const strings = [-.36, .36].map((q) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(.018, 9), strMat.clone()); s.position.set(q * PW[kind], 4.5, -.01); g.add(s); return s; }); scene.add(g); const p = { kind, g, m, strings, anchor, y: 9.5, age: 0, off: o.off ?? [0, 0, .1], hold: o.hold, keep: o.strings, who: P[o.who] }; if (p.who?.unit) p.who.unit.worn = 1; if (o.who === 'nobody') { const a = anchor(v); p.unit = L.add({ prop: p, x: a.x, hw: PW[kind] / 2, z: a.z }); } G.props.push(p); return p; };
  G.dropPiano = (x, z, y0, dur, onHit) => { const m = card(pianoC, 3.3, { glow: .06 }), g = new THREE.Group(); m.position.y = 1.0; g.add(m); g.position.set(x, 9.5, z); scene.add(g); const p = { kind: 'piano', g, m, strings: [], x, z, y0, age: 0, dur, onHit }; if (z > -1 && z < 3) L.add({ prop: p, x, hw: 1.65, z, d: z + .4 }); G.props.push(p); return p; };
  G.clearProps = () => { G.props.forEach((p) => { scene.remove(p.g); p.g.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); }); G.props.length = 0; G.ribbon.visible = false; for (const u of [...L.units]) { u.worn = 0; if (u.prop) L.remove(u); } };
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(42 * 3), 3)); const idx = []; for (let i = 0; i < 20; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(idx); G.ribbon = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#e0405a', side: THREE.DoubleSide, transparent: true, opacity: .85 })); G.ribbon.frustumCulled = false; G.ribbon.visible = false; scene.add(G.ribbon); }
  // ---- bits of paper in the air ----
  { const N = low ? 160 : 340, m = new THREE.InstancedMesh(new THREE.PlaneGeometry(.13, .09), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: .06 }), N), B = Array.from({ length: N }, () => ({ on: 0, p: new THREE.Vector3(0, -50, 0), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), s: 1, drag: 1 })); m.frustumCulled = false; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3).fill(1), 3); scene.add(m); let k = 0; const c = new THREE.Color(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    G.toss = (n, at, spread, vel, cols, { s = 1, drag = 1.6 } = {}) => { for (let i = 0; i < n; i++) { const b = B[k = (k + 1) % N]; b.on = 1; b.p.set(at.x + (Math.random() - .5) * spread[0], at.y + (Math.random() - .5) * spread[1], at.z + (Math.random() - .5) * spread[2]); b.v.set((Math.random() - .5) * vel[0], vel[1] * (.4 + Math.random() * .8), (Math.random() - .5) * vel[0] * .6); b.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); b.w.set(Math.random() * 6 - 3, Math.random() * 6 - 3, Math.random() * 6 - 3); b.s = s * (.6 + Math.random() * .9); b.drag = drag; b.ph = Math.random() * 6; m.setColorAt(k, c.set(cols[(Math.random() * cols.length) | 0])); } m.instanceColor.needsUpdate = true; };
    G.bits = (dt, t) => { B.forEach((b, i) => { if (b.on) { b.v.y -= 5.2 * dt; const f = Math.exp(-b.drag * dt); b.v.multiplyScalar(f); b.p.addScaledVector(b.v, dt); b.p.x += Math.sin(t * 3 + b.ph) * .25 * dt * b.drag; if (b.p.y < .02 && b.p.z < 3 && b.p.y > -.3) { b.p.y = .02; b.v.set(0, 0, 0); b.r.x = -1.57; } else { b.r.x += b.w.x * dt; b.r.y += b.w.y * dt; } if (b.p.y < -5) b.on = 0; } M.compose(b.p, q.setFromEuler(b.r), sc.setScalar(b.on ? b.s : 0)); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; }; G.sweep = () => B.forEach((b) => { b.on = 0; }); }
  // ---- the beam ----
  const bu = { uT: { value: 0 }, uA: { value: 1 }, uC: { value: new THREE.Color('#ffe9bd') } };
  { const g = new THREE.CylinderGeometry(.05, 1, 1, 48, 1, true); g.translate(0, -.5, 0); g.rotateX(-Math.PI / 2); // points down +z
    G.beam = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: bu, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 vN,vV,vW;varying float vL;void main(){vL=position.z;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*vec3(position.xy,0.));vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `uniform float uT,uA;uniform vec3 uC;varying vec3 vN,vV,vW;varying float vL;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){float e=pow(abs(dot(normalize(vN),vV)),1.6);float s=.55+.6*n(vW*.8+vec3(uT*.12,-uT*.05,uT*.07))+.25*n(vW*2.6-vec3(0,uT*.1,0));gl_FragColor=vec4(uC*e*s*uA*.085*mix(1.5,.75,vL),1.);}` })); scene.add(G.beam); G.beam.frustumCulled = false; }
  { const N = low ? 160 : 420, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) { p[i * 3] = (Math.random() - .5) * 18; p[i * 3 + 1] = Math.random() * 9 - 1; p[i * 3 + 2] = Math.random() * 18 - 4; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.du = { uT: bu.uT, uL: { value: LAMP }, uD: { value: new THREE.Vector3(0, 0, -1) }, uK: { value: .07 }, uA: bu.uA, uP: { value: 1 } };
    const d = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: G.du, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform float uT,uK,uP;uniform vec3 uL,uD;varying float vB;void main(){vec3 p=position;p.x+=sin(uT*.13+p.z*2.)*.7;p.y+=sin(uT*.17+p.x*1.7)*.5;p.z+=sin(uT*.11+p.y)*.4;vec3 q=p-uL;float a=dot(q,uD);float r=length(q-uD*a);vB=smoothstep(uK*a,uK*a*.6,r);vec4 v=viewMatrix*vec4(p,1.);gl_PointSize=uP*(26./-v.z)*(.7+fract(position.x*9.)*1.1);gl_Position=projectionMatrix*v;}', fragmentShader: 'uniform float uA;varying float vB;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.92,.74)*vB*uA*smoothstep(.5,.1,d)*.55,1.);}' })); d.frustumCulled = false; scene.add(d); }

  // ---- pointing the lamp ----
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), v = new THREE.Vector3(), dir = new THREE.Vector3(); G.aim = new THREE.Vector3(0, 3, .4); G.aimT = new THREE.Vector3(0, 3, .4); G.on = 1; G.onT = 1;
  const planeZ = (z) => { const o = ray.ray.origin, d = ray.ray.direction, k = (z - o.z) / d.z; return v.copy(d).multiplyScalar(k).add(o); };
  G.point = (nx, ny) => { ndc.set(nx, ny); G.pointed = 1; }; G.ndc = ndc; G.assist = 0; G.assistAt = null;
  const reaim = () => { ray.setFromCamera(ndc, cam); let p = planeZ(.5); const inHole = Math.abs(p.x) < 6.7 && p.y > 0 && p.y < 7.1; if (!inHole) { if (p.y <= 0 && Math.abs(planeZ(2).x) < 7) { const o = ray.ray.origin, d = ray.ray.direction, k = -o.y / d.y; v.copy(d).multiplyScalar(k).add(o); if (v.z > 3) planeZ(4.4); } else planeZ(2.2); } G.aimT.copy(v); if (G.assist && G.assistAt) G.aimT.lerp(G.assistAt(v), G.assist); };
  G.project = (p) => { v.copy(p).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; };
  /** how far off the middle of the light is this point? 0 = dead centre, 1 = the edge */
  G.offAxis = (p) => { dir.copy(G.aim).sub(LAMP).normalize(); v.copy(p).sub(LAMP); const a = v.dot(dir); return v.addScaledVector(dir, -a).length() / BEAM_R; };
  const look = { wash: .9, hemi: .55, foot: 0, col: new THREE.Color('#ffe2b0'), spot: 1, house: 0 }, now = { ...look, col: look.col.clone() }; G.look = look; G.now = now; G.shake = 0; G.zoom = 0; G.flood = 0; G.size = [1, 1]; G.camY = 0; G.camYT = 0;
  G.resize = (w, h, dpr) => { renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h; G.size = [w, h]; const wide = w / h; G.narrow = wide < 1.35; const hw = G.narrow ? lerp(5.5, 9.6, clamp((wide - .5) / .85)) : 11.9, hh = 6.5, D = 22; cam.fov = 2 * Math.atan(Math.max(hh / D, hw / D / wide)) * 57.2958; cam.updateProjectionMatrix(); G.du.uP.value = dpr * h / 500; G.panMax = Math.max(0, 9.6 - hw); };
  const camP = new THREE.Vector3(0, 5.4, 22), camL = new THREE.Vector3(0, 3.12, 0), look0 = [3.12, 1.7]; cam.position.copy(camP); cam.lookAt(camL); cam.updateMatrixWorld();
  G.update = (dt, t) => {
    G.t = t; if (G.pointed) reaim(); const k = clamp(dt * 11); G.aim.lerp(G.aimT, k); G.on = lerp(G.on, G.onT, clamp(dt * 14));
    for (const q of ['wash', 'hemi', 'foot', 'spot', 'house']) now[q] = lerp(now[q], look[q], clamp(dt * 3.2)); now.col.lerp(look.col, clamp(dt * 3));
    dir.copy(G.aim).sub(LAMP); const L = dir.length(); dir.normalize(); const ang = Math.atan(BEAM_R / L); spot.angle = ang * 1.08; spot.target.position.copy(G.aim); spot.intensity = 4.6 * G.on * now.spot; spot.shadow.camera.updateProjectionMatrix();
    const far = L + 7; G.beam.position.copy(LAMP); G.beam.lookAt(v.copy(LAMP).add(dir)); G.beam.scale.set(BEAM_R / L * far, BEAM_R / L * far, far); bu.uT.value = t; bu.uA.value = G.on * now.spot; G.du.uD.value.copy(dir); G.du.uK.value = BEAM_R / L;
    hemi.intensity = now.hemi; wash.intensity = now.wash; wash.color.copy(now.col); foot.intensity = now.foot * 2.4; G.shells.forEach((s, i) => { s.userData.g.material.opacity = clamp(now.foot * .5) * (.9 + .1 * Math.sin(t * 11 + i * 2)); });
    G.waves.forEach((w, i) => { w.position.x = Math.sin(t * .55 + i * 1.9) * .55; w.position.y = .85 - i * .34 + Math.sin(t * .9 + i) * .05; }); G.ship.position.x = Math.sin(t * .06) * 3.4; G.ship.position.y = 1.33 + Math.sin(t * .9) * .07; G.ship.rotation.z = Math.sin(t * .8) * .06;
    G.moonEyes.forEach((p) => { p.position.x = p.userData.x + clamp((G.aim.x - G.moon.position.x) * .02, -.04, .04); p.position.y = .036 + clamp((G.aim.y - G.moon.position.y) * .02, -.04, .035); }); if (!G.moonBusy) { G.moon.position.lerp(G.moonHome, clamp(dt * 2)); G.moon.rotation.z = Math.sin(t * .6) * .03; }
    G.curtainY += (G.curtainT - G.curtainY) * clamp(dt * 1.9) + Math.sign(G.curtainT - G.curtainY) * Math.min(Math.abs(G.curtainT - G.curtainY), dt * .12); G.curtain.position.y = 3.75 + (1 - G.curtainY) * 7.4; G.curtain.visible = G.curtainY > .02; G.curtain.rotation.x = Math.sin(t * .7) * .006;
    for (const id in P) P[id].update(dt, t, G.beat); depths(dt);
    G.players.forEach((o, i) => { if (o.visible) { o.rotation.z = Math.sin(t * 5.2 + i * 1.3) * .02 * (G.playing ? 1 : .1); o.userData.g.material.opacity = .26 + .04 * Math.sin(t * 7 + i); } });
    for (const p of G.props) { p.age += dt; if (p.kind === 'piano') { if (!p.down) { const u = clamp(p.age / p.dur); p.g.position.y = lerp(9.5, p.y0, u * u); p.g.rotation.z = Math.sin(p.age * 5) * .05; if (u >= 1) { p.down = 1; p.onHit?.(); } } else { const b = Math.exp(-(p.age - p.dur) * 5); p.g.rotation.z = -.13 + Math.sin((p.age - p.dur) * 26) * .06 * b; if (p.follow) { const a = p.follow(); p.g.position.x = a.x; p.g.position.z = a.z + .28; p.g.position.y = a.y; } } continue; }
      const a = p.anchor(v), u = ease(p.age / (p.time ?? .75)), y = a.y + p.off[1]; p.g.position.set(a.x + p.off[0], lerp(9.5, y, u), p.unit ? p.unit.d : (p.who?.unit ? p.who.root.position.z + .09 : a.z) + p.off[2]); p.g.rotation.z = Math.sin(p.age * 3) * .16 * Math.exp(-p.age * 1.1) + Math.sin(t * 1.4) * .015; p.strings.forEach((s) => { s.material.opacity = p.keep ? .7 : clamp(2.2 - p.age); s.visible = s.material.opacity > .02; }); }
    if (G.link) { const a = G.link[0](new THREE.Vector3()), b = G.link[1](new THREE.Vector3()), q = G.ribbon.geometry.attributes.position, U = ease(G.linkAge = (G.linkAge ?? 0) + dt); G.ribbon.visible = true; for (let i = 0; i <= 20; i++) { const s = i / 20 * U, x = lerp(a.x, b.x, s), y = lerp(a.y, b.y, s) - Math.sin(s * Math.PI) * .55 + Math.sin(s * 14 + t * 2) * .05, z = Math.max(a.z, b.z) + .09; q.setXYZ(i * 2, x, y + .035, z); q.setXYZ(i * 2 + 1, x, y - .035, z); } q.needsUpdate = true; } else { G.ribbon.visible = false; G.linkAge = 0; }
    G.bits(dt, t); G.shake *= Math.exp(-dt * 6); G.camY = lerp(G.camY, G.camYT, clamp(dt * 4));
    const pan = G.narrow ? clamp(G.aim.x * .62, -G.panMax, G.panMax) : G.aim.x * .035; G.pan = lerp(G.pan ?? 0, pan, clamp(dt * 2.6)); const zk = G.zoom; G.zk = lerp(G.zk ?? 0, zk, clamp(dt * 1.6));
    cam.position.set(camP.x + G.pan + (Math.random() - .5) * G.shake, camP.y + G.aim.y * .03 + (Math.random() - .5) * G.shake, camP.z - G.zk * 6); cam.lookAt(camL.x + G.pan, lerp(look0[0], look0[1], clamp((1.25 - G.size[0] / G.size[1]) / .7)) + G.camY - G.zk * .2, 0);
    renderer.toneMappingExposure = 1; renderer.render(scene, cam);
  };
  return G;
}
