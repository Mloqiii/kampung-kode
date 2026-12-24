// All art in the game is drawn by this code. No image files.
export const P = { ink: '#20204a', white: '#ffffff', red: '#e0383e', redD: '#a81f3a', yellow: '#ffc531', yellowD: '#e09a1a', green: '#1f9d6b', greenD: '#12704f', leaf: '#4fbf67', sky: '#6ec6e8', blue: '#2f6fd0', blueD: '#1f4a99', wood: '#b8713a', woodD: '#7a4322', woodL: '#dd9a55', grey: '#9aa7b8', greyD: '#5f6b80', greyL: '#d5dde6', wall: '#e7f3ee', glass: '#9fdcee', glow: '#ffe28a', pink: '#f28bb0', orange: '#f0873a', dark: '#2c2c4e' };

export const rect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
export function grid(c, rows, pal, x, y, flip) {
  x = Math.round(x); y = Math.round(y);
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const col = pal[row[i]]; if (col) { c.fillStyle = col; c.fillRect(x + (flip ? row.length - 1 - i : i), y + j, 1, 1); } } });
}
export function disc(c, x, y, r, col) { c.fillStyle = col; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r + r * 0.8 - j * j)); if (w >= 0) c.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1); } }

/* ---------- tiny sign letters ---------- */
const L = { A: '757 55', B: '656 56', C: '744 47', D: '655 56', E: '746 47', F: '746 44', G: '745 57', H: '557 55', I: '722 27', J: '111 57', K: '556 55', L: '444 47', M: '577 55', N: '755 55', O: '755 57', P: '757 44', R: '756 55', S: '747 17', T: '722 22', U: '555 57', V: '555 52', W: '557 75', Y: '557 22', Z: '712 47', 0: '755 57', 2: '717 47', 4: '557 11' };
export function sign(c, text, x, y, col) { c.fillStyle = col; [...text].forEach((ch, i) => { const g = L[ch]?.replace(' ', ''); if (g) [...g].forEach((n, j) => { for (let k = 0; k < 3; k++) if (+n & (4 >> k)) c.fillRect(Math.round(x) + i * 4 + k, Math.round(y) + j, 1, 1); }); }); }
export const signWidth = t => t.length * 4 - 1;

