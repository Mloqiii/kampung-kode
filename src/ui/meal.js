// A short scene after you eat or drink. It uses the picture of the food itself: food loses bites, a glass gets empty.
import { item } from '../draw/items.js';
import { food, line, P, person, rect, skins } from '../draw/sprites.js';
import { esc } from './bits.js';

export const drinks = ['teh', 'milo', 'kopi', 'jus'];
const TIMES = [0.45, 0.95, 1.45], LONG = 2.3, W = 76, H = 56; // when each bite happens, and how long the scene is, in seconds

function portion(c, id, eaten) { // the food after this many bites
  c.clearRect(0, 0, 24, 20); (food[id] ?? item[id])(c);
  if (drinks.includes(id)) { c.globalCompositeOperation = 'source-atop'; rect(c, 8, 0, 8, [0, 9, 13, 17][eaten], P.glass); c.globalCompositeOperation = 'source-over'; return; }
  c.globalCompositeOperation = 'destination-out'; // teeth marks, from the side of the mouth
  for (let i = 0; i < eaten; i++) for (const [x, y] of [[0, 3], [2, 8], [1, 13]]) { c.beginPath(); c.arc(i * 8 + x, y, 5, 0, 7); c.fill(); }
  c.globalCompositeOperation = 'source-over';
}
export function meal(top, { id, name, look, from, to, max, sound }) {
  document.querySelector('.meal')?.remove(); // one meal at a time
  const el = document.createElement('button'), drink = drinks.includes(id), gain = to - from; el.type = 'button'; el.className = 'meal'; el.tabIndex = -1; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<canvas width="${W}" height="${H}"></canvas><b>${esc(name)}</b><progress value="${from}" max="${max}"></progress><span class="plus">${gain ? `+${gain} energy` : 'Energy is full'}</span>`;
  el.onclick = () => el.remove(); top.append(el); // a tap skips it
  const c = el.firstChild.getContext('2d'), bar = el.querySelector('progress'), small = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d'), me = small(24, 32), dish = small(24, 20);
  me.imageSmoothingEnabled = c.imageSmoothingEnabled = false; person(me, look, 12, 31); let start, bites = 0;
  portion(dish, id, 0);
  const frame = now => {
    if (!el.isConnected) return; start ??= now; const t = (now - start) / 1000; if (t > LONG) return el.remove();
    const n = TIMES.filter(x => t >= x).length, near = Math.max(0, ...TIMES.map(x => 1 - Math.abs(t - x) / 0.24)), chew = n && t < TIMES[2] + 0.45 && Math.floor(t * 9) % 2;
    if (n > bites) { bites = n; portion(dish, id, n); sound(n < 3 ? drink ? 'gulp' : 'munch' : 'eat'); if (n === 3) el.classList.add('done'); }
    bar.value = from + gain * n / 3;
    rect(c, 0, 0, W, H, '#ffe3b0'); for (let i = 0; i < W; i += 12) rect(c, i, 0, 6, H, '#ffdca0'); // the wall of a kopitiam
    c.drawImage(me.canvas, 0, 0, 24, 32, 4, chew ? -7 : -8, 48, 64);
    rect(c, 0, 48, W, 3, P.woodL); rect(c, 0, 51, W, 5, P.wood);
    const x = Math.round(48 - near * (drink ? 20 : 15)), y = Math.round(29 - near * 11), skin = skins[look.skin] ?? skins[1];
    c.drawImage(dish.canvas, x, y);
    if (near > 0.1) line(c, 33, 39, x + (drink ? 6 : 4), y + 15, skin, 4); // the arm
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
