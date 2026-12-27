import { sing, VOICES } from './voice.js';
onmessage = ({ data: j }) => { if (j.hi) return postMessage({ hi: 1 }); const r = sing(j.syl, VOICES[j.who]); postMessage({ key: j.key, r }, [r.data.buffer]); };
