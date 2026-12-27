import { build } from 'esbuild';
const loader = { '.json': 'json' };
// the singing worker, bundled into a string so the page stays one file
const worker = { name: 'worker', setup(b) { b.onResolve({ filter: /^worker:/ }, (a) => ({ path: a.path.slice(7), namespace: 'worker' })); b.onLoad({ filter: /.*/, namespace: 'worker' }, async (a) => { const r = await build({ entryPoints: [`src/${a.path}.worker.js`], bundle: true, write: false, minify: true, format: 'iife', target: 'es2022' }); return { contents: r.outputFiles[0].text, loader: 'text' }; }); } };
export const bundle = async (entry, o = {}) => (await build({ ...(typeof entry === 'string' ? { entryPoints: [entry] } : entry), bundle: true, write: false, format: 'iife', target: 'es2022', loader, plugins: [worker], legalComments: 'none', ...o })).outputFiles[0].text;