/* ---------- people ---------- */
export const skins = ['#f7d0a8', '#dba272', '#b0744a', '#7a4a30'];
export const shirts = [['#2f6fd0', '#1f4a99'], ['#e0383e', '#a81f3a'], ['#1f9d6b', '#12704f'], ['#ffc531', '#d88f16'], ['#8d55c7', '#61358f'], ['#f28bb0', '#c65c86']];
export const hairNames = ['Short hair', 'Long hair', 'Tudung', 'Songkok', 'Curly hair'];
const HEAD = [
  ['............', '...HHHHHH...', '..HHHHHHHH..', '..HHHHHSSH..', '..HHSSSSSS..', '..HSSSESSE..', '..SSSSESSE..', '..SSSSSSSS..', '...SSSSSS...', '....SSSS....'],
  ['............', '...HHHHHH...', '..HHHHHHHH..', '.HHHHHHSSH..', '.HHHSSSSSS..', '.HHSSSESSE..', '.HHSSSESSE..', '.HHSSSSSSS..', '.HHHSSSSS...', '.HHHHSSS....'],
  ['............', '...VVVVVV...', '..VVVVVVVV..', '.VVVVVVVVVV.', '.VVVSSSSSSV.', '.VVVSSESSEV.', '.VVVSSESSEV.', '.VVVSSSSSSV.', '.VVVVSSSSVV.', '..VVVVVVVV..'],
  ['...KKKKKK...', '...KKKKKK...', '..KKKKKKKK..', '..HHSSSSSH..', '..HSSSSSSS..', '..SSSSESSE..', '..SSSSESSE..', '..SSSSSSSS..', '...SSSSSS...', '....SSSS....'],
  ['...HHHHHH...', '.HHHHHHHHHH.', '.HHHHHHHHHH.', '.HHHHHHHSHH.', '.HHHSSSSSS..', '.HHSSSESSE..', '..HSSSESSE..', '..SSSSSSSS..', '...SSSSSS...', '....SSSS....'],
];
const BODY = ['...TTTTTT...', '..TTTTTTTT..', '..TtTTTTtT..', '..StTTTTtS..', '..StTTTTtS..', '...tTTTTt...', '...DDDDDD...'];
const LEGS = [['...DD..DD...', '...DD..DD...', '...BB..BB...'], ['..DDD..DDD..', '..DD....DD..', '.BB.....BB..'], ['....DDDD....', '....DDDD....', '....BBBB....']];
export function person(c, look, x, y, { frame = 0, flip = false, seat = false } = {}) { // x is the middle, y is the ground
  const [T, t] = shirts[look.shirt] ?? shirts[0], hair = look.hair ?? 0;
  const pal = { S: skins[look.skin] ?? skins[1], H: '#2a1d28', V: T, K: '#23233b', E: P.ink, T: hair === 2 ? P.white : T, t: hair === 2 ? P.greyL : t, D: '#3a3f66', B: '#23233b' };
  const rows = [...HEAD[hair], ...BODY, ...(seat ? [] : LEGS[frame])];
  if (hair === 2) { rows[10] = '..VVVVVVVV..'; }
  if (hair === 1) { rows[10] = '.HHTTTTTT...'; rows[11] = '.HTTTTTTTT..'; }
  grid(c, rows, pal, x - 6, y - 20, flip);
}
const CAT = [['O.O.......o..', 'OOO.......OO.', 'OEOo.......O.', 'OOOOOOOOOOOO.', '.wOoOOoOOoO..', '..OOOOOOOOO..', '..O.O...O.O..', '..w.w...w.w..'], ['O.O......o...', 'OOO......OO..', 'OEOo......O..', 'OOOOOOOOOOOO.', '.wOoOOoOOoO..', '..OOOOOOOOO..', '...OO...OO...', '...ww...ww...']];
export const cat = (c, x, y, frame = 0, flip = true) => grid(c, CAT[frame], { O: P.orange, o: '#b95a1c', E: P.ink, w: P.white }, x - 6, y - 8, flip);
export function sleepingCat(c, x, y) { grid(c, ['...OOOOO.O.O', '..OoOoOoOOOO', '.OOOOOOOOEOE', 'oOOOOOOOOOOO', '.ooooooww...'], { O: P.orange, o: '#b95a1c', E: P.ink, w: P.white }, x, y - 5); }

