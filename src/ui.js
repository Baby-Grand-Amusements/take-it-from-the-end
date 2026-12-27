// Everything on the page that isn't on the stage.
import { NAMES, CUES } from './libretto.js';
import { write, WANTS, ORDER, happy, VERDICT, TELEGRAM } from './story.js';
import { CAMEOS } from './cameos.js';
const $ = (s, r = document) => r.querySelector(s), esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
export const WHO = { ...NAMES, bernard: 'Bernard, front of horse', len: 'Len, rear of horse', company: 'The company', cat: 'A cat' };
const star = (on, last) => `<path d="M17 3l4 9.4 10.2.9-7.7 6.7 2.3 10L17 24.7 8.200 30l2.300-10L2.800 13.300 13 12.400z" fill="${on ? '#e2b23a' : 'none'}" stroke="${on ? '#fff0c0' : '#a8916a'}" stroke-width="1.600" stroke-linejoin="round"/>${last && !on ? '<text x="17" y="21.500" text-anchor="middle" font-size="12" fill="#d9c79c" font-family="Georgia">?</text>' : ''}`;

export function makeUI() {
  const root = $('#ui'), cap = $('#cap'), big = $('#big'), say = $('#say'); let shown = null, spans = null, last = '', guess = null;
  const screen = (cls, html, focus = '.go') => { root.innerHTML = `<section class="${cls}">${html}</section>`; const s = root.firstChild, top = document.body.classList; top.remove('scrolled'); s.addEventListener('scroll', (e) => top.toggle('scrolled', e.target.scrollTop > 24), true); const f = $(focus, s); f?.focus({ preventScroll: true }); return s; };
  const ui = {
    root, clear() { root.innerHTML = ''; document.body.classList.remove('scrolled'); document.activeElement?.blur?.(); },
    title: (a, b) => { big.classList.toggle('on', !!a); if (a) big.innerHTML = `<b>${esc(a)}</b>${b ? `<i>${esc(b)}</i>` : ''}`; },
    bow(f) { big.innerHTML = '<b>That’s you.</b><button class="go" type="button">Take a bow</button>'; big.classList.add('on'); const b = $('button', big); b.focus({ preventScroll: true }); b.onclick = () => { b.onclick = null; f(); }; },
    glow: (k) => $('#glow').classList.toggle('on', !!k), black: (k) => $('#black').classList.toggle('on', !!k),
    // ---- while they're singing ----
    ask(blank, secs = 4) { shown = null; guess = ''; cap.className = 'on'; cap.innerHTML = `<span class="blank">${esc(blank)}</span><span class="name none" style="--t:${secs.toFixed(2)}s"><span>nobody</span></span>`; },
    guess(id) { if (id === guess || !$('.name', cap)) return; guess = id; const n = $('.name', cap); n.firstChild.textContent = id === 'nobody' ? 'nobody' : NAMES[id].replace(/^The /, 'the ').replace(/^A /, 'a '); n.classList.toggle('none', id === 'nobody'); },
    lock(id) { ui.guess(id); cap.classList.add('locked'); say.textContent = `${$('.blank', cap)?.textContent ?? ''} ${NAMES[id]}.`; },
    sung(c, line, word) {
      if (!c) { if (shown) { shown = null; cap.className = ''; } return; }
      if (c !== shown) { shown = c; cap.className = 'on'; cap.innerHTML = `${c.part ? `<span class="who part">${esc(c.part[0])}: <b>${esc(c.part[1])}</b></span>` : `<span class="who">${esc(WHO[c.who] ?? '')}</span>`}${c.text.map((l) => `<span class="ln">${l.split(/\s+/).map((w) => `<b>${esc(w)}</b>`).join(' ')}</span>`).join('')}`; spans = [...cap.querySelectorAll('.ln')].map((l) => [...l.children]); last = ''; }
      const k = `${line}.${word}`; if (k === last) return; last = k; spans.forEach((l, i) => l.forEach((b, j) => { b.className = i < line || (i === line && j < word) ? 'did' : i === line && j === word ? 'now' : ''; }));
    },
    quiet() { shown = null; cap.className = ''; },
    // ---- the front of house ----
    front(st, go, again) {
      const s = screen('title', `<h1 class="sr">Take It From the End</h1><p>Somebody has sent the theatre the last ten minutes of a musical and nothing else. You’re on the spotlight.</p><div class="row"><button class="go" type="button" disabled>The orchestra is tuning</button>${st.opened ? '<button class="quiet" type="button">Opening night again</button>' : ''}</div>`, 'x'); const b = $('.go', s), q = $('.quiet', s); if (q) q.disabled = true;
      return { load(k) { b.textContent = `The orchestra is tuning, ${Math.floor(k * 100)}%`; }, ready() { b.disabled = false; if (q) { q.disabled = false; q.onclick = again; } b.textContent = st.runs ? 'Back to work' : 'Go in'; b.focus({ preventScroll: true }); b.onclick = go; }, fail(m) { b.textContent = m; } };
    },
    wire(tap, go) {
      const s = screen('wire', `<div><div class="slip"><h2>Telegram <span>Pier’s End Theatre</span></h2><div class="tape" aria-label="${TELEGRAM.join('. ')}"></div></div><div class="brief"><p>“You’re on the lamp, darling. Point it at people. When the cymbals crash, whoever’s in the light has got the part. There are six parts going.” <cite>Mrs. Pargeter, stalls</cite></p><p>Move the light with a mouse, a finger or the arrow keys.</p><div class="row"><button class="go" type="button">From the end, please</button></div></div></div>`), t = $('.tape', s); $('.go', s).onclick = () => { clearInterval(iv); go(); };
      let l = 0, c = 0, el = null; const iv = setInterval(() => { if (!s.isConnected) return clearInterval(iv); if (!el) { el = document.createElement('span'); if (l === TELEGRAM.length - 1) el.className = 'sig'; t.append(el); } c += 2; el.textContent = TELEGRAM[l].slice(0, c); if (c % 4 < 2) tap(); if (c >= TELEGRAM[l].length) { l++; c = 0; el = null; if (l >= TELEGRAM.length) clearInterval(iv); } }, 46);
    },
    /** the programme, the notes, and another go */
    desk(st, picks, notes, go) {
      const w = write(picks), glad = happy(picks), n = glad.length, open = n === 6, p = (t, d) => `<p style="--d:${d}">${esc(t)}</p>`; let d = 2.6; const two = [...w.two].reverse().map((t) => p(t, d -= .35)).reverse().join('');
      const rows = CUES.map((c, i) => `<tr><td>${esc(c.role)}</td><td>${esc(NAMES[picks[i]])}</td><td>${glad.includes(picks[i]) && WANTS[ORDER[i]] === picks[i] ? '<span class="ok">pleased</span>' : ''}</td></tr>`).join('');
      const s = screen('desk', `<div class="scroll" tabindex="-1"><div class="in"><p class="verdict">“${VERDICT[n]}” <cite>Mrs. Pargeter, stalls</cite></p><div class="cols"><article class="prog"><div class="page"><p class="at" style="--d:4.4">Pier’s End Theatre</p><h2 style="--d:4.2">${esc(w.title)}</h2><p class="or" style="--d:4">or, ${esc(w.sub)}</p><h3 style="--d:3.700">Act One</h3>${p(w.one[0], 3.5)}${p(w.one[1], 3.2)}${p(w.one[2], 2.9)}<h3 style="--d:2.700">Act Two</h3>${two}</div><div class="page"><h3 style="--d:.1">Act Three, as you lit it</h3><table class="cast" style="--d:.3">${rows}</table><p class="ps" style="--d:4.900">P.S. ${esc(w.ps)} <br>A. Thripp</p></div></article>
        <aside class="notes"><h3>${open ? 'On your stool' : 'Under the door'}</h3>${notes.map((k, i) => `<div class="note h-${k.hand}" style="--r:${[-1.2, .9, -.5][i]}deg;--d:${.7 + i * .5}">${esc(k.text)}${k.sign ? `<span class="by">${esc(k.sign)}</span>` : ''}</div>`).join('')}${st.log.length > 3 ? `<details><summary>Every note so far (${st.log.length})</summary><ul>${st.log.map((k) => `<li>${esc(k.text)} ${k.sign ? `<i>${esc(k.sign)}</i>` : ''}</li>`).join('')}</ul></details>` : ''}</aside></div></div></div>
        <div class="foot"><div class="tally"><svg viewBox="0 0 204 34" role="img" aria-label="${n} of 6 pleased">${[0, 1, 2, 3, 4, 5].map((i) => { const on = i < 5 ? glad.includes(['wilf', 'len', 'captain', 'crake', 'flo'][i]) : glad.includes('tibbs'); return `<g transform="translate(${i * 34})">${star(on, i === 5)}</g>`; }).join('')}</svg><span>${open ? 'Everybody got the part they wanted.' : `${['None', 'One', 'Two', 'Three', 'Four', 'Five'][n]} of six got the part they wanted.`}</span></div><div class="row"><button class="go" type="button">${open ? 'Open the doors' : 'From the end, please'}</button></div></div>`);
      const b = $('.go', s), sc = $('.scroll', s), nt = $('.notes', s); let read = open || !matchMedia('(max-width: 820px)').matches; if (!read) { b.textContent = 'Read the notes'; const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { read = true; b.textContent = 'From the end, please'; io.disconnect(); } }, { root: sc, threshold: .35 }); io.observe(nt); }
      b.onclick = () => (read ? go(open) : nt.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
    },
    end(st, again, bows) {
      const s = screen('end', `<div class="in"><h2>The end</h2><p class="sub">The beginning will follow by post.</p><div class="row"><button class="go" type="button">Take it from the end</button><button class="quiet" type="button">See the bows again</button></div><div class="fill"></div><div class="list"><h3>You have been watching</h3><ul>${CAMEOS.map((c) => `<li><a href="${c.url}" target="_blank" rel="noopener">${esc(c.name)}</a></li>`).join('')}</ul><p class="thanks">Verses heard: ${st.heard.length} of 73. The orchestra is VSCO 2 Community Edition, which its players gave away. The singers are arithmetic. The applause is real.</p></div></div>`); $('.go', s).onclick = again; $('.quiet', s).onclick = bows;
    },
  };
  return ui;
}
