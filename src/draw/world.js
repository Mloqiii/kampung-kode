// The street. It only reads the game state and draws it: no rules in here.
import { P, cat, disc, lamp, lantern, mural, palm, person, rect, sign, signWidth, thing, tree, vehicle } from './sprites.js';

export const WIDTH = 1130;
export const places = [
  { id: 'home', name: 'Home', x: 100, half: 52 },
  { id: 'food', name: 'Kopitiam Rosnah', x: 325, half: 50 },
  { id: 'jobs', name: 'Kode office', x: 485, half: 52 },
  { id: 'shop', name: 'Kedai Serbaguna', x: 650, half: 48 },
  { id: 'cars', name: 'Uncle Lim Motor', x: 815, half: 56 },
  { id: 'houses', name: 'Rumah Agent', x: 980, half: 44 },
];
const SKY = { morning: ['#6ec6e8', '#fbe3c0'], noon: ['#3fa4e0', '#c4ecf4'], sunset: ['#4b4aa0', '#ff9a62'], night: ['#12143a', '#3a3f7e'] };
export const phaseOf = s => ['morning', 'morning', 'noon', 'noon', 'sunset', 'sunset'][s.dayJobs] ?? 'night';
export const sky = phase => SKY[phase];
const lerp = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

/* ---------- buildings: x is the left edge, y is the ground, `lit` turns the lights on ---------- */
const win = (c, x, y, w, h, lit) => { rect(c, x - 1, y - 1, w + 2, h + 2, P.white); rect(c, x, y, w, h, lit ? P.glow : P.glass); rect(c, x + Math.floor(w / 2), y, 1, h, P.white); rect(c, x, y + Math.floor(h / 2), w, 1, P.white); if (!lit) rect(c, x + 1, y + 1, 2, 1, P.white); };
const door = (c, x, y, h = 22, col = P.wood) => { rect(c, x - 1, y - h - 1, 14, h + 1, P.woodD); rect(c, x, y - h, 12, h, col); rect(c, x + 2, y - h + 2, 8, 7, P.woodD); rect(c, x + 9, y - h / 2, 1, 2, P.yellow); };
const board = (c, text, mid, y, bg, fg) => { const w = signWidth(text) + 6; rect(c, mid - w / 2 - 1, y - 1, w + 2, 11, P.ink); rect(c, mid - w / 2, y, w, 9, bg); sign(c, text, mid - w / 2 + 3, y + 2, fg); };
const awning = (c, x, y, w, a, b) => { for (let i = 0; i < w; i += 8) { rect(c, x + i, y, Math.min(8, w - i), 9, i / 8 % 2 ? a : b); rect(c, x + i + 1, y + 9, Math.min(6, w - i - 1), 2, i / 8 % 2 ? a : b); } rect(c, x, y, w, 1, P.white); };
function roof(c, x, y, w, h, col, dark, over = 6) { // a sloping roof standing on y
  for (let i = 0; i < h; i++) { const k = i / h * (w * 0.32); rect(c, x - over + k, y - 1 - i, w + over * 2 - k * 2, 1, i % 4 === 3 ? dark : col); }
}
export const homeDraw = {
  room(c, x, y, lit) {
    rect(c, x + 12, y - 78, 76, 78, '#f4c9b0'); rect(c, x + 10, y - 82, 80, 5, P.redD); rect(c, x + 12, y - 42, 76, 3, '#d99a7c');
    win(c, x + 20, y - 68, 16, 16, lit); win(c, x + 64, y - 68, 16, 16, false); rect(c, x + 42, y - 66, 16, 12, P.greyL); for (let i = 0; i < 4; i++) rect(c, x + 43, y - 64 + i * 3, 14, 1, P.grey);
    board(c, 'BILIK SEWA', x + 50, y - 38, P.yellow, P.ink); door(c, x + 24, y); rect(c, x + 48, y - 24, 34, 24, P.greyL); for (let i = 0; i < 8; i++) rect(c, x + 48, y - 23 + i * 3, 34, 1, P.grey);
  },
  kampung(c, x, y, lit) {
    for (const k of [12, 34, 60, 84]) { rect(c, x + k, y - 16, 4, 16, P.woodD); rect(c, x + k - 1, y - 2, 6, 2, P.greyD); }
    rect(c, x + 8, y - 44, 84, 28, P.woodL); for (let i = 0; i < 84; i += 6) rect(c, x + 8 + i, y - 44, 1, 28, P.wood); rect(c, x + 4, y - 18, 92, 3, P.woodD);
    win(c, x + 16, y - 38, 14, 13, lit); win(c, x + 70, y - 38, 14, 13, lit); door(c, x + 44, y - 18, 21, P.green);
    for (let i = 0; i < 6; i++) rect(c, x + 40 - i, y - 15 + i * 3, 20 + i * 2, 2, i % 2 ? P.wood : P.woodL);
    roof(c, x + 8, y - 44, 84, 30, P.red, P.redD, 8); for (let i = 0; i < 5; i++) { rect(c, x + 44 - i + 4, y - 75 - i, 2, 1, P.yellow); rect(c, x + 50 + i, y - 75 - i, 2, 1, P.yellow); }
    rect(c, x, y - 45, 100, 2, P.yellow);
  },
  terrace(c, x, y, lit) {
    rect(c, x + 8, y - 72, 84, 72, P.wall); rect(c, x + 8, y - 40, 84, 3, P.greyL); rect(c, x + 48, y - 72, 2, 72, P.greyL);
    roof(c, x + 8, y - 72, 84, 20, '#c25a34', '#93401f', 4);
    win(c, x + 16, y - 62, 22, 16, lit); win(c, x + 60, y - 62, 22, 16, lit); rect(c, x + 14, y - 44, 26, 3, P.woodD); rect(c, x + 58, y - 44, 26, 3, P.woodD);
    door(c, x + 18, y, 24, P.blue); win(c, x + 56, y - 30, 28, 16, lit);
    for (let i = 0; i < 46; i += 4) rect(c, x + 48 + i, y - 12, 2, 12, P.ink); rect(c, x + 48, y - 10, 46, 1, P.ink); disc(c, x + 6, y - 5, 5, P.green); disc(c, x + 40, y - 3, 3, P.leaf);
  },
  bungalow(c, x, y, lit) {
    rect(c, x - 6, y - 52, 70, 52, P.white); rect(c, x + 58, y - 74, 48, 74, '#dfeaf2'); rect(c, x + 54, y - 80, 56, 6, P.ink); rect(c, x - 10, y - 57, 74, 6, P.ink);
    win(c, x + 2, y - 42, 30, 24, lit); win(c, x + 66, y - 66, 32, 18, lit); rect(c, x + 60, y - 44, 46, 2, P.grey); for (let i = 0; i < 46; i += 4) rect(c, x + 60 + i, y - 52, 1, 8, P.grey); rect(c, x + 60, y - 53, 46, 1, P.greyD);
    door(c, x + 42, y, 28, P.yellowD); rect(c, x + 66, y - 30, 34, 30, P.woodL); for (let i = 0; i < 6; i++) rect(c, x + 66, y - 26 + i * 5, 34, 1, P.wood);
    for (const k of [-8, 4, 16, 28]) disc(c, x + k, y - 4, 5, k % 8 ? P.leaf : P.green); for (const k of [-6, 8, 22]) rect(c, x + k, y - 8, 2, 2, P.pink);
  },
};
function kopitiam(c, x, y, lit) {
  rect(c, x, y - 76, 100, 76, '#bfe3d3'); rect(c, x - 3, y - 80, 106, 5, P.greenD); win(c, x + 10, y - 70, 14, 14, lit); win(c, x + 43, y - 70, 14, 14, lit); win(c, x + 76, y - 70, 14, 14, lit);
  board(c, 'KOPITIAM', x + 50, y - 53, P.red, P.white); awning(c, x - 4, y - 40, 108, P.red, P.white);
  rect(c, x + 4, y - 29, 92, 29, lit ? '#8a5a34' : '#5b3d2c'); for (let i = 0; i < 92; i += 6) for (let j = 0; j < 12; j += 6) rect(c, x + 4 + i, y - 12 + j, 5, 5, (i + j) / 6 % 2 ? P.wall : P.greenD);
  rect(c, x + 10, y - 20, 30, 20, P.woodL); rect(c, x + 8, y - 21, 34, 2, P.white); for (let i = 0; i < 4; i++) rect(c, x + 12 + i * 7, y - 25, 4, 4, [P.white, P.orange, P.yellow, P.white][i]);
  person(c, { skin: 1, hair: 2, shirt: 4 }, x + 52, y - 2); rect(c, x + 66, y - 11, 22, 2, P.white); rect(c, x + 76, y - 9, 2, 9, P.grey);
  for (const k of [62, 86]) { rect(c, x + k, y - 7, 7, 2, P.red); rect(c, x + k, y - 5, 1, 5, P.redD); rect(c, x + k + 6, y - 5, 1, 5, P.redD); }
}
function office(c, x, y, lit, art) {
  rect(c, x, y - 104, 104, 104, '#4d6fb3'); rect(c, x, y - 104, 104, 4, P.ink); rect(c, x + 40, y - 112, 2, 8, P.greyD); rect(c, x + 34, y - 114, 14, 3, P.grey);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { if (art && k < 2 && r) continue; const on = lit && (r * 5 + k * 3) % 4 > 0; rect(c, x + 6 + k * 16, y - 92 + r * 19, 12, 13, on ? P.glow : P.glass); if (!on) rect(c, x + 7 + k * 16, y - 91 + r * 19, 3, 1, P.white); }
  board(c, 'KODE', x + 52, y - 36, P.ink, '#4be08a'); rect(c, x + 34, y - 25, 36, 25, P.ink); rect(c, x + 36, y - 23, 15, 23, lit ? P.glow : P.glass); rect(c, x + 53, y - 23, 15, 23, lit ? P.glow : P.glass);
  if (art) mural(c, x + 3, y - 74, 32, 40); rect(c, x + 80, y - 18, 16, 12, P.white); for (let i = 0; i < 4; i++) rect(c, x + 82, y - 16 + i * 2 + (i > 1 ? 1 : 0), 5 + i * 5 % 8, 1, [P.red, P.blue, P.green, P.ink][i]); rect(c, x + 82, y - 6, 1, 6, P.woodD); rect(c, x + 93, y - 6, 1, 6, P.woodD);
}
function kedai(c, x, y, lit) {
  rect(c, x, y - 66, 96, 66, P.yellow); rect(c, x - 3, y - 70, 102, 5, P.yellowD); board(c, 'KEDAI', x + 48, y - 60, P.blue, P.white); awning(c, x - 4, y - 46, 104, P.blue, P.white);
  rect(c, x + 6, y - 34, 50, 28, lit ? P.glow : P.glass); rect(c, x + 6, y - 6, 50, 6, P.yellowD); thing.lamp(c, x + 10, y - 6); thing.plant(c, x + 22, y - 6); rect(c, x + 42, y - 14, 9, 8, P.red); rect(c, x + 44, y - 18, 5, 4, P.pink); door(c, x + 66, y, 26, P.red);
  for (const [k, q] of [[82, P.orange], [89, P.leaf]]) { rect(c, x + k, y - 8, 6, 8, P.woodL); rect(c, x + k, y - 11, 6, 3, q); }
}
function garage(c, x, y, lit) {
  rect(c, x, y - 58, 112, 58, P.greyL); rect(c, x - 3, y - 63, 118, 6, P.red); board(c, 'MOTOR', x + 36, y - 54, P.ink, P.yellow); rect(c, x + 6, y - 38, 64, 38, lit ? '#c9b071' : '#77859a');
  for (let i = 0; i < 3; i++) rect(c, x + 6, y - 38 + i * 2, 64, 1, P.greyD); vehicle(c, 'hatchback', x + 38, y - 1); win(c, x + 80, y - 44, 24, 14, lit); rect(c, x + 80, y - 22, 26, 22, P.greyD); for (const k of [0, 9, 18]) { disc(c, x + 84 + k, y - 5, 4, P.ink); disc(c, x + 84 + k, y - 5, 1, P.greyL); }
}
function agent(c, x, y, lit) {
  rect(c, x, y - 60, 88, 60, '#d8c2f0'); roof(c, x, y - 60, 88, 18, P.green, P.greenD, 5); board(c, 'RUMAH', x + 44, y - 56, P.white, P.redD); rect(c, x + 6, y - 38, 46, 26, lit ? P.glow : P.glass); rect(c, x + 5, y - 12, 48, 2, P.white);
  for (const [k, col] of [[10, P.red], [25, P.blue], [40, P.orange]]) { rect(c, x + k, y - 32, 10, 13, P.white); rect(c, x + k + 2, y - 25, 6, 4, col); rect(c, x + k + 3, y - 27, 4, 2, col); rect(c, x + k + 2, y - 20, 6, 1, P.grey); }
  door(c, x + 64, y, 26, P.green);
}

