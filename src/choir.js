// Singing takes the machine a moment, so it's done ahead of time: in a worker if the page allows
// one, a line per frame on the main thread if it doesn't.
import { sing, VOICES } from './voice.js';

export function makeChoir(src) {
  const got = new Map(), todo = []; let W = null, alive = false;
  try {
    if (src) { W = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); W.onmessage = ({ data: d }) => { if (d.hi) { alive = true; todo.splice(0).forEach(post); } else got.set(d.key, d.r); }; W.onerror = () => { W = null; alive = false; }; W.postMessage({ hi: 1 }); }
  } catch { W = null; }
  const post = (j) => W.postMessage(j), local = (j) => got.set(j.key, sing(j.syl, VOICES[j.who]));
  return {
    ask(key, who, syl) { if (got.has(key)) return; const j = { key, who, syl }; got.set(key, null); alive && W ? post(j) : todo.push(j); },
    /** the finished line; if it isn't finished, it is now */
    need(key, who, syl) { const r = got.get(key); if (r) return r; const k = todo.findIndex((j) => j.key === key); if (k >= 0) todo.splice(k, 1); local({ key, who, syl }); return got.get(key); },
    tick() { if (todo.length && !(alive && W)) local(todo.shift()); },
    /** let go of lines nobody's going to sing now */
    forget(part = '') { for (const k of [...got.keys()]) if (k.includes(part)) got.delete(k); for (let i = todo.length; i--;) if (todo[i].key.includes(part)) todo.splice(i, 1); },
  };
}
