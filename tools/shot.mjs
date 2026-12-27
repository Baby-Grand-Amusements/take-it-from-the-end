// tiny helper: bundle a snippet, run it in the browser, save a screenshot
import { createRequire } from 'node:module'; import { build } from 'esbuild';
const require = createRequire('/opt/node22/lib/node_modules/'); export const { chromium } = require('playwright');
export async function snippet(code, out, w = 1600, h = 900) {
  const r = await build({ stdin: { contents: code, resolveDir: process.cwd(), loader: 'js' }, bundle: true, write: false, format: 'iife', loader: { '.json': 'json', '.woff2': 'dataurl' } });
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: w, height: h } }); pg.on('pageerror', (e) => console.log('ERR', e.message)); pg.on('console', (m) => console.log(m.text()));
  await pg.setContent('<body style="margin:0;background:#6b7a80">'); await pg.addScriptTag({ content: r.outputFiles[0].text }); await pg.screenshot({ path: out }); await br.close();
}