/* ---------- vehicles: x is the middle, y is the ground, facing right ---------- */
const wheel = (c, x, y, r) => { disc(c, x, y, r, P.ink); disc(c, x, y, Math.max(1, r - 2), P.greyL); };
const ring = (c, x, y, r) => { for (let a = 0; a < 40; a++) rect(c, x + Math.cos(a / 40 * 6.283) * r, y + Math.sin(a / 40 * 6.283) * r, 1, 1, P.ink); rect(c, x, y, 1, 1, P.greyD); };
const line = (c, x0, y0, x1, y1, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) rect(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 1, 1, col); };
export function vehicle(c, id, x, y, look) { // with `look`, somebody is driving
  x = Math.round(x);
  if (id === 'bicycle') {
    ring(c, x - 8, y - 5, 5); ring(c, x + 9, y - 5, 5);
    line(c, x - 8, y - 5, x - 3, y - 11, P.red); line(c, x - 3, y - 11, x + 6, y - 11, P.red); line(c, x - 3, y - 11, x + 1, y - 5, P.red); line(c, x + 1, y - 5, x + 6, y - 11, P.red); line(c, x - 8, y - 5, x + 1, y - 5, P.red); line(c, x + 9, y - 5, x + 6, y - 14, P.greyD);
    rect(c, x + 4, y - 15, 5, 1, P.ink); rect(c, x - 6, y - 13, 6, 2, P.ink);
    if (look) { person(c, look, x - 3, y - 7, { seat: true }); line(c, x - 2, y - 10, x + 2, y - 4, '#3a3f66'); }
  } else if (id === 'scooter') {
    wheel(c, x - 9, y - 4, 4); wheel(c, x + 10, y - 4, 4);
    rect(c, x - 13, y - 11, 14, 4, P.blue); rect(c, x - 13, y - 13, 13, 2, P.ink); rect(c, x - 2, y - 7, 9, 3, P.blueD); line(c, x + 9, y - 6, x + 6, y - 17, P.blue); line(c, x + 8, y - 6, x + 5, y - 16, P.blue); rect(c, x + 4, y - 18, 5, 1, P.ink); rect(c, x + 7, y - 15, 3, 3, P.glow); rect(c, x - 14, y - 10, 1, 2, P.red);
    if (look) { person(c, look, x - 4, y - 8, { seat: true }); rect(c, x - 9, y - 27, 9, 3, P.red); rect(c, x - 8, y - 29, 7, 2, P.red); line(c, x - 2, y - 11, x + 4, y - 5, '#3a3f66'); }
  } else {
    const S = { hatchback: { w: 40, col: P.leaf, d: P.greenD, top: 19 }, pickup: { w: 50, col: P.blue, d: P.blueD, top: 22 }, sports: { w: 46, col: P.yellow, d: P.yellowD, top: 15 } }[id], l = x - S.w / 2, top = y - S.top;
    const cab = { hatchback: [5, 25], pickup: [20, 20], sports: [12, 20] }[id], gh = { hatchback: 8, pickup: 9, sports: 6 }[id];
    rect(c, l + cab[0], top, cab[1], gh, S.col); rect(c, l + cab[0] + 2, top + 2, cab[1] - 3, gh - 2, P.glass);
    if (look) { c.save(); c.beginPath(); c.rect(l + cab[0] + 2, top + 2, cab[1] - 3, gh - 2); c.clip(); person(c, look, l + cab[0] + cab[1] * 0.62, top + (id === 'sports' ? 19 : 21), { seat: true }); c.restore(); }
    line(c, l + cab[0] + cab[1] - 1, top + 1, l + cab[0] + cab[1] + 4, top + gh, S.col); rect(c, l + cab[0] + Math.floor(cab[1] / 2) - 1, top, 2, gh, S.col);
    const by = top + gh; rect(c, l, by, S.w, y - 4 - by, S.col); rect(c, l, y - 6, S.w, 3, S.d);
    if (id === 'pickup') rect(c, l + 1, by, 18, 1, P.ink);
    if (id === 'sports') { rect(c, l - 1, by - 3, 8, 1, S.d); rect(c, l + 2, by - 2, 1, 2, S.d); rect(c, l + 6, by + 2, S.w - 14, 1, P.white); }
    rect(c, l + S.w - 2, by + 1, 2, 2, P.glow); rect(c, l, by + 1, 1, 2, P.red); rect(c, l + S.w / 2 - 3, by + 2, 3, 1, P.ink);
    wheel(c, l + 9, y - 4, 4); wheel(c, l + S.w - 9, y - 4, 4);
  }
}

