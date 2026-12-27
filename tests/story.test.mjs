import test from 'node:test'; import assert from 'node:assert/strict';
import { happy, notes, write, WANTS, ORDER } from '../src/story.js'; import * as L from '../src/libretto.js'; import { plan, tune, SONG } from '../src/score.js'; import V from '../src/verse.json' with { type: 'json' };
const right = Object.values(WANTS);
test('the solution pleases all six, and nothing else does', () => {
  assert.deepEqual(happy(right), right); let full = 0; const T = L.TARGETS;
  for (let i = 0; i < 6; i++) for (const t of T) { const p = [...right]; p[i] = t; if (happy(p).length === 6) full++; } assert.equal(full, 6);
});
test('the Captain needs the light on Mr. Crake', () => { const p = [...right]; p[3] = 'flo'; assert.ok(!happy(p).includes('captain')); assert.ok(notes(p, {}).some((n) => /wrong person/.test(n.text))); });
test('every casting has a whole play and three notes', () => { let n = 0; for (const a of L.TARGETS) for (const b of L.TARGETS) for (const c of L.TARGETS) { const p = [a, b, c, a, b, c], w = write(p); assert.ok([w.title, w.sub, w.ps, ...w.one, ...w.two].every((s) => s && !/undefined/.test(s))); const k = notes(p, {}); assert.ok(k.length === 3 && k.every((x) => x.text)); n++; } assert.equal(n, 1728); });
test('within four rehearsals every wish has been put in writing', () => {
  for (const p of [['crake', 'wilf', 'flo', 'flo', 'crake', 'flo'], ['nobody', 'nobody', 'nobody', 'nobody', 'nobody', 'nobody'], ['cat', 'moon', 'ghost', 'maestro', 'bernard', 'tibbs'], ['crake', 'flo', 'wilf', 'captain', 'bernard', 'len']]) { const st = {}, heard = new Set(); for (let i = 0; i < 4; i++) notes(p, st).forEach((n) => heard.add(n.who)); for (const w of ['crake', 'len', 'wilf', 'flo', 'captain']) assert.ok(heard.has(w), `${w} silent for ${p}`); }
});
test('every cue has a verse for every target, and every line is set to music', () => { for (const c of L.CUES) for (const t of L.TARGETS) assert.equal(c.say[t].length, 2); for (const l of L.allLines()) assert.ok(V[l]?.length > 5, l); });
test('syllables run in order and never overlap', () => { for (const c of L.CUES) for (const t of L.TARGETS) { const s = tune(SONG[c.id].say, 100, c.say[t], V); s.forEach((x, i) => { assert.ok(x.end > x.t && x.midi > 40 && x.midi < 90); if (i) assert.ok(x.t >= s[i - 1].t); }); } });
test('the running order', () => { const a = plan({ vamp: 24 }), b = plan({ vamp: 24, long: true }); assert.equal(a.cues.length, 6); assert.equal(b.end - a.end, 48); a.cues.forEach((c) => assert.equal(c.hit - c.roll, 24)); });
