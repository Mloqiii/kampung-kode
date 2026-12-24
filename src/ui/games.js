// The arcade games and fishing. Each one fills `box`, calls end(score) once, and returns a function that stops it.
import { P, disc, person, rect } from '../draw/sprites.js';
import { bugs, lines, pairs } from './game-data.js';
import { esc } from './bits.js';

export const mixed = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const bar = (left, right) => `<div class="score"><span id="pts">${left}</span><span id="left">${right}</span></div>`;
function clock(box, seconds, end) { // a countdown that knows how to stop
  const c = { left: seconds, tick: 0 }; const show = () => { const e = box.querySelector('#left'); if (e) e.textContent = `${Math.max(0, Math.ceil(c.left))} s left`; };
  let then = performance.now(); c.tick = setInterval(() => { const now = performance.now(); c.left -= Math.min(0.5, (now - then) / 1000); then = now; show(); if (c.left <= 0) { clearInterval(c.tick); end(); } }, 100); show(); return c;
}
export function stage(box, w, h, label, draw, keys) { // a pixel screen with a loop and keys
  box.insertAdjacentHTML('beforeend', `<canvas class="stage" width="${w}" height="${h}" tabindex="0" role="img" aria-label="${label}"></canvas>`);
  const el = box.querySelector('.stage'), c = el.getContext('2d'); let id, last = performance.now(), alive = true;
  const down = e => { if (keys(e.key, true)) e.preventDefault(); }, up = e => keys(e.key, false);
  const loop = now => { if (!alive) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; draw(c, dt, now / 1000); if (alive) id = requestAnimationFrame(loop); };
  addEventListener('keydown', down); addEventListener('keyup', up); el.focus(); id = requestAnimationFrame(loop);
  return { el, stop() { alive = false; cancelAnimationFrame(id); removeEventListener('keydown', down); removeEventListener('keyup', up); } };
}