/* ---------- things for the room: x is the left, y is the floor (or the middle of the wall) ---------- */
export const thingSize = { lamp: [10, 30], plant: [16, 26], fan: [14, 30], books: [24, 36], wau: [30, 24], coffee: [14, 16], sofa: [38, 18], desk: [40, 30], tv: [34, 26], cat: [14, 10], umbrella: [22, 20], trees: [34, 40], lights: [14, 40], mural: [30, 26] };
export const thing = {
  lamp(c, x, y) { rect(c, x + 2, y - 2, 6, 2, P.ink); rect(c, x + 4, y - 22, 2, 20, P.greyD); rect(c, x, y - 28, 10, 7, P.yellow); rect(c, x + 2, y - 30, 6, 2, P.yellow); rect(c, x, y - 21, 10, 1, P.glow); },
  plant(c, x, y) { rect(c, x + 4, y - 8, 8, 8, P.orange); rect(c, x + 3, y - 9, 10, 2, '#b95a1c'); for (const [a, b, r] of [[8, 18, 4], [3, 14, 3], [13, 14, 3], [5, 22, 3], [12, 22, 3]]) { disc(c, x + a, y - b, r, a % 2 ? P.green : P.leaf); rect(c, x + a - 1, y - b, 3, 1, P.greenD); } },
  fan(c, x, y, t = 0) { rect(c, x + 3, y - 2, 8, 2, P.greyD); rect(c, x + 6, y - 18, 2, 16, P.greyD); disc(c, x + 7, y - 23, 6, P.greyL); disc(c, x + 7, y - 23, 5, P.wall); const f = Math.floor(t * 12) % 2; for (const [a, b] of f ? [[0, -4], [0, 3], [-4, 0], [3, 0]] : [[-3, -3], [2, 2], [-3, 2], [2, -3]]) rect(c, x + 6 + a, y - 24 + b, 3, 3, P.sky); disc(c, x + 7, y - 23, 1, P.ink); },
  books(c, x, y) { rect(c, x, y - 36, 24, 36, P.woodD); for (let r = 0; r < 3; r++) { rect(c, x + 2, y - 34 + r * 12, 20, 10, '#4a2a1a'); let k = 3; for (let i = 0; k < 20; i++) { const w = 2 + (i * 7 + r) % 2, h = 6 + (i * 5 + r * 3) % 4; rect(c, x + k, y - 24 + r * 12 - h, w, h, [P.red, P.yellow, P.sky, P.leaf, P.pink, P.white][(i + r * 2) % 6]); k += w; } } },
  wau(c, x, y) { // wau bulan: a wide wing above a crescent moon
    for (let i = -15; i <= 15; i++) { const h = Math.round(6 * Math.sqrt(1 - (i / 15.5) ** 2)); rect(c, x + 15 + i, y - 10 - h, 1, h * 2 - 1, P.red); if (h > 3) rect(c, x + 15 + i, y - 8 - h, 1, h * 2 - 5, i % 4 ? P.yellow : P.green); }
    for (let i = -9; i <= 9; i++) { const h = Math.sqrt(1 - (i / 9.5) ** 2) * 10; rect(c, x + 15 + i, y + h * 0.35, 1, Math.max(2, Math.round(h * 0.6)), Math.abs(i) % 5 === 4 ? P.yellow : P.red); }
    rect(c, x + 14, y - 18, 2, 23, P.woodD); disc(c, x + 15, y - 11, 2, P.pink); rect(c, x + 5, y - 2, 2, 3, P.yellow); rect(c, x + 24, y - 2, 2, 3, P.yellow);
  },
  coffee(c, x, y) { rect(c, x, y - 15, 13, 15, P.greyD); rect(c, x + 1, y - 14, 11, 4, P.red); rect(c, x + 2, y - 9, 9, 7, P.ink); rect(c, x + 4, y - 5, 4, 3, P.white); rect(c, x + 10, y - 13, 1, 1, P.glow); },
  sofa(c, x, y) { rect(c, x, y - 18, 38, 10, P.woodL); for (let i = 1; i < 38; i += 3) rect(c, x + i, y - 17, 1, 8, P.wood); rect(c, x + 3, y - 12, 32, 6, P.green); rect(c, x + 18, y - 12, 1, 6, P.greenD); rect(c, x, y - 11, 4, 9, P.woodD); rect(c, x + 34, y - 11, 4, 9, P.woodD); rect(c, x + 2, y - 5, 34, 3, P.wood); rect(c, x + 2, y - 2, 2, 2, P.woodD); rect(c, x + 34, y - 2, 2, 2, P.woodD); rect(c, x + 6, y - 15, 7, 5, P.yellow); },
  desk(c, x, y) { rect(c, x, y - 14, 40, 3, P.woodL); rect(c, x + 2, y - 11, 3, 11, P.wood); rect(c, x + 35, y - 11, 3, 11, P.wood); for (const k of [4, 21]) { rect(c, x + k, y - 28, 15, 11, P.ink); rect(c, x + k + 1, y - 27, 13, 9, '#2d3a7a'); rect(c, x + k + 6, y - 17, 3, 3, P.greyD); for (let i = 0; i < 4; i++) rect(c, x + k + 2 + i % 2, y - 26 + i * 2, 4 + (i * 3 + k) % 6, 1, [P.leaf, P.yellow, P.pink, P.sky][i]); } },
  tv(c, x, y) { rect(c, x, y - 7, 34, 7, P.wood); rect(c, x + 15, y - 6, 1, 6, P.woodD); rect(c, x + 1, y - 26, 32, 18, P.ink); rect(c, x + 2, y - 25, 30, 16, P.green); rect(c, x + 16, y - 25, 1, 16, P.white); rect(c, x + 2, y - 17, 30, 1, P.white); rect(c, x + 8, y - 20, 2, 5, P.red); rect(c, x + 24, y - 16, 2, 5, P.yellow); rect(c, x + 18, y - 23, 1, 2, P.white); },
  cat: (c, x, y) => cat(c, x + 7, y),
  umbrella(c, x, y) { rect(c, x + 10, y - 17, 2, 16, P.woodD); rect(c, x + 7, y - 1, 5, 1, P.woodD); for (let i = 0; i < 8; i++) rect(c, x + 10 - i - 2, y - 20 + i, 5 + i * 2 - (i > 6 ? 0 : 0), 1, i % 7 === 6 ? P.redD : P.red); },
  trees: (c, x, y) => tree(c, x + 17, y, 0),
  lights: (c, x, y) => { lamp(c, x + 7, y); lantern(c, x + 1, y - 34); },
  mural(c, x, y) { mural(c, x, y - 26, 30, 26); },
};
export function lantern(c, x, y) { rect(c, x + 2, y - 2, 2, 2, P.ink); rect(c, x, y, 6, 6, P.red); rect(c, x + 2, y, 2, 6, P.yellow); rect(c, x + 2, y + 6, 2, 2, P.yellowD); }
export function lamp(c, x, y) { rect(c, x, y - 38, 2, 38, P.greyD); rect(c, x - 2, y - 2, 6, 2, P.ink); rect(c, x - 6, y - 38, 14, 2, P.greyD); }
export function mural(c, x, y, w, h) {
  rect(c, x, y, w, h, P.sky); disc(c, x + w * 0.75, y + h * 0.28, 4, P.yellow);
  for (let i = 0; i < w; i++) { const k = Math.round(h * 0.45 + Math.sin(i / 5) * 3); rect(c, x + i, y + h - k, 1, k, P.leaf); const q = Math.round(h * 0.22 + Math.sin(i / 3 + 2) * 2); rect(c, x + i, y + h - q, 1, q, P.green); }
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); thing.wau(c, x + w / 2 - 17, y + h * 0.48); c.restore();
}
export function tree(c, x, y, kind = 0) { // 0 flowering, 1 rain tree
  rect(c, x - 2, y - 20, 4, 20, P.woodD); rect(c, x - 7, y - 22, 6, 2, P.woodD); rect(c, x + 1, y - 19, 6, 2, P.woodD);
  const [a, b, d] = kind ? [P.leaf, P.green, P.greenD] : [P.pink, '#e2638f', '#b8436d'];
  for (const [i, j, r] of [[-9, 24, 7], [9, 23, 7], [0, 21, 8], [0, 31, 8]]) disc(c, x + i, y - j, r, d);
  for (const [i, j, r] of [[-9, 26, 6], [9, 25, 6], [0, 32, 8], [0, 25, 6]]) disc(c, x + i, y - j, r, b);
  for (const [i, j, r] of [[-10, 28, 3], [8, 28, 3], [-2, 35, 4]]) disc(c, x + i, y - j, r, a);
}
export function palm(c, x, y, h, col = P.greenD, leaf = P.green) {
  for (let i = 0; i < h; i++) rect(c, x + Math.sin(i / h * 1.5) * 5, y - i, 2, 1, i % 4 ? col : P.woodD);
  const tx = x + 5, ty = y - h;
  for (const [dx, dy] of [[-12, 5], [-10, -3], [12, 5], [10, -3], [-4, -7], [5, -7]]) for (let i = 0; i <= 8; i++) { const k = i / 8; rect(c, tx + dx * k, ty + dy * k - Math.sin(k * 3.14) * 4, 3, 2, leaf); }
  disc(c, tx, ty + 2, 2, '#b8651f');
}

