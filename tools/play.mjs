// Plays a performance against a pretend clock and takes photographs.
// usage: node tools/play.mjs outdir "e,e,e" [picks] [w] [h] [opening] [extra js]
import { createRequire } from 'node:module'; import { build } from 'esbuild'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,, dir, es, picks = 'wilf,len,captain,crake,flo,tibbs', w = '1400', h = '800', opening = '', extra = ''] = process.argv; fs.mkdirSync(dir, { recursive: true });
const r = await build({ stdin: { contents: `import {makeStage,THREE} from './src/stage.js'; import {makeShow} from './src/show.js'; import {makeChoir} from './src/choir.js'; import V from './src/verse.json';
const c=document.createElement('canvas'); c.style.cssText='position:fixed;inset:0;width:100%;height:100%'; document.body.append(c); const cap=document.createElement('div'); cap.style.cssText='position:fixed;left:0;right:0;bottom:10px;text-align:center;font:22px Georgia;color:#ffe;text-shadow:0 0 6px #000'; document.body.append(cap);
const G=makeStage(c); G.resize(innerWidth,innerHeight,1); let T=0; const log=[]; const B=new Proxy({level:0},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true}});
const ui={ask:b=>{cap.textContent=b+' …';},guess:id=>{cap.dataset.g=id},lock:id=>{log.push(id);cap.textContent='LOCK '+id},sung:(c)=>{if(c)cap.textContent='['+c.who+'] '+c.text.join(' / ')},quiet(){},plate(){}};
const show=makeShow({G,B,choir:makeChoir(),V,ui,now:()=>T}); const picks=${JSON.stringify(picks.split(','))}; let ended=null; window.G=G;window.show=show;
window.begin=()=>{show.start({opening:${!!opening},bpm:108,vamp:12,level:${opening ? 6 : 2},done:p=>{ended=p}});};
const v=new THREE.Vector3(); const aim=(id)=>{ if(id==='nobody'){G.point(0,.55);return;} const p=id==='moon'?G.moon.position:G.P[id].anchor('chest',v); const [x,y]=G.project(p); G.point(x*2-1,1-y*2); };
window.to=(e,fast)=>{ const S=()=>show.S; let n=0; const re=G.renderer.render.bind(G.renderer); const dt=1/20; while(S()&&S().e<e&&n++<6000){ T+=dt; const k=S().q.cues.findIndex(q=>S().e<q.hit+22), i=k<0?5:k; aim(picks[i]); G.renderer.render=()=>{}; show.update(dt); G.update(dt,T); G.renderer.render=re; } G.update(.001,T); return JSON.stringify({e:S()?.e,log,ended}); };
${extra}`, resolveDir: process.cwd(), loader: 'js' }, bundle: true, write: false, format: 'iife', loader: { '.json': 'json' } });
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: +w, height: +h } }); pg.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 600))); pg.on('console', (m) => /GL Driver/.test(m.text()) || console.log(m.text()));
await pg.setContent('<body style="margin:0;background:#000">'); await pg.addScriptTag({ content: r.outputFiles[0].text }); await pg.evaluate(() => window.begin());
for (const e of es.split(',')) { const t = Date.now(), s = await pg.evaluate((x) => window.to(x), +e); await pg.screenshot({ path: `${dir}/${String(e).padStart(3, '0')}.png` }); console.log(e, s, Date.now() - t + 'ms'); } await br.close();