const folk = [
  { look: { skin: 1, hair: 3, shirt: 2 }, from: 205, to: 290, say: 'Pak Mat: “Fed workers earn 10% more. Eat first!”' },
  { look: { skin: 2, hair: 1, shirt: 5 }, from: 395, to: 440, say: 'Kavitha: “The job of the day pays double.”' },
  { look: { skin: 0, hair: 0, shirt: 4 }, from: 560, to: 610, say: 'Wei Jie: “You need jobs in all four skills to be promoted.”' },
  { look: { skin: 3, hair: 4, shirt: 3 }, from: 725, to: 765, say: 'Jonah: “Stuck? Your first hint is always free.”' },
  { look: { skin: 1, hair: 2, shirt: 0 }, from: 900, to: 940, say: 'Aisyah: “Something new happens every game day. Go to sleep and see.”' },
  { look: { skin: 2, hair: 0, shirt: 1 }, from: 1040, to: 1090, say: 'Arun: “I read the example twice. Then it made sense.”' },
];

export class World {
  constructor(canvas) { this.canvas = canvas; this.c = canvas.getContext('2d'); this.x = 150; this.face = false; this.moving = false; this.key = ''; }
  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    this.scale = Math.max(1, Math.min(Math.round(h / 190), Math.round(w / 165)));
    this.w = this.canvas.width = Math.ceil(w / this.scale); this.h = this.canvas.height = Math.ceil(h / this.scale);
    this.ground = this.h - Math.max(38, Math.min(96, Math.round(this.h * 0.27)));
    this.key = '';
  }
  get cam() { return Math.max(0, Math.min(WIDTH - this.w, this.x - this.w / 2)); }
  toWorld(px) { return px / this.scale + this.cam; }

  prepare(s, still) { // the street changes rarely, so draw it once and reuse it
    const phase = phaseOf(s), key = [phase, s.home, s.vehicle, s.vehicles, s.things, this.w, this.h].join('|');
    if (key === this.key) return;
    this.key = key; this.phase = phase;
    const G = this.ground, night = phase === 'night', lit = night || phase === 'sunset', make = (w) => { const k = document.createElement('canvas'); k.width = w; k.height = this.h; return k; };
    this.back = make(this.w); let c = this.back.getContext('2d');
    const [a, b] = SKY[phase]; for (let i = 0; i < 12; i++) rect(c, 0, Math.round(G * i / 12), this.w, Math.ceil(G / 12) + 1, lerp(a, b, i / 11));
    const sx = this.w * 0.76, sy = { morning: G * 0.42, noon: G * 0.14, sunset: G * 0.62, night: G * 0.16 }[phase];
    if (night) { for (let i = 0; i < 70; i++) rect(c, (i * 97) % this.w, (i * 53) % (G * 0.7), 1, 1, i % 3 ? '#8f93cf' : P.white); disc(c, sx, sy, 9, '#f5f0d0'); disc(c, sx + 4, sy - 2, 8, lerp(a, b, 0.2)); }
    else { disc(c, sx, sy, 12, phase === 'sunset' ? '#ffd27a' : '#fff1b8'); disc(c, sx, sy, 9, phase === 'sunset' ? '#ffb14a' : '#ffd84d'); }
    const far = this.w + WIDTH * 0.35 | 0; this.hills = make(far); c = this.hills.getContext('2d');
    for (let x = 0; x < far; x++) { const k = 46 + Math.sin(x / 47) * 14 + Math.sin(x / 19 + 1) * 5; rect(c, x, G - k, 1, k, { night: '#262b61', sunset: '#6b5b9e' }[phase] ?? '#8fc9c4'); }
    for (const [x, h] of [[150, 84], [158, 84]]) { rect(c, x, G - h, 5, h, night ? '#343a78' : '#a9cfd8'); rect(c, x + 2, G - h - 8, 1, 8, night ? '#343a78' : '#a9cfd8'); if (night) rect(c, x + 2, G - h - 8, 1, 1, P.red); } rect(c, 155, G - 52, 3, 2, night ? '#343a78' : '#a9cfd8');
    for (let x = 0; x < far; x++) { const k = 22 + Math.sin(x / 31 + 2) * 8 + Math.sin(x / 11) * 2; rect(c, x, G - k, 1, k, { night: '#1c3a55', sunset: '#3f6a6e' }[phase] ?? '#5fb08a'); }
    for (let x = 20; x < far; x += 67) palm(c, x + x % 23, G - 8, 34 + x % 17, night ? '#163048' : '#3f8f70', night ? '#1a3a52' : '#3f9c73');

    this.street = make(WIDTH); c = this.street.getContext('2d');
    rect(c, 0, G, WIDTH, 9, '#c9cdb9'); for (let x = 0; x < WIDTH; x += 12) rect(c, x, G + 1, 1, 7, '#adb29c'); rect(c, 0, G + 8, WIDTH, 2, '#8d927f');
    rect(c, 0, G + 10, WIDTH, 20, '#5b6178'); for (let x = 4; x < WIDTH; x += 26) rect(c, x, G + 19, 13, 1, '#e8e3c0'); rect(c, 0, G + 30, WIDTH, 2, '#8d927f');
    rect(c, 0, G + 32, WIDTH, this.h - G, P.leaf);
    for (let y = G + 36, r = 0; y < this.h; y += 5 + r, r++) { rect(c, 0, y, WIDTH, 2 + (r >> 1), '#8fd4d9'); for (let x = r * 5 % 9; x < WIDTH; x += 7 + r) { rect(c, x, y - 2, 1, 4, P.green); rect(c, x + 2, y - 1, 1, 3, P.greenD); } }
    if (s.things.includes('trees')) for (const x of [212, 268, 398, 568, 735, 905, 1062]) tree(c, x, G + 1); else for (const x of [232, 568, 905, 1072]) tree(c, x, G + 1, 1);
    homeDraw[s.home](c, 50, G, lit); kopitiam(c, 275, G, lit); office(c, 433, G, lit, s.things.includes('mural')); kedai(c, 602, G, lit); garage(c, 759, G, lit); agent(c, 936, G, lit);
    const parked = s.vehicles.filter(v => v !== 'walk' && v !== s.vehicle).slice(-2); parked.forEach((v, i) => vehicle(c, v, 184 + i * 52, G + 3 + i));
    for (const x of [22, 250, 415, 585, 750, 925, 1050]) lamp(c, x, G + 5);
    const day = night && c.getImageData(0, 0, WIDTH, this.h);
    if (night || phase === 'sunset') { c.globalCompositeOperation = 'source-atop'; rect(c, 0, 0, WIDTH, this.h, night ? 'rgba(18,20,70,.46)' : 'rgba(255,120,60,.13)'); c.globalCompositeOperation = 'source-over'; }
    if (night) { // lights go on top of the dark: lit windows keep their daytime colour
      const dark = c.getImageData(0, 0, WIDTH, this.h), from = new Uint32Array(day.data.buffer), to = new Uint32Array(dark.data.buffer), glow = 0xff8ae2ff; // P.glow as stored in memory
      for (let i = 0; i < from.length; i++) if (from[i] === glow) to[i] = glow;
      c.putImageData(dark, 0, 0);
      c.globalAlpha = 0.16; for (const x of [22, 250, 415, 585, 750, 925, 1050]) { for (let i = 0; i < 40; i++) rect(c, x - 5 - i / 4, G - 34 + i, 12 + i / 2, 1, P.glow); } c.globalAlpha = 1;
      for (const x of [22, 250, 415, 585, 750, 925, 1050]) { rect(c, x - 6, G - 32, 4, 2, P.glow); rect(c, x + 4, G - 32, 4, 2, P.glow); }
    }
    if (s.things.includes('lights')) for (let x = 14; x < WIDTH; x += 22) { const at = q => G - 96 + Math.sin(q / 40 * 3.14) * 5, y = at(x); if (night) { c.globalAlpha = 0.25; disc(c, x + 3, y + 3, 7, P.glow); c.globalAlpha = 1; } lantern(c, x, y); for (let i = 6; i < 23; i++) rect(c, x + i, y - 2 + (at(x + 22) - y) * i / 22 + Math.sin(i / 22 * 3.14) * 3, 1, 1, P.ink); }
  }

  draw(s, t, event, calm) {
    this.prepare(s);
    const { c, w, h, ground: G, cam } = this, ride = s.vehicle !== 'walk', px = Math.round(this.x - cam), step = this.moving ? 1 + (Math.floor(t * 8) % 2) : 0;
    c.drawImage(this.back, 0, 0);
    if (event === 'rain') rect(c, 0, 0, w, h, 'rgba(98,110,138,.62)');
    if (event === 'rainbow' && this.phase !== 'night') { c.globalAlpha = 0.45; for (const [q, R] of [[0, G * 0.7], [1, G * 0.52]]) ['#e0383e', '#f0873a', '#ffc531', '#4fbf67', '#2f6fd0', '#8d55c7'].forEach((col, i) => { c.fillStyle = col; for (let x = 0; x < w; x++) { const d = x - w * 0.42, r = R - i * 2.4; if (Math.abs(d) < r) c.fillRect(x, G - Math.sqrt(r * r - d * d) - 8, 1, 3); } if (q) c.globalAlpha = 0.2; }); c.globalAlpha = 1; }
    const cloud = this.phase === 'night' ? '#3d4284' : event === 'rain' ? '#9fb0c2' : this.phase === 'sunset' ? '#ffc4a0' : P.white;
    for (let i = 0; i < (event === 'rain' ? 9 : 5); i++) { const x = ((i * 137 + (calm ? 0 : t * (3 + i % 3)) - cam * 0.08) % (w + 80) + w + 80) % (w + 80) - 40, y = 12 + (i * 29) % Math.max(20, G * 0.32); rect(c, x, y, 30, 6, cloud); rect(c, x + 6, y - 4, 16, 4, cloud); rect(c, x - 5, y + 3, 40, 4, cloud); }
    c.drawImage(this.hills, Math.round(-cam * 0.35), 0);
    c.drawImage(this.street, -Math.round(cam), 0);
    if (!calm) for (let i = 0; i < 5; i++) { const k = (t * 0.5 + i / 5) % 1; c.globalAlpha = 0.5 * (1 - k); rect(c, 295 - cam + Math.sin(k * 8 + i) * 2, G - 26 - k * 14, 2, 2, P.white); } c.globalAlpha = 1;
    this.near = null;
    folk.forEach((f, i) => {
      const span = f.to - f.from, k = calm ? 0.3 : (t * 7 + i * 31) % (span * 2), x = f.from + (k < span ? k : span * 2 - k), close = Math.abs(x - this.x) < 13;
      if (close) this.near = f;
      person(c, f.look, x - cam, G + 6, { frame: calm || close ? 0 : 1 + (Math.floor(t * 4 + i) % 2), flip: close ? this.x < x : k >= span });
    });
    const cx = px + (this.face ? 22 : -22) * (ride ? 1.7 : 1);
    if (s.things.includes('cat')) cat(c, cx, G + (ride ? 25 : 9), this.moving ? Math.floor(t * 8) % 2 : 0, !this.face);
    if (ride) { c.save(); if (this.face) { c.translate(px, 0); c.scale(-1, 1); c.translate(-px, 0); } vehicle(c, s.vehicle, px, G + 27 - (this.moving && !calm ? Math.floor(t * 10) % 2 : 0), s.look); c.restore(); }
    else { person(c, s.look, px, G + 9, { frame: step, flip: this.face }); if (event === 'rain' && s.things.includes('umbrella')) { const u = px + (this.face ? -3 : 3); rect(c, u, G - 18, 1, 14, P.woodD); for (let i = 0; i < 7; i++) rect(c, u - 2 - i * 1.4, G - 25 + i, 5 + i * 2.8, 1, i === 6 ? P.redD : P.red); } }
    if (event === 'rain') { c.globalAlpha = 0.55; for (let i = 0; i < w * 0.7; i++) { const x = (i * 61 + (calm ? 0 : t * -40)) % w, y = (i * 97 + (calm ? 0 : t * 260)) % h; rect(c, (x + w) % w, y, 1, 5, '#cfe9ff'); } c.globalAlpha = 1; }
    if (this.phase === 'night' && !calm) for (let i = 0; i < 8; i++) { if (Math.sin(t * 2 + i * 2) > 0) rect(c, (i * 71 + Math.sin(t + i) * 12 - cam * 0.9 % w + w * 9) % w, G + 38 + (i * 13) % 40, 1, 1, P.glow); }
  }
}

export function preview(canvas, w, h, draw) { canvas.width = w; canvas.height = h; const c = canvas.getContext('2d'); c.clearRect(0, 0, w, h); draw(c); }
