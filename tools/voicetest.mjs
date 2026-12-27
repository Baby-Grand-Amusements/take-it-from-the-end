import fs from 'node:fs'; import { sing, VOICES, FS } from '../src/voice.js'; import { CUES } from '../src/libretto.js';
const V = JSON.parse(fs.readFileSync(new URL('../src/verse.json', import.meta.url)));
const mel = [[69,69,74,74,72,70,70,70,72,72,70,69],[69,69,70,70,69,67,67,67,69,66,66,67]], E = 60/104/3;
export function wav(x, f, fs_ = FS) { const b = Buffer.alloc(44 + x.length*2); b.write('RIFF',0); b.writeUInt32LE(36+x.length*2,4); b.write('WAVEfmt ',8); b.writeUInt32LE(16,16); b.writeUInt16LE(1,20); b.writeUInt16LE(1,22); b.writeUInt32LE(fs_,24); b.writeUInt32LE(fs_*2,28); b.writeUInt16LE(2,32); b.writeUInt16LE(16,34); b.write('data',36); b.writeUInt32LE(x.length*2,40); x.forEach((v,i)=>b.writeInt16LE(Math.max(-1,Math.min(1,v))*32767|0,44+i*2)); fs.writeFileSync(f,b); }
const dir = process.argv[2];
for (const who of Object.keys(VOICES)) {
  const syl = CUES[0].say[who].flatMap((l,k)=>V[l].map(([p,s])=>({p,t:(k*12+s-2)*E,midi:mel[k][s]+VOICES[who].oct}))); syl.forEach((s,i)=>s.end=syl[i+1]?.t ?? s.t+3*E);
  const a = performance.now(), r = sing(syl, VOICES[who]); console.log(who, (performance.now()-a|0)+'ms', (r.data.length/FS).toFixed(2)+'s'); wav(r.data, `${dir}/v_${who}.wav`);
}
