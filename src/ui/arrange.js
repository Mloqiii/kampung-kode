// Moving the furniture: drag a thing, or choose it and use the arrows.
import { fit, inside, ROOM } from '../draw/room.js';
import { things } from '../game/content.js';

const STEP = 2, moves = { left: [-STEP, 0], up: [0, -STEP], down: [0, STEP], right: [STEP, 0] }, boxes = new Map();
export const nameOf = (s, id) => id === 'bed' ? 'Bed' : id === 'desk' && !s.things.includes('desk') ? 'Table' : things[id].name;
const pictureOf = (i, s) => { // finds the edges by looking at the drawing itself
  const key = [i.id, s.home, s.things.includes('desk')].join(); if (boxes.has(key)) return boxes.get(key);
  const c = Object.assign(document.createElement('canvas'), { width: 200, height: 160 }).getContext('2d', { willReadFrequently: true }); i.draw(c, 80, 100, s, 0);
  const { data } = c.getImageData(0, 0, 200, 160), b = [200, 160, 0, 0]; for (let y = 0; y < 160; y++) for (let x = 0; x < 200; x++) if (data[(y * 200 + x) * 4 + 3]) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x + 1); b[3] = Math.max(b[3], y + 1); }
  const box = [b[0] - 80, b[1] - 100, b[2] - 80, b[3] - 100]; boxes.set(key, box); return box;
};
const list = (s, which) => inside(which, s).map(i => `<button data-pick="${i.id}" aria-pressed="false">${nameOf(s, i.id)}</button>`).join('');
export const arrangeBody = s => `<div class="arrange"><canvas id="room" role="img" aria-label="Your room"></canvas><div class="picks" aria-label="Things in your room">${list(s, 'room')}</div>
  <canvas id="living" role="img" aria-label="Your living room"></canvas>${inside('living', s).length ? '' : '<p class="note">The Kedai sells more things for the living room.</p>'}<div class="picks" aria-label="Things in your living room">${list(s, 'living')}</div>
  <div class="mover"><b id="picked">Nothing chosen</b>${[['left', '←'], ['up', '↑'], ['down', '↓'], ['right', '→']].map(([d, a]) => `<button data-nudge="${d}" aria-label="Move ${d}">${a}</button>`).join('')}</div><div class="row"><button data-back>Put everything back</button></div></div>`;

export class Arrange {
  constructor(panel, game) {
    this.panel = panel; this.game = game; this.pick = null; this.drag = null;
    panel.addEventListener('pointerdown', e => this.down(e)); panel.addEventListener('pointermove', e => this.move(e)); panel.addEventListener('pointerup', () => this.drop(true)); panel.addEventListener('pointercancel', () => this.drop(false));
    panel.addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d || !this.on) return; if (d.pick) { this.pick = d.pick; this.show(); } else if (d.nudge) this.nudge(d.nudge); else if ('back' in d) { if (d.sure) game.do({ type: 'back' }); else { d.sure = 1; e.target.closest('button').textContent = 'Really put back?'; } } });
    panel.addEventListener('keydown', e => { const d = e.key.startsWith('Arrow') && e.key.slice(5).toLowerCase(); if (d && this.on && this.pick) { e.preventDefault(); this.nudge(d); } });
  }
  get on() { return !!this.panel.querySelector('.arrange'); }
  find(id = this.pick) { for (const which of ['room', 'living']) { const i = inside(which, this.game.state).find(x => x.id === id); if (i) return i; } return null; }
  show() { // after the panel was drawn again, or after another choice
    const i = this.on && this.find(); if (!this.on) return; for (const b of this.panel.querySelectorAll('[data-pick]')) b.setAttribute('aria-pressed', b.dataset.pick === this.pick);
    this.panel.querySelector('#picked').textContent = i ? nameOf(this.game.state, i.id) : 'Nothing chosen'; for (const b of this.panel.querySelectorAll('[data-nudge]')) b.disabled = !i;
  }
  to(i, x, y) { return fit(i.kind, pictureOf(i, this.game.state), x, y); }
  put(i, x, y) { const [a, b] = this.to(i, x, y); if (a !== i.x || b !== i.y) this.game.do({ type: 'place', id: i.id, x: a, y: b }); }
  nudge(d) { const i = this.find(); if (i) this.put(i, i.x + moves[d][0], i.y + moves[d][1]); }
  spot(e, canvas) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * ROOM[0], (e.clientY - r.top) / r.height * ROOM[1]]; }
  down(e) {
    const canvas = e.target.closest('.arrange canvas'); if (!canvas || e.button) return;
    const [x, y] = this.spot(e, canvas), near = e.pointerType === 'touch' ? 5 : 1, i = inside(canvas.id, this.game.state).reverse().find(i => { const [l, t, r, b] = pictureOf(i, this.game.state); return x >= i.x + l - near && x < i.x + r + near && y >= i.y + t - near && y < i.y + b + near; }); // the front one first
    this.pick = i?.id ?? null; this.show(); if (!i) return; e.preventDefault(); canvas.setPointerCapture(e.pointerId); this.drag = { i, canvas, dx: i.x - x, dy: i.y - y, at: [i.x, i.y] };
  }
  move(e) { const g = this.drag; if (g) { const [x, y] = this.spot(e, g.canvas); g.at = this.to(g.i, x + g.dx, y + g.dy); } }
  drop(keep) { const g = this.drag; this.drag = null; if (g && keep) this.put(g.i, ...g.at); }
  see(s) { const g = this.drag; return g ? { ...s, spots: { ...s.spots, [g.i.id]: g.at } } : s; } // the room while something is in your hand
  mark(canvas, s) {
    const i = canvas.closest('.arrange') && inside(canvas.id, this.see(s)).find(x => x.id === this.pick); if (!i) return;
    const c = canvas.getContext('2d'), [l, t, r, b] = pictureOf(i, s); c.fillStyle = '#ffc531'; for (const [x, y, w, h] of [[l - 2, t - 2, r - l + 4, 1], [l - 2, b + 1, r - l + 4, 1], [l - 2, t - 2, 1, b - t + 4], [r + 1, t - 2, 1, b - t + 4]]) c.fillRect(i.x + x, i.y + y, w, h);
  }
}
