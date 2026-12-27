// One file with everything in it: script, style, letterforms, orchestra. `--serve` to look at it.
import fs from 'node:fs'; import http from 'node:http'; import { transform } from 'esbuild'; import { bundle } from './bundle.mjs';
const FONTS = [['Gravitas One', 'gravitas-one', 400], ['Libre Caslon Text', 'libre-caslon-text', 400], ['Libre Caslon Text', 'libre-caslon-text', 400, 'italic'], ['Libre Caslon Text', 'libre-caslon-text', 700], ['Courier Prime', 'courier-prime', 400], ['La Belle Aurore', 'la-belle-aurore', 400], ['Satisfy', 'satisfy', 400], ['Reenie Beanie', 'reenie-beanie', 400], ['Homemade Apple', 'homemade-apple', 400], ['Rock Salt', 'rock-salt', 400], ['Cutive Mono', 'cutive-mono', 400]];
const face = ([fam, pkg, w, st = 'normal']) => `@font-face{font-family:"${fam}";font-weight:${w};font-style:${st};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-${st}.woff2`).toString('base64')}) format("woff2")}`;
export async function make() {
  const js = (await bundle('src/main.js', { minify: true })).replace(/<\/(script)/gi, '<\\/$1'), css = (await transform(fs.readFileSync('src/style.css', 'utf8'), { loader: 'css', minify: true })).code, html = fs.readFileSync('src/index.html', 'utf8');
  return html.replace('/*style*/', () => FONTS.map(face).join('') + css).replace('/*orchestra*/', () => fs.readFileSync('assets/orchestra.bin').toString('base64')).replace('/*script*/', () => js);
}
fs.mkdirSync('dist', { recursive: true });
if (process.argv.includes('--serve')) http.createServer(async (q, r) => { try { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(await make()); } catch (e) { r.end(`<pre>${e.message}`); } }).listen(5173, () => console.log('http://localhost:5173'));
else { const h = await make(); fs.writeFileSync('dist/index.html', h); fs.cpSync('licenses', 'dist/licenses', { recursive: true }); fs.copyFileSync('docs/images/cover.jpg', 'dist/cover.jpg'); console.log(`dist/index.html ${(h.length / 1048576).toFixed(2)} MB`); }