/* ---------- food icons, 24 by 20 ---------- */
const plate = (c, col = P.white) => { rect(c, 2, 15, 20, 2, col); rect(c, 5, 17, 14, 1, P.greyL); };
export const food = {
  teh(c) { rect(c, 7, 4, 10, 14, P.glass); rect(c, 8, 7, 8, 10, '#d9833f'); rect(c, 8, 4, 8, 3, '#f7dcb8'); rect(c, 17, 7, 3, 1, P.glass); rect(c, 19, 8, 1, 5, P.glass); rect(c, 17, 13, 3, 1, P.glass); },
  roti(c) { plate(c); disc(c, 12, 11, 5, '#e9b25d'); rect(c, 4, 9, 16, 5, '#e9b25d'); for (const [x, y] of [[7, 10], [11, 8], [14, 11], [9, 12], [17, 10]]) rect(c, x, y, 2, 1, '#a9652a'); },
  nasi(c) { rect(c, 1, 14, 22, 3, P.green); rect(c, 3, 17, 18, 1, P.greenD); disc(c, 11, 10, 5, P.white); rect(c, 5, 11, 13, 3, P.white); disc(c, 18, 11, 2, P.white); rect(c, 18, 11, 1, 1, P.yellow); rect(c, 17, 11, 2, 1, P.yellow); rect(c, 4, 12, 4, 2, P.red); rect(c, 10, 6, 3, 2, P.red); rect(c, 14, 13, 2, 1, P.woodD); },
  cendol(c) { rect(c, 4, 9, 16, 7, P.glass); rect(c, 6, 16, 12, 2, P.glass); disc(c, 12, 7, 5, P.white); rect(c, 7, 7, 10, 4, P.white); rect(c, 9, 3, 6, 2, P.woodD); rect(c, 8, 10, 2, 4, P.leaf); rect(c, 12, 11, 2, 4, P.leaf); rect(c, 16, 10, 1, 4, P.leaf); },
  mee(c) { plate(c); for (let i = 0; i < 5; i++) rect(c, 5 + i % 2, 9 + i, 13 + i % 3, 1, i % 2 ? '#e09a1a' : '#b8651f'); rect(c, 7, 7, 9, 2, '#e09a1a'); rect(c, 9, 6, 3, 2, P.red); rect(c, 14, 8, 3, 1, P.leaf); rect(c, 6, 10, 2, 1, P.leaf); },
  satay(c) { plate(c); for (let i = 0; i < 3; i++) { rect(c, 2, 5 + i * 3, 20, 1, P.woodL); rect(c, 7, 4 + i * 3, 3, 2, '#9c4d1c'); rect(c, 11, 4 + i * 3, 3, 2, '#b8651f'); rect(c, 15, 4 + i * 3, 3, 2, '#9c4d1c'); } rect(c, 9, 13, 6, 2, '#d9833f'); },
  kandar(c) { plate(c); disc(c, 9, 11, 4, P.white); rect(c, 5, 12, 14, 2, '#c9702a'); disc(c, 15, 10, 3, '#8a4218'); rect(c, 14, 7, 2, 1, '#b8651f'); rect(c, 7, 8, 3, 2, P.yellow); rect(c, 4, 12, 3, 2, P.leaf); },
  durian(c) { disc(c, 12, 11, 7, '#8aa82f'); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; rect(c, 12 + Math.cos(a) * 8, 11 + Math.sin(a) * 8, 1, 1, '#5d7a1d'); } for (const [x, y] of [[8, 7], [15, 7], [6, 12], [17, 12], [9, 16], [14, 16]]) rect(c, x, y, 1, 1, '#5d7a1d'); rect(c, 9, 9, 7, 6, '#fff3c4'); disc(c, 12, 12, 2, P.yellow); rect(c, 11, 2, 2, 3, P.woodD); },
};