export const run = {
  bugs(box, { sound, end }) {
    let score = 0, queue = mixed(bugs), busy = false, wait;
    box.innerHTML = `${bar('0 bugs', '')}<div id="code-card"></div><p id="why" role="status">Tap the line that is wrong. A wrong guess costs 5 seconds.</p>`;
    const next = () => { busy = false; if (!queue.length) queue = mixed(bugs); const [lang, code, , ] = queue[0]; box.querySelector('#code-card').innerHTML = `<b>${lang}</b>${code.map((l, i) => `<button class="line" data-line="${i}">${esc(l)}</button>`).join('')}`; };
    const time = clock(box, 60, () => end(score));
    const tap = e => {
      const b = e.target.closest('[data-line]'); if (!b || busy) return; const [, , bad, why] = queue[0], say = box.querySelector('#why');
      if (+b.dataset.line === bad) { busy = true; score++; b.classList.add('ok'); sound('coin'); say.textContent = why; box.querySelector('#pts').textContent = `${score} bug${score > 1 ? 's' : ''}`; queue.shift(); wait = setTimeout(next, 1300); time.left += 1.3; }
      else { b.classList.add('no'); b.disabled = true; time.left -= 5; sound('no'); say.textContent = 'That line is fine. Look again.'; }
    };
    box.addEventListener('click', tap); next();
    return () => { clearInterval(time.tick); clearTimeout(wait); box.removeEventListener('click', tap); };
  },
  memory(box, { sound, end }) {
    const cards = mixed(mixed(pairs).slice(0, 6).flatMap(([a, b], i) => [{ i, t: a, code: true }, { i, t: b }])); let open = [], moves = 0, found = 0, wait;
    box.innerHTML = `${bar('0 turns', 'Match 6 pairs')}<div class="memory">${cards.map((c, i) => `<button data-card="${i}" aria-label="Card ${i + 1}, face down"></button>`).join('')}</div>`;
    const face = (b, on, c) => { b.classList.toggle('up', on); b.classList.toggle('code', on && !!c.code); b.textContent = on ? c.t : ''; b.setAttribute('aria-label', on ? c.t : `Card ${+b.dataset.card + 1}, face down`); };
    const tap = e => {
      const b = e.target.closest('[data-card]'); if (!b || open.length === 2 || b.classList.contains('up')) return;
      const c = cards[+b.dataset.card]; face(b, true, c); sound('flip'); open.push([b, c]); if (open.length < 2) return;
      moves++; box.querySelector('#pts').textContent = `${moves} turn${moves > 1 ? 's' : ''}`;
      if (open[0][1].i === c.i) { for (const [x] of open) x.classList.add('ok'); open = []; sound('coin'); if (++found === 6) wait = setTimeout(() => end(Math.max(10, 120 - moves * 5)), 700); }
      else wait = setTimeout(() => { for (const [x, d] of open) face(x, false, d); open = []; }, 1100);
    };
    box.addEventListener('click', tap); return () => { clearTimeout(wait); box.removeEventListener('click', tap); };
  },
  type(box, { sound, end }) {
    let queue = mixed(lines), done = 0;
    box.innerHTML = `${bar('0 letters', '')}<p id="target" aria-live="polite"></p><label class="sr" for="fast">Type the line above</label><input id="fast" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><p>Type each line exactly. It moves on by itself.</p>`;
    const inp = box.querySelector('#fast'), target = box.querySelector('#target'), same = () => { let n = 0; const v = inp.value.replace(/[\u201c\u201d]/g, '"'), t = queue[0]; while (n < v.length && v[n] === t[n]) n++; return [n, v]; };
    const show = () => { const [n, v] = same(), t = queue[0]; target.innerHTML = `<span class="ok">${esc(t.slice(0, n))}</span>${v.length > n ? `<span class="no">${esc(t[n] ?? ' ')}</span>${esc(t.slice(n + 1))}` : esc(t.slice(n))}`; box.querySelector('#pts').textContent = `${done + n} letters`; };
    const time = clock(box, 45, () => end(done + same()[0]));
    inp.oninput = () => { const [n, v] = same(); sound(v.length > n ? 'no' : 'key'); if (v.length === n && n === queue[0].length) { done += n; inp.value = ''; queue.shift(); if (!queue.length) queue = mixed(lines); sound('coin'); } show(); };
    inp.onpaste = e => e.preventDefault(); show(); inp.focus(); return () => clearInterval(time.tick);
  },
  snake(box, { sound, end }) {
    const W = 20, H = 14, S = 8; let body = [[8, 7], [7, 7], [6, 7]], dir = [1, 0], turns = [], score = 0, wait = 0, over = 0; const free = () => { let f; do f = [Math.floor(Math.random() * W), Math.floor(Math.random() * H)]; while (body.some(b => b[0] === f[0] && b[1] === f[1])); return f; };
    let kuih = free();
    const turn = d => { const from = turns.at(-1) ?? dir; if (turns.length < 3 && d[0] !== -from[0] && d[1] !== -from[1]) turns.push(d); }, D = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
    box.innerHTML = bar('0 kuih', 'Arrow keys, or swipe');
    const g = stage(box, W * S, H * S, 'Snake game', (c, dt) => {
      if (over) { over -= dt; if (over <= 0) return end(score); } else if ((wait -= dt) <= 0) {
        wait = Math.max(0.075, 0.17 - score * 0.004); dir = turns.shift() ?? dir; const n = [body[0][0] + dir[0], body[0][1] + dir[1]], ate = n[0] === kuih[0] && n[1] === kuih[1];
        if (n[0] < 0 || n[1] < 0 || n[0] >= W || n[1] >= H || body.slice(0, ate ? undefined : -1).some(b => b[0] === n[0] && b[1] === n[1])) { over = 1; sound('hit'); }
        else { body.unshift(n); if (ate) { score++; sound('coin'); kuih = free(); box.querySelector('#pts').textContent = `${score} kuih`; } else body.pop(); }
      }
      for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) rect(c, x * S, y * S, S, S, (x + y) % 2 ? '#a9dca0' : '#9bd392');
      for (let i = 0; i < 3; i++) rect(c, kuih[0] * S + 1, kuih[1] * S + 1 + i * 2, 6, 2, [P.pink, P.white, P.green][i]);
      body.forEach(([x, y], i) => { rect(c, x * S, y * S, S, S, over ? P.grey : i % 2 ? P.yellow : P.blue); if (!i) { rect(c, x * S + 1 + (dir[0] > 0 ? 4 : 0), y * S + 1, 2, 2, P.white); rect(c, x * S + 1 + (dir[0] > 0 ? 4 : 0), y * S + 5, 2, 2, P.white); } });
    }, (k, on) => { const d = D[k] ?? D[k.toLowerCase?.()]; if (d && on) turn(d); return !!d; });
    let from; g.el.onpointerdown = e => { from = [e.clientX, e.clientY]; g.el.setPointerCapture(e.pointerId); }; g.el.onpointermove = e => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; if (Math.hypot(x, y) > 22) { turn(Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]); from = [e.clientX, e.clientY]; } }; g.el.onpointerup = g.el.onpointercancel = () => { from = null; };
    return g.stop;
  },
  durian(box, { sound, end, look }) {
    const W = 180, H = 120; let x = 90, aim = null, lives = 3, score = 0, t = 0, wait = 0.5, over = 0, hurt = 0; const falling = [], held = new Set(), KEY = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 };
    const kinds = { durian: 3, manggis: 1, mangga: 1, bomb: 0 }, say = () => { box.querySelector('#pts').textContent = `${score} points`; box.querySelector('#left').textContent = '♥'.repeat(lives) + '♡'.repeat(3 - lives); };
    box.innerHTML = bar('0 points', '♥♥♥');
    const g = stage(box, W, H, 'Catch the falling fruit', (c, dt) => {
      t += dt; hurt -= dt; if (over && (over -= dt) <= 0) return end(score);
      const dir = (held.has(1) ? 1 : 0) - (held.has(-1) ? 1 : 0); if (dir) { x += dir * 125 * dt; aim = null; } else if (aim !== null) x += Math.sign(aim - x) * Math.min(Math.abs(aim - x), 190 * dt); x = Math.max(12, Math.min(W - 12, x));
      if (!over && (wait -= dt) <= 0) { wait = Math.max(0.3, 0.95 - t * 0.012) * (0.7 + Math.random() * 0.6); const r = Math.random(); falling.push({ k: r < Math.min(0.42, 0.2 + t * 0.005) ? 'bomb' : r < 0.58 ? 'durian' : r < 0.8 ? 'manggis' : 'mangga', x: 12 + Math.random() * (W - 24), y: -8, v: 36 + Math.min(70, t * 1.3) + Math.random() * 14 }); }
      for (let i = 0; i < 12; i++) rect(c, 0, i * 9, W, 9, ['#7fd0ee', '#8dd6f0', '#9bdcf2', '#a9e2f4', '#b7e8f6', '#c5eef8'][i >> 1]); for (const [a, b] of [[20, 14], [100, 26], [150, 10]]) { rect(c, a, b, 24, 5, P.white); rect(c, a + 5, b - 3, 12, 4, P.white); } rect(c, 0, H - 14, W, 14, P.leaf); rect(c, 0, H - 14, W, 2, P.green);
      person(c, look, x, H - 6, { frame: over ? 0 : 1 + Math.floor(t * 8) % 2 }); rect(c, x - 11, H - 32, 22, 6, hurt > 0 ? P.red : P.woodL); rect(c, x - 11, H - 32, 22, 2, P.wood);
      for (let i = falling.length; i--;) { const f = falling[i]; if (!over) f.y += f.v * dt;
        if (f.k === 'bomb') { disc(c, f.x, f.y, 5, P.ink); rect(c, f.x + 2, f.y - 8, 1, 3, P.woodD); rect(c, f.x + 3, f.y - 9, 2, 2, Math.floor(t * 10) % 2 ? P.yellow : P.red); rect(c, f.x - 2, f.y - 3, 2, 2, P.white); } else if (f.k === 'durian') { disc(c, f.x, f.y, 6, '#8aa82f'); for (let a = 0; a < 10; a++) rect(c, f.x + Math.cos(a * 0.63) * 7, f.y + Math.sin(a * 0.63) * 7, 1, 1, '#5d7a1d'); rect(c, f.x - 2, f.y - 1, 4, 3, P.yellow); } else if (f.k === 'manggis') { disc(c, f.x, f.y, 4, '#6b2a5f'); rect(c, f.x - 3, f.y - 5, 7, 2, P.leaf); } else { disc(c, f.x, f.y, 4, P.yellow); rect(c, f.x + 1, f.y - 6, 2, 2, P.green); }
        if (!over && f.y > H - 36 && f.y < H - 24 && Math.abs(f.x - x) < 15) { falling.splice(i, 1); if (f.k === 'bomb') { lives--; hurt = 0.3; sound('hit'); if (!lives) over = 1; } else { score += kinds[f.k]; sound('coin'); } say(); } else if (f.y > H + 8) falling.splice(i, 1); }
    }, (k, on) => { const d = KEY[k] ?? KEY[k.toLowerCase?.()]; if (d) on ? held.add(d) : held.delete(d); return !!d; });
    const to = e => { const r = g.el.getBoundingClientRect(); aim = (e.clientX - r.left) / r.width * W; }; g.el.onpointerdown = e => { to(e); g.el.setPointerCapture(e.pointerId); }; g.el.onpointermove = e => { if (e.pointerType === 'mouse' || e.buttons) to(e); };
    return g.stop;
  },
  bytes(box, { sound, end }) { // slide and join, like the famous game with 2048
    const N = 4, g = Array(16).fill(0), KEY = { ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right' }, HUE = ['#e7f3ee', '#fff2c4', '#ffd768', '#ffc531', '#f0a03a', '#f0873a', '#e0383e', '#c0467e', '#8d55c7', '#2f6fd0', '#1f9d6b', '#20204a']; let score = 0, done = false, wait;
    const add = () => { const free = g.flatMap((v, i) => v ? [] : [i]); if (free.length) g[free[Math.floor(Math.random() * free.length)]] = Math.random() < 0.9 ? 1 : 2; };
    const lane = (d, i) => Array.from({ length: N }, (_, k) => d === 'left' ? i * N + k : d === 'right' ? i * N + 3 - k : d === 'up' ? k * N + i : (3 - k) * N + i);
    const slide = (d, dry) => { let moved = false, gain = 0; for (let i = 0; i < N; i++) { const at = lane(d, i), was = at.map(k => g[k]), v = was.filter(Boolean), out = []; while (v.length) { const a = v.shift(); if (v[0] === a) { v.shift(); out.push(a + 1); gain += 2 ** (a + 1); } else out.push(a); } while (out.length < N) out.push(0); if (out.some((x, k) => x !== was[k])) { moved = true; if (!dry) at.forEach((k, j) => { g[k] = out[j]; }); } } return moved && { gain }; };
    box.innerHTML = `${bar('0 points', '')}<div class="bytes" tabindex="0" role="group" aria-label="Number tiles. Slide them with the arrow keys."></div><p>Arrow keys or swipe. Two equal numbers become one.</p><div class="row"><button data-stop>Stop here</button></div>`; const el = box.querySelector('.bytes');
    const show = () => { el.innerHTML = g.map(v => `<span style="background:${HUE[Math.min(11, v)]};color:${v > 5 ? '#fff' : '#20204a'}">${v ? 2 ** v : ''}</span>`).join(''); box.querySelector('#pts').textContent = `${Math.floor(score / 10)} points`; };
    const over = () => { if (!done) { done = true; clearInterval(time.tick); wait = setTimeout(() => end(Math.floor(score / 10)), 600); } }, time = clock(box, 120, over);
    const go = d => { if (done) return; const r = slide(d); if (!r) return; score += r.gain; sound(r.gain ? 'coin' : 'flip'); add(); show(); if (!['up', 'down', 'left', 'right'].some(x => slide(x, true))) { sound('hit'); over(); } };
    const down = e => { const d = KEY[e.key] ?? KEY[e.key.toLowerCase?.()]; if (d) { e.preventDefault(); go(d); } }; addEventListener('keydown', down); let from; el.onpointerdown = e => { from = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); }; el.onpointermove = e => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; if (Math.hypot(x, y) > 28) { from = null; go(Math.abs(x) > Math.abs(y) ? x > 0 ? 'right' : 'left' : y > 0 ? 'down' : 'up'); } }; el.onpointerup = el.onpointercancel = () => { from = null; };
    box.querySelector('[data-stop]').onclick = over; add(); add(); show(); el.focus(); return () => { clearInterval(time.tick); clearTimeout(wait); removeEventListener('keydown', down); };
  },
  raga(box, { sound, end, look }) {
    const W = 180, H = 130, held = new Set(), KEY = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }; let x = 90, aim = null, score = 0, over = 0, kick = 0; const b = { x: 90, y: 20, u: 12, v: 0 };
    box.innerHTML = bar('0 kicks', 'Arrow keys, or touch');
    const g = stage(box, W, H, 'Keep the ball in the air', (c, dt, now) => {
      if (over && (over -= dt) <= 0) return end(score); const dir = (held.has(1) ? 1 : 0) - (held.has(-1) ? 1 : 0); if (!over) { if (dir) { x += dir * 120 * dt; aim = null; } else if (aim !== null) x += Math.sign(aim - x) * Math.min(Math.abs(aim - x), 170 * dt); } x = Math.max(10, Math.min(W - 10, x)); kick -= dt;
      if (!over) { b.v += (150 + Math.min(130, score * 5)) * dt; b.x += b.u * dt; b.y += b.v * dt; if (b.x < 5 || b.x > W - 5) { b.u *= -1; b.x = Math.max(5, Math.min(W - 5, b.x)); } if (b.v > 0 && b.y > H - 30 && b.y < H - 16 && Math.abs(b.x - x) < 13) { score++; kick = 0.18; b.v = -Math.sqrt(2 * (150 + Math.min(130, score * 5)) * (62 + Math.random() * 22)); b.u = Math.max(-75, Math.min(75, (b.x - x) * 3 + (Math.random() - 0.5) * (30 + score * 3))); sound('bounce'); box.querySelector('#pts').textContent = `${score} kick${score > 1 ? 's' : ''}`; } if (b.y > H - 12) { over = 1; b.y = H - 12; sound('hit'); } }
      rect(c, 0, 0, W, 60, '#9bdcf2'); rect(c, 0, 60, W, 30, '#5fb08a'); for (let i = 0; i < 6; i++) { disc(c, 14 + i * 32, 62, 11, i % 2 ? '#3f8f70' : '#4b9f7c'); } rect(c, 0, 84, W, H - 84, '#e2a868'); rect(c, 0, H - 9, W, 2, P.white); rect(c, 88, 50, 3, 70, P.woodD); rect(c, 4, 54, 172, 2, P.white); for (let i = 4; i < 176; i += 6) rect(c, i, 56, 1, 14, '#f4ead8'); rect(c, 4, 62, 172, 1, '#f4ead8'); rect(c, 4, 70, 172, 1, P.white);
      c.globalAlpha = 0.3; rect(c, b.x - 5, H - 8, 11, 2, P.ink); c.globalAlpha = 1; person(c, look, x, H - 6, { frame: over ? 0 : kick > 0 ? 2 : dir || (aim !== null && Math.abs(aim - x) > 2) ? 1 + Math.floor(now * 8) % 2 : 0, flip: b.x < x }); if (kick > 0) rect(c, x + (b.x < x ? -11 : 5), H - 14, 7, 3, P.ink);
      disc(c, b.x, b.y, 5, P.yellowD); disc(c, b.x, b.y, 4, P.yellow); const k = Math.floor(now * 9) % 3; for (let i = -3; i <= 3; i += 3) { rect(c, b.x + i, b.y - 3 + k, 1, 5, P.wood); rect(c, b.x - 3, b.y + i, 7, 1, P.yellowD); }
    }, (k, on) => { const d = KEY[k] ?? KEY[k.toLowerCase?.()]; if (d) on ? held.add(d) : held.delete(d); return !!d; });
    const to = e => { const r = g.el.getBoundingClientRect(); aim = (e.clientX - r.left) / r.width * W; }; g.el.onpointerdown = e => { to(e); g.el.setPointerCapture(e.pointerId); }; g.el.onpointermove = e => { if (e.pointerType === 'mouse' || e.buttons) to(e); }; return g.stop;
  },
  race(box, { sound, end }) {
    const W = 120, H = 170, at = i => 30 + i * 30; let lane = 1, x = 60, lives = 3, score = 0, t = 0, run = 0, wait = 0.6, over = 0, safe = 0; const road = [], say = () => { box.querySelector('#pts').textContent = `${Math.floor(score)} points`; box.querySelector('#left').textContent = '♥'.repeat(lives) + '♡'.repeat(3 - lives); }, turn = d => { const to = Math.max(0, Math.min(2, lane + d)); if (to !== lane && !over) { lane = to; sound('step'); } }, KEY = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 };
    box.innerHTML = bar('0 points', '♥♥♥'); box.classList.add('tall');
    const g = stage(box, W, H, 'Drive home. Left and right change the lane.', (c, dt) => {
      if (over && (over -= dt) <= 0) return end(Math.floor(score)); t += dt; safe -= dt; const v = over ? 0 : 70 + Math.min(120, t * 2.6); run += v * dt; if (!over) score += dt * 0.8; x += Math.sign(at(lane) - x) * Math.min(Math.abs(at(lane) - x), 190 * dt);
      if (!over && (wait -= dt) <= 0) { wait = Math.max(0.34, 0.95 - t * 0.012); const a = Math.floor(Math.random() * 3), bad = ['cow', 'cone', 'car', 'hole']; road.push({ i: a, y: -16, k: bad[Math.floor(Math.random() * 4)] }); if (Math.random() < 0.75) road.push({ i: (a + 1 + Math.floor(Math.random() * 2)) % 3, y: -16 - Math.random() * 14, k: 'coin' }); if (t > 25 && Math.random() < 0.3) { const f = [0, 1, 2].find(i => i !== a && !road.some(o => o.y < 10 && o.i === i)); if (f !== undefined) road.push({ i: f, y: -16, k: 'cone' }); } }
      rect(c, 0, 0, W, H, P.leaf); for (let i = 0; i < 16; i++) { const y = (i * 23 + run) % (H + 30) - 15; for (const s of [5, 112]) { disc(c, s, y, 5, i % 3 ? P.green : P.greenD); if (i % 4 === 0) disc(c, s, y - 1, 2, P.pink); } } rect(c, 14, 0, 92, H, '#5b6178'); rect(c, 14, 0, 2, H, P.white); rect(c, 104, 0, 2, H, P.white); for (let y = run % 24 - 24; y < H; y += 24) { rect(c, 44, y, 2, 12, '#e8e3c0'); rect(c, 74, y, 2, 12, '#e8e3c0'); }
      for (let n = road.length; n--;) { const o = road[n], a = at(o.i), y = o.y += v * dt;
        if (o.k === 'coin') { disc(c, a, y, 5, P.yellowD); disc(c, a, y, 3, P.yellow); } else if (o.k === 'cow') { rect(c, a - 6, y - 8, 12, 16, P.white); rect(c, a - 5, y - 5, 5, 5, P.ink); rect(c, a + 1, y + 1, 4, 5, P.ink); rect(c, a - 4, y + 8, 8, 5, '#f7d0a8'); rect(c, a - 6, y + 7, 2, 2, P.ink); rect(c, a + 4, y + 7, 2, 2, P.ink); } else if (o.k === 'cone') { rect(c, a - 6, y + 4, 12, 2, P.orange); rect(c, a - 4, y - 1, 8, 5, P.orange); rect(c, a - 3, y - 4, 6, 3, P.white); rect(c, a - 2, y - 8, 4, 4, P.orange); } else if (o.k === 'hole') { disc(c, a, y, 7, '#3a3f55'); disc(c, a, y + 1, 5, P.ink); } else { rect(c, a - 7, y - 11, 14, 22, P.blue); rect(c, a - 5, y - 6, 10, 5, P.glass); rect(c, a - 5, y + 4, 10, 4, P.glass); rect(c, a - 6, y - 11, 3, 1, P.red); rect(c, a + 3, y - 11, 3, 1, P.red); }
        if (!over && Math.abs(y - (H - 26)) < (o.k === 'coin' ? 15 : 17) && Math.abs(a - x) < 12) { if (o.k === 'coin') { score += 2; sound('coin'); road.splice(n, 1); } else if (safe <= 0) { lives--; safe = 1.4; sound('hit'); road.splice(n, 1); if (!lives) over = 1; } } else if (y > H + 20) road.splice(n, 1); }
      if (safe <= 0 || Math.floor(t * 12) % 2) { const y = H - 26; rect(c, x - 9, y - 9, 2, 6, P.ink); rect(c, x + 7, y - 9, 2, 6, P.ink); rect(c, x - 9, y + 4, 2, 6, P.ink); rect(c, x + 7, y + 4, 2, 6, P.ink); rect(c, x - 7, y - 13, 14, 26, P.red); rect(c, x - 5, y - 6, 10, 5, P.glass); rect(c, x - 5, y + 6, 10, 3, P.glass); rect(c, x - 5, y, 10, 5, P.woodL); rect(c, x - 3, y + 1, 4, 3, P.yellow); rect(c, x - 6, y - 13, 3, 1, P.glow); rect(c, x + 3, y - 13, 3, 1, P.glow); } say();
    }, (k, on) => { const d = KEY[k] ?? KEY[k.toLowerCase?.()]; if (d && on) turn(d); return !!d; });
    g.el.onpointerdown = e => { const r = g.el.getBoundingClientRect(); turn((e.clientX - r.left) / r.width * W < x ? -1 : 1); }; return () => { g.stop(); box.classList.remove('tall'); };
  },
  fish(box, { sound, end, look }) { // end(quality), or end(null) when the fish got away
    const W = 180, H = 110; let step = 'wait', t = 0, bite = 1.4 + Math.random() * 2.6, mark = 0, result = 0; const size = 0.2, at = 0.25 + Math.random() * 0.5;
    box.innerHTML = '<p id="why" role="status">Wait for the float to go down…</p>';
    const press = () => {
      const say = box.querySelector('#why');
      if (step === 'wait') { step = 'gone'; t = 0; result = null; sound('no'); say.textContent = 'Too early! The fish swam away. Your ticket is safe.'; }
      else if (step === 'bite') { step = 'pull'; t = 0; sound('reel'); say.textContent = 'It is on the line! Press again when the marker is in the green.'; }
      else if (step === 'pull') { const off = Math.abs(mark - at); result = off < size * 0.22 ? 2 : off < size / 2 ? 1 : 0; step = 'out'; t = 0; sound('splash'); say.textContent = ['You got it, only just.', 'Good pull!', 'Perfect pull!'][result]; }
    };
    const g = stage(box, W, H, 'Fishing', (c, dt, now) => {
      t += dt; if (step === 'wait' && t > bite) { step = 'bite'; t = 0; sound('bite'); box.querySelector('#why').textContent = 'Now! Press!'; } if (step === 'bite' && t > 1.1) { step = 'gone'; t = 0; result = null; box.querySelector('#why').textContent = 'Too slow. It took the bait. Your ticket is safe.'; } if (step === 'gone' && t > 1.5 || step === 'out' && t > 1.1) return end(result);
      rect(c, 0, 0, W, 46, '#9bdcf2'); for (let x = 0; x < W; x++) rect(c, x, 34 - Math.sin(x / 19) * 7, 1, 14 + Math.sin(x / 19) * 7, '#5fb08a'); rect(c, 0, 46, W, H - 46, '#3f9fd0'); for (let i = 0; i < 40; i++) rect(c, (i * 47 + now * 4) % W, 50 + i * 31 % 58, 7, 1, i % 2 ? '#7cc4e6' : '#2f86b8');
      rect(c, 0, 52, 46, 5, P.woodL); rect(c, 0, 57, 46, 2, P.wood); rect(c, 8, 59, 3, 20, P.woodD); rect(c, 36, 59, 3, 20, P.woodD); person(c, look, 34, 53); const lift = step === 'pull' || step === 'out' ? 8 : 0; for (let i = 0; i < 34; i++) rect(c, 38 + i, 44 - i * 0.6 - lift * i / 34, 1, 1, P.woodD);
      const fy = 72 + (step === 'bite' ? 6 + Math.sin(now * 30) * 2 : step === 'out' ? -t * 40 : Math.sin(now * 2) * 1.5); for (let i = 0; i < 20; i++) rect(c, 72 + i * 1.6, 24 - lift + (fy - 24 + lift) * (i / 20) ** 1.3, 1, 1, P.white); disc(c, 104, fy, 3, P.red); rect(c, 101, fy + 1, 7, 2, P.white); if (step === 'bite') { rect(c, 103, 50, 3, 8, P.red); rect(c, 103, 60, 3, 3, P.red); } if (step === 'bite' || step === 'out') for (let i = 0; i < 8; i++) rect(c, 104 + Math.cos(i) * (6 + t * 12), 74 + Math.sin(i * 2) * 4 - t * 6, 2, 2, P.white);
      if (step === 'pull') { mark = 0.5 - 0.5 * Math.cos(t * 3.4); rect(c, 28, 92, 124, 12, P.ink); rect(c, 30, 94, 120, 8, P.red); rect(c, 30 + (at - size / 2) * 120, 94, size * 120, 8, P.leaf); rect(c, 30 + (at - size * 0.22) * 120, 94, size * 0.44 * 120, 8, P.yellow); rect(c, 29 + mark * 120, 90, 3, 16, P.white); }
    }, (k, on) => { if ((k === ' ' || k === 'Enter') && on) { press(); return true; } return false; });
    box.insertAdjacentHTML('beforeend', '<button class="big" id="pull">Pull</button>'); const b = box.querySelector('#pull'); b.onpointerdown = e => { e.preventDefault(); press(); }; g.el.onpointerdown = press; // on press, not on release: timing matters
    return g.stop;
  },
};
