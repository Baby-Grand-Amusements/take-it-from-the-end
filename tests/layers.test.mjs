import test from 'node:test'; import assert from 'node:assert/strict'; import { makeLayers } from '../src/layers.js';
let seed = 11; const rnd = (a = 0, b = 1) => { seed = seed * 16807 % 2147483647; return a + seed / 2147483647 * (b - a); };
const troupe = () => [.72, .72, .72, 1, 1.45, .55, .5].map((hw, i) => ({ id: i, hw, x: (i - 3) * 1.8, z: .1, tx: 0, tz: 0, v: 3, thick: i === 4 ? .12 : 0 }));
const over = (a, b) => Math.abs(a.x - b.x) < a.hw + b.hw;

test('people who overlap are never at the same depth, however they run about', () => {
  let tight = 0, frames = 0;
  for (let run = 0; run < 60; run++) {
    const L = makeLayers(), T = troupe(); T.forEach((u) => L.add(u)); L.settle();
    for (let f = 0; f < 600; f++) {
      if (f % 90 === 0) T.forEach((u) => { u.tx = rnd(-5, 5); u.tz = rnd() < .5 ? .1 : rnd() < .8 ? .9 : 1.5; u.v = rnd(2, 7); });
      T.forEach((u) => { const k = u.v / 60; u.x += Math.max(-k, Math.min(k, u.tx - u.x)); u.z += Math.max(-k, Math.min(k, u.tz - u.z)); }); L.step(1 / 60);
      for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) if (over(T[i], T[j])) { frames++; const [b, a] = T[i].d < T[j].d ? [T[i], T[j]] : [T[j], T[i]]; if (a.d - b.d - (b.thick ?? 0) < .115) tight++; }
    }
  }
  assert.ok(tight / frames < .002, `${tight} of ${frames} overlapping pairs were too close`);
});
test('nobody swaps places with somebody they overlap', () => {
  const L = makeLayers(), a = L.add({ x: 0, hw: .7, z: .1 }), b = L.add({ x: .5, hw: .7, z: .5 }); L.settle(); a.z = 1.5; for (let i = 0; i < 120; i++) L.step(1 / 60); assert.ok(a.d < b.d, 'still behind while touching');
  for (let i = 0; i < 60; i++) { b.x += .05; L.step(1 / 60); } assert.ok(a.d > b.d, 'in front once they part');
});
test('a slow computer gets the same answer', () => { const L = makeLayers(), T = troupe(); T.forEach((u) => { u.x = u.id * .3; L.add(u); }); L.settle(); for (let i = 0; i < 40; i++) L.step(.16); const d = T.map((u) => u.d).sort((x, y) => x - y); for (let i = 1; i < d.length; i++) assert.ok(d[i] - d[i - 1] > .15); });
test('there is always room left for the curtain', () => { const L = makeLayers(), T = troupe(); T.forEach((u) => { u.x = u.id * .4; u.z = 1; u.max = 1.28 - u.thick; L.add(u); }); L.settle(); assert.ok(Math.max(...T.map((u) => u.d + u.thick)) <= 1.2801); const o = [...L.units]; for (let i = 1; i < o.length; i++) assert.ok(o[i].d - o[i - 1].d - o[i - 1].thick > .159); });
test('the cat stays underfoot when somebody steps forward', () => { const L = makeLayers(), cat = L.add({ x: 0, hw: .5, z: 1.85, last: true }), who = L.add({ x: 0, hw: .7, z: 1.3 }); L.settle(); L.front(who); assert.equal(L.units.at(-1), cat); });
