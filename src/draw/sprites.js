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
// Shirt patterns: the colour at column i of row j
export const cloth = {
  stripes: (i, j, T) => j % 2 ? P.white : T, football: i => i % 4 < 2 ? P.yellow : P.ink, batik: (i, j) => (i * 3 + j * 5) % 7 < 2 ? P.yellow : (i + j) % 3 ? '#7a2a6a' : '#c0467e',
  hoodie: (i, j) => j === 3 && i > 3 && i < 8 ? P.leaf : j < 1 ? '#5a5f8c' : '#3a3f66', suit: (i, j) => i === 5 || i === 6 ? j && j < 4 ? P.red : P.white : '#23233b', gold: (i, j) => (i * 2 + j * 3) % 7 ? '#ffc531' : '#fff6cf',
};
export const hatArt = { // rows, then how far above the ground the first row is
  cap: [['...RRRRRR...', '..RRRRRRRR..', '..RRRRRRrrrr'], 21], glasses: [['.....RRRRRR.', '...RRRERRER.', '.....RERRER.', '.....RRRRRR.'], 16], party: [['.....YY.....', '.....RR.....', '....YYYY....', '....RRRR....', '...YYYYYY...', '...RRRRRR...'], 25],
  chef: [['..WWW.WWW...', '.WWWWWWWWWW.', '.WWWWWWWWWW.', '..WWWWWWWW..', '..WwWwWwWw..', '..WWWWWWWW..'], 25], pirate: [['....KKKK....', '...KKWWKK...', '..KKKWWKKK..', '.KKKWKKWKKK.', 'KKKKKKKKKKKK', '..YYYYYYYY..'], 25],
  space: [['...WWWWWWW..', '..WbbbbbbbW.', '.Wbb.....bW.', '.Wb.......W.', '.W........W.', '.W........W.', '.W........W.', '.W........W.', '.W........W.', '.WW......WW.', '..WWWWWWWW..'], 22], crown: [['..Y..YY..Y..', '..YY.YY.YY..', '..YYYYYYYY..', '..YRYYBYRY..'], 23],
  hardhat: [['....YYYY....', '...YYWWYY...', '..YYYWWYYY..', '..YYYYYYYY..', '.YYYYYYYYYYY'], 23], horns: [['.R........R.', '.RR......RR.', '..RR....RR..', '..RRRRRRRR..'], 23], star: [['.....YY.....', '.....YY.....', '..YYYYYYYY..', '...YYYYYY...', '...YY..YY...'], 27],
  detective: [['....dddd....', '...dOdOdd...', '..dOdOdOdd..', '..KKKKKKKK..', '.dddddddddd.'], 23],
  straw: [['....YYYY....', '...YYYYYY...', '...RRRRRR...', 'yYyYyYyYyYyY'], 23], headset: [['...KKKKKK...', '..K......K..', '..K.........', '.RR.........', '.RR.........', '.RR.........', '..K.........', '...KKKK.....'], 21], flower: [['..R.R.......', '.RRYRR......', '..RRR.......', '...L........'], 18],
};
const HATS = { d: P.woodD, O: P.wood, R: P.red, r: P.redD, Y: P.yellow, y: P.yellowD, W: P.white, w: P.greyL, K: P.ink, E: P.white, B: P.blue, b: P.glass, L: P.leaf };
export function person(c, look, x, y, { frame = 0, flip = false, seat = false, bare = false } = {}) { // x is the middle, y is the ground; `bare` leaves out the hands for an emote
  const [T, t] = shirts[look.shirt] ?? shirts[0], hair = look.hair ?? 0;
  const pal = { S: skins[look.skin] ?? skins[1], H: '#2a1d28', V: T, K: '#23233b', E: P.ink, T: hair === 2 ? P.white : T, t: hair === 2 ? P.greyL : t, D: '#3a3f66', B: '#23233b' };
  const rows = [...HEAD[hair], ...BODY, ...(seat ? [] : LEGS[frame])];
  if (hair === 2) { rows[10] = '..VVVVVVVV..'; }
  if (hair === 1) { rows[10] = '.HHTTTTTT...'; rows[11] = '.HTTTTTTTT..'; }
  if (bare) for (let j = 10; j < 17; j++) rows[j] = rows[j].replace(/S/g, '.');
  grid(c, rows, pal, x - 6, y - 20, flip);
  const pat = cloth[look.outfit]; if (pat) for (let j = 0; j < 6; j++) { const row = rows[10 + j]; for (let i = 0; i < 12; i++) if (row[i] === 'T' || row[i] === 't') rect(c, Math.round(x) - 6 + (flip ? 11 - i : i), Math.round(y) - 10 + j, 1, 1, pat(i, j, T)); }
  const hat = hatArt[look.hat]; if (hat) grid(c, hat[0], HATS, x - 6, y - hat[1], flip);
}
const CAT = [['O.O.......o..', 'OOO.......OO.', 'OEOo.......O.', 'OOOOOOOOOOOO.', '.wOoOOoOOoO..', '..OOOOOOOOO..', '..O.O...O.O..', '..w.w...w.w..'], ['O.O......o...', 'OOO......OO..', 'OEOo......O..', 'OOOOOOOOOOOO.', '.wOoOOoOOoO..', '..OOOOOOOOO..', '...OO...OO...', '...ww...ww...']];
export const cat = (c, x, y, frame = 0, flip = true) => grid(c, CAT[frame], { O: P.orange, o: '#b95a1c', E: P.ink, w: P.white }, x - 6, y - 8, flip);
export function sleepingCat(c, x, y) { grid(c, ['...OOOOO.O.O', '..OoOoOoOOOO', '.OOOOOOOOEOE', 'oOOOOOOOOOOO', '.ooooooww...'], { O: P.orange, o: '#b95a1c', E: P.ink, w: P.white }, x, y - 5); }

/* ---------- vehicles: x is the middle, y is the ground, facing right ---------- */
const wheel = (c, x, y, r) => { disc(c, x, y, r, P.ink); disc(c, x, y, Math.max(1, r - 2), P.greyL); };
const ring = (c, x, y, r) => { for (let a = 0; a < 40; a++) rect(c, x + Math.cos(a / 40 * 6.283) * r, y + Math.sin(a / 40 * 6.283) * r, 1, 1, P.ink); rect(c, x, y, 1, 1, P.greyD); };
export const line = (c, x0, y0, x1, y1, col, k = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) rect(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, k, col); };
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
  } else if (id === 'beca') {
    ring(c, x - 13, y - 5, 5); wheel(c, x + 12, y - 5, 5); line(c, x - 13, y - 5, x - 4, y - 8, P.blue); line(c, x - 4, y - 8, x + 1, y - 8, P.blue); line(c, x - 8, y - 14, x - 6, y - 7, P.blue); rect(c, x - 12, y - 15, 6, 2, P.ink);
    rect(c, x + 1, y - 14, 18, 8, P.red); rect(c, x + 3, y - 12, 14, 3, P.yellow); rect(c, x + 1, y - 27, 1, 14, P.woodD); rect(c, x + 17, y - 27, 1, 14, P.woodD); rect(c, x - 1, y - 29, 21, 3, P.green);
    for (let i = 0; i < 7; i++) disc(c, x + i * 3, y - 29 + i % 2, 1, [P.pink, P.yellow, P.white, P.red][i % 4]); for (let i = 0; i < 5; i++) disc(c, x + 2 + i * 4, y - 7, 1, [P.pink, P.yellow, P.white][i % 3]);
    if (look) { person(c, look, x - 9, y - 9, { seat: true }); line(c, x - 8, y - 11, x - 5, y - 6, '#3a3f66'); }
  } else if (id === 'skateboard') {
    rect(c, x - 12, y - 6, 24, 2, P.red); rect(c, x - 14, y - 7, 3, 2, P.red); rect(c, x + 11, y - 7, 3, 2, P.red); disc(c, x - 7, y - 2, 2, P.yellow); disc(c, x + 7, y - 2, 2, P.yellow); if (look) person(c, look, x, y - 7);
  } else if (id === 'kerbau') {
    const B = '#6a6272', D = '#4c4654'; for (const k of [-13, -8, 6, 11]) rect(c, x + k, y - 7, 4, 7, D); disc(c, x - 8, y - 14, 8, B); disc(c, x + 6, y - 14, 8, B); rect(c, x - 9, y - 22, 17, 16, B); disc(c, x + 17, y - 18, 5, B); rect(c, x + 19, y - 17, 6, 5, D); rect(c, x + 18, y - 20, 2, 2, P.white); rect(c, x + 19, y - 20, 1, 1, P.ink);
    line(c, x + 16, y - 23, x + 8, y - 28, P.greyL, 2); line(c, x + 8, y - 28, x + 10, y - 31, P.greyL, 2); line(c, x + 19, y - 23, x + 26, y - 27, P.greyL, 2); line(c, x - 16, y - 18, x - 19, y - 8, D); rect(c, x - 7, y - 23, 11, 3, P.red); rect(c, x - 7, y - 21, 11, 1, P.yellow); if (look) person(c, look, x - 2, y - 19, { seat: true });
  } else if (id === 'dragon') {
    y -= 3; for (let i = 0; i < 30; i++) disc(c, x - 26 + i * 1.4, y - 9 + Math.sin(i / 3.6) * 3, i < 6 ? 2 : 5, i % 4 ? P.leaf : P.green); for (let i = 0; i < 26; i += 4) rect(c, x - 20 + i * 1.4, y - 17 + Math.sin(i / 3.6) * 3, 3, 3, P.red); line(c, x + 14, y - 12, x + 20, y - 24, P.leaf, 6); disc(c, x + 23, y - 26, 5, P.leaf); rect(c, x + 24, y - 27, 9, 5, P.leaf); rect(c, x + 24, y - 23, 9, 1, P.green); rect(c, x + 22, y - 29, 3, 3, P.white); rect(c, x + 24, y - 28, 1, 2, P.ink); line(c, x + 20, y - 31, x + 16, y - 36, P.yellow, 2); line(c, x + 24, y - 32, x + 22, y - 37, P.yellow, 2); rect(c, x + 31, y - 26, 1, 1, P.ink); line(c, x + 31, y - 22, x + 36, y - 18, P.yellow);
    if (look) person(c, look, x - 2, y - 13, { seat: true }); for (let i = 0; i < 12; i++) rect(c, x - 10 - i, y - 16 - i, 8, 1, i % 3 ? P.yellow : P.yellowD);
  } else if (id === 'ufo') {
    y -= 6; c.globalAlpha = 0.3; for (let i = 0; i < 7; i++) rect(c, x - 7 - i, y - 1 + i, 14 + i * 2, 1, P.glow); c.globalAlpha = 1;
    if (look) person(c, look, x, y - 8, { seat: true }); c.globalAlpha = 0.4; disc(c, x, y - 15, 11, P.glass); c.globalAlpha = 1; rect(c, x - 6, y - 23, 3, 2, P.white);
    for (let i = 0; i < 8; i++) { const w = [30, 40, 46, 48, 44, 36, 26, 14][i]; rect(c, x - w / 2, y - 11 + i, w, 1, i < 3 ? P.greyL : i < 5 ? P.grey : P.greyD); } for (let i = 0; i < 6; i++) rect(c, x - 19 + i * 7, y - 8, 3, 2, [P.red, P.yellow, P.leaf][i % 3]);
  } else {
    const S = { van: { w: 52, col: P.white, d: P.orange, top: 26 }, hatchback: { w: 40, col: P.leaf, d: P.greenD, top: 19 }, pickup: { w: 50, col: P.blue, d: P.blueD, top: 22 }, sports: { w: 46, col: P.yellow, d: P.yellowD, top: 15 } }[id], l = x - S.w / 2, top = y - S.top;
    const cab = { hatchback: [5, 25], pickup: [20, 20], sports: [12, 20], van: [1, 47] }[id], gh = { van: 12, hatchback: 8, pickup: 9, sports: 6 }[id];
    rect(c, l + cab[0], top, cab[1], gh, S.col); rect(c, l + cab[0] + 2, top + 2, cab[1] - 3, gh - 2, P.glass);
    if (look) { c.save(); c.beginPath(); c.rect(l + cab[0] + 2, top + 2, cab[1] - 3, gh - 2); c.clip(); person(c, look, l + cab[0] + cab[1] * 0.62, top + (id === 'sports' ? 19 : id === 'van' ? 24 : 21), { seat: true }); c.restore(); }
    line(c, l + cab[0] + cab[1] - 1, top + 1, l + cab[0] + cab[1] + 4, top + gh, S.col); rect(c, l + cab[0] + Math.floor(cab[1] / 2) - 1, top, 2, gh, S.col);
    const by = top + gh; rect(c, l, by, S.w, y - 4 - by, S.col); rect(c, l, y - 6, S.w, 3, S.d);
    if (id === 'van') { rect(c, l + 14, top + 2, 12, gh - 2, S.col); rect(c, l + 15, top + 3, 10, 5, P.pink); rect(c, l + 4, top - 3, 26, 3, P.woodL); rect(c, l + 8, top - 6, 9, 3, P.blue); disc(c, l + 28, by + 3, 2, P.yellow); }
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

Object.assign(food, {
  kuih(c) { for (let i = 0; i < 6; i++) { rect(c, 5, 4 + i * 2, 14, 2, i % 2 ? P.white : i % 4 ? P.pink : P.leaf); } rect(c, 2, 16, 20, 2, P.green); },
  milo(c) { rect(c, 7, 6, 10, 12, P.glass); rect(c, 8, 9, 8, 8, '#8a5434'); rect(c, 8, 4, 8, 4, '#5e3420'); rect(c, 10, 2, 4, 2, '#5e3420'); rect(c, 9, 11, 1, 4, P.white); rect(c, 14, 0, 1, 6, P.red); },
  kacang(c) { rect(c, 4, 11, 16, 5, P.glass); rect(c, 8, 16, 8, 2, P.glass); for (let i = 0; i < 8; i++) rect(c, 12 - i, 3 + i, i * 2 + 1, 1, i < 3 ? P.red : i < 5 ? P.white : P.leaf); rect(c, 7, 10, 3, 2, P.redD); rect(c, 13, 9, 3, 2, P.yellow); },
  rojak(c) { plate(c); for (const [x, y, q] of [[5, 10, P.yellow], [9, 8, P.leaf], [13, 9, P.orange], [16, 11, P.yellow], [7, 12, P.red], [11, 12, P.white]]) rect(c, x, y, 4, 3, q); rect(c, 8, 7, 8, 1, '#4a2a1a'); rect(c, 6, 10, 9, 1, '#4a2a1a'); },
  laksa(c) { rect(c, 3, 9, 18, 5, P.white); rect(c, 5, 14, 14, 3, P.white); rect(c, 4, 8, 16, 2, '#d9562a'); rect(c, 7, 7, 8, 1, P.white); rect(c, 9, 6, 3, 2, P.leaf); rect(c, 14, 7, 3, 1, P.pink); rect(c, 3, 12, 18, 1, P.blue); rect(c, 17, 1, 1, 8, P.wood); rect(c, 19, 2, 1, 7, P.wood); },
  kuey(c) { plate(c); for (let i = 0; i < 5; i++) rect(c, 4 + i % 2, 9 + i, 15, 1, i % 2 ? '#c98f4a' : '#7a4322'); rect(c, 7, 7, 10, 2, '#c98f4a'); rect(c, 8, 6, 3, 2, P.orange); rect(c, 14, 7, 3, 2, P.orange); rect(c, 11, 8, 4, 1, P.leaf); },
  burger(c) { rect(c, 5, 4, 14, 4, '#e0a050'); rect(c, 6, 3, 12, 1, '#e0a050'); rect(c, 4, 8, 16, 2, P.leaf); rect(c, 5, 10, 14, 3, '#6b3a1f'); rect(c, 4, 12, 16, 1, P.yellow); rect(c, 5, 13, 14, 3, '#e0a050'); for (const x of [8, 12, 15]) rect(c, x, 4, 1, 1, P.white); },
  steamboat(c) { rect(c, 3, 8, 18, 7, P.greyL); rect(c, 1, 9, 22, 2, P.grey); rect(c, 5, 8, 14, 2, '#e8703a'); rect(c, 10, 3, 4, 6, P.grey); rect(c, 11, 1, 2, 2, P.white); rect(c, 6, 8, 3, 1, P.white); rect(c, 15, 8, 3, 1, P.leaf); rect(c, 7, 15, 10, 3, P.red); },
});
Object.assign(thingSize, { rod: [30, 32], plots: [34, 18], bag: [18, 18], rug: [40, 10], fairy: [40, 14], painting: [30, 22], clock: [14, 24], guitar: [12, 32], radio: [20, 14], beanbag: [22, 16], tank: [36, 28], cabinet: [28, 40], machine: [22, 40], telescope: [24, 32], flags: [40, 14], swing: [40, 34], fountain: [40, 30], balloon: [30, 42] });
Object.assign(thing, {
  rod(c, x, y) { line(c, x + 2, y, x + 26, y - 28, P.wood); line(c, x + 3, y, x + 27, y - 28, P.woodD); line(c, x + 27, y - 28, x + 27, y - 10, P.greyL); disc(c, x + 27, y - 8, 2, P.red); disc(c, x + 8, y - 6, 3, P.greyD); },
  plots(c, x, y) { for (const k of [0, 12, 24]) { rect(c, x + k, y - 5, 10, 5, P.woodD); rect(c, x + k + 4, y - 12, 1, 7, P.green); rect(c, x + k + 1, y - 13, 7, 3, P.leaf); } },
  bag(c, x, y) { disc(c, x + 9, y - 9, 8, P.yellowD); disc(c, x + 9, y - 9, 6, P.yellow); rect(c, x + 8, y - 13, 2, 8, P.yellowD); rect(c, x + 6, y - 12, 6, 1, P.yellowD); rect(c, x + 6, y - 6, 6, 1, P.yellowD); rect(c, x + 5, y - 13, 2, 2, P.white); },
  rug(c, x, y) { rect(c, x, y - 9, 40, 9, P.red); rect(c, x + 2, y - 8, 36, 7, P.yellow); rect(c, x + 4, y - 7, 32, 5, P.redD); for (let i = 7; i < 34; i += 6) rect(c, x + i, y - 6, 3, 3, P.white); for (let i = 0; i < 9; i += 2) { rect(c, x - 2, y - 9 + i, 2, 1, P.yellowD); rect(c, x + 40, y - 9 + i, 2, 1, P.yellowD); } },
  fairy(c, x, y, t = 0, w = 40) { for (let i = 0; i < w; i++) { const k = Math.round(Math.abs(Math.sin(i / 13)) * 5); rect(c, x + i, y - 12 + k, 1, 1, P.greenD); if (i % 6 === 3) rect(c, x + i - 1, y - 11 + k, 2, 3, Math.floor(t * 2 + i / 6) % 3 ? [P.yellow, P.pink, P.sky, P.leaf][i / 6 % 4 | 0] : P.white); } },
  painting(c, x, y) { rect(c, x, y - 22, 30, 22, P.yellowD); rect(c, x + 2, y - 20, 26, 18, '#ffb27a'); disc(c, x + 19, y - 13, 4, P.yellow); rect(c, x + 2, y - 11, 26, 9, P.blue); for (let i = 0; i < 6; i++) rect(c, x + 4 + i * 4, y - 9 + i % 3 * 2, 4, 1, P.glass); rect(c, x + 7, y - 13, 7, 2, P.woodD); rect(c, x + 10, y - 18, 1, 5, P.woodD); rect(c, x + 11, y - 17, 3, 3, P.white); },
  clock(c, x, y, t = 0) { rect(c, x + 1, y - 18, 12, 12, P.wood); for (let i = 0; i < 6; i++) rect(c, x + 6 - i, y - 24 + i, 2 + i * 2, 1, P.woodD); disc(c, x + 7, y - 12, 3, P.white); rect(c, x + 7, y - 14, 1, 3, P.ink); rect(c, x + 7, y - 12, 2, 1, P.ink); const k = Math.round(Math.sin(t * 3) * 2); rect(c, x + 6 + k, y - 6, 1, 4, P.yellowD); disc(c, x + 6 + k, y - 2, 1, P.yellow); },
  guitar(c, x, y) { disc(c, x + 6, y - 6, 5, P.woodL); disc(c, x + 6, y - 13, 4, P.woodL); disc(c, x + 6, y - 10, 2, P.woodD); rect(c, x + 5, y - 29, 2, 18, P.woodD); rect(c, x + 4, y - 32, 4, 4, P.wood); rect(c, x + 4, y - 4, 5, 1, P.woodD); },
  radio(c, x, y) { rect(c, x, y - 11, 20, 11, P.wood); rect(c, x + 1, y - 10, 18, 9, P.woodL); disc(c, x + 6, y - 5, 3, P.woodD); rect(c, x + 11, y - 9, 7, 3, P.glow); rect(c, x + 14, y - 9, 1, 3, P.red); disc(c, x + 13, y - 3, 1, P.ink); disc(c, x + 17, y - 3, 1, P.ink); line(c, x + 16, y - 11, x + 19, y - 16, P.grey); },
  beanbag(c, x, y) { disc(c, x + 11, y - 7, 7, '#8d55c7'); rect(c, x + 1, y - 7, 21, 7, '#8d55c7'); rect(c, x + 1, y - 2, 21, 2, '#61358f'); rect(c, x + 8, y - 12, 6, 3, '#a878dc'); },
  tank(c, x, y, t = 0, kinds = [P.orange, P.yellow]) { rect(c, x, y - 7, 36, 7, P.woodD); rect(c, x + 1, y - 27, 34, 20, P.ink); rect(c, x + 2, y - 26, 32, 18, '#3aa0cf'); rect(c, x + 2, y - 10, 32, 2, '#e9cf9a'); rect(c, x + 6, y - 18, 1, 8, P.leaf); rect(c, x + 8, y - 15, 1, 5, P.leaf); rect(c, x + 28, y - 19, 1, 9, P.green); kinds.forEach((q, i) => { const k = (t * (3 + i % 3) + i * 9) % 48, r = k > 24, a = x + 5 + (r ? 48 - k : k), b = y - 23 + i * 5 % 12; rect(c, a, b, 4, 2, q); rect(c, r ? a + 4 : a - 1, b - 1, 1, 4, q); }); },
  cabinet(c, x, y, _, cups = 1) { rect(c, x, y - 40, 28, 40, P.woodD); for (let r = 0; r < 3; r++) { rect(c, x + 2, y - 38 + r * 13, 24, 11, '#4a2a1a'); rect(c, x + 2, y - 27 + r * 13, 24, 1, P.woodL); } for (let i = 0; i < Math.min(9, cups); i++) { const a = x + 4 + i % 3 * 8, b = y - 28 + Math.floor(i / 3) * 13, q = i > 5 ? P.yellow : i > 2 ? P.greyL : P.orange; rect(c, a, b - 8, 5, 4, q); rect(c, a - 1, b - 7, 7, 1, q); rect(c, a + 2, b - 4, 1, 2, q); rect(c, a + 1, b - 2, 3, 2, q); } },
  machine(c, x, y, t = 0) { rect(c, x, y - 40, 22, 40, P.red); rect(c, x, y - 40, 22, 6, P.yellow); rect(c, x + 3, y - 38, 16, 2, P.redD); rect(c, x + 3, y - 32, 16, 13, P.ink); const k = Math.floor(t * 3) % 5; rect(c, x + 5 + k * 2, y - 28, 4, 1, P.leaf); rect(c, x + 14, y - 24, 1, 1, P.red); rect(c, x + 1, y - 17, 20, 4, P.greyD); rect(c, x + 5, y - 19, 1, 3, P.white); disc(c, x + 13, y - 16, 1, P.yellow); disc(c, x + 17, y - 16, 1, P.leaf); rect(c, x + 7, y - 10, 8, 6, P.redD); },
  telescope(c, x, y) { line(c, x + 11, y - 14, x + 4, y - 1, P.woodD); line(c, x + 11, y - 14, x + 18, y - 1, P.woodD); rect(c, x + 11, y - 14, 1, 13, P.wood); for (let i = 0; i < 20; i++) rect(c, x + 2 + i, y - 12 - i * 0.8, 1, 5, i > 15 ? P.yellowD : P.blueD); rect(c, x, y - 10, 2, 3, P.ink); },
  flags(c, x, y, _, w = 40) { for (let i = 0; i < w; i++) { const k = Math.round(Math.sin(i % 40 / 40 * 3.14) * 4); rect(c, x + i, y - 13 + k, 1, 1, P.ink); if (i % 8 < 5) rect(c, x + i, y - 12 + k, 1, 5 - Math.abs(i % 8 - 2) * 2, [P.red, P.yellow, P.leaf, P.blue, P.pink][Math.floor(i / 8) % 5]); } },
  swing(c, x, y, t = 0) { line(c, x + 4, y - 34, x, y, P.red); line(c, x + 4, y - 34, x + 8, y, P.red); line(c, x + 36, y - 34, x + 32, y, P.red); line(c, x + 36, y - 34, x + 40, y, P.red); rect(c, x + 3, y - 34, 34, 2, P.yellow); for (const [k, m] of [[13, 1], [27, -1]]) { const d = Math.round(Math.sin(t * 1.6) * 4 * m); line(c, x + k - 3, y - 32, x + k - 3 + d, y - 9, P.greyD); line(c, x + k + 3, y - 32, x + k + 3 + d, y - 9, P.greyD); rect(c, x + k - 4 + d, y - 9, 9, 2, P.blue); } },
  fountain(c, x, y, t = 0) { rect(c, x, y - 7, 40, 7, P.greyL); rect(c, x, y - 7, 40, 2, P.white); rect(c, x + 3, y - 6, 34, 2, P.sky); rect(c, x + 18, y - 20, 4, 14, P.greyL); rect(c, x + 11, y - 16, 18, 3, P.greyL); for (let i = 0; i < 14; i++) { const k = (t * 0.9 + i / 14) % 1, a = i % 2 ? 1 : -1; rect(c, x + 20 + a * k * 14, y - 20 - Math.sin(k * 3.14) * 8 + k * 14, 1, 2, i % 3 ? P.glass : P.white); } },
  balloon(c, x, y) { for (let j = -13; j <= 15; j++) { const w = j < 4 ? Math.sqrt(182 - j * j) : 13 - (j - 4) * 0.9; for (let i = -Math.floor(w); i <= w; i++) rect(c, x + 15 + i, y - 28 + j, 1, 1, [P.red, P.yellow, P.red, P.white][Math.floor((i / Math.max(1, w) + 1) * 3.99) % 4]); } rect(c, x + 12, y - 13, 1, 7, P.woodD); rect(c, x + 18, y - 13, 1, 7, P.woodD); rect(c, x + 11, y - 6, 9, 6, P.wood); rect(c, x + 11, y - 6, 9, 1, P.woodL); },
});

/* ---------- more food and things ---------- */
Object.assign(food, {
  karipap(c) { plate(c); for (let i = 0; i < 9; i++) rect(c, 4 + i * 0.4, 14 - i, 16 - i * 0.9, 1, i % 2 ? '#e0a050' : '#c98f4a'); for (let i = 0; i < 8; i++) rect(c, 4 + i * 2, 14, 1, 1, '#a9652a'); },
  kopi(c) { rect(c, 7, 4, 10, 14, P.glass); rect(c, 8, 6, 8, 11, '#4a2a1a'); rect(c, 9, 7, 3, 3, '#a9d8e4'); rect(c, 13, 9, 3, 3, '#a9d8e4'); rect(c, 14, 0, 1, 8, P.leaf); rect(c, 8, 15, 8, 2, '#c98f4a'); },
  apam(c) { plate(c); for (let i = 0; i < 8; i++) { const w = Math.round(Math.sqrt(64 - (7 - i) ** 2) * 1.1); rect(c, 12 - w, 7 + i, w * 2, 1, i > 5 ? '#ffd87a' : '#e09a1a'); } for (let i = 0; i < 6; i++) rect(c, 6 + i * 2, 13 + i % 2, 1, 1, P.woodD); },
  ayam(c) { plate(c); disc(c, 8, 10, 4, P.white); rect(c, 4, 11, 9, 4, P.white); for (let i = 0; i < 4; i++) { rect(c, 12 + i * 2, 8 + i % 2, 2, 6, '#f2c98a'); rect(c, 12 + i * 2, 7 + i % 2, 2, 1, '#c9702a'); } rect(c, 5, 6, 5, 1, P.leaf); rect(c, 18, 13, 3, 2, P.red); },
  lemang(c) { plate(c); rect(c, 3, 5, 14, 5, P.leaf); rect(c, 3, 5, 14, 1, P.green); rect(c, 15, 5, 4, 5, P.white); rect(c, 7, 5, 1, 5, P.green); rect(c, 11, 5, 1, 5, P.green); for (const [x, y] of [[5, 11], [10, 12], [15, 11]]) rect(c, x, y, 5, 3, '#6b3a1f'); rect(c, 8, 12, 2, 1, '#c9702a'); },
  cake(c) { rect(c, 4, 10, 16, 7, P.pink); rect(c, 4, 13, 16, 1, P.white); rect(c, 4, 9, 16, 2, P.white); for (let i = 0; i < 4; i++) rect(c, 5 + i * 4, 11, 2, 1 + i % 2, P.white); for (let i = 0; i < 3; i++) { rect(c, 7 + i * 4, 5, 1, 4, [P.sky, P.yellow, P.leaf][i]); rect(c, 7 + i * 4, 3, 1, 2, P.orange); } rect(c, 2, 17, 20, 1, P.greyL); },
});
Object.assign(thingSize, { poster: [18, 24], keyboard: [26, 10], robot: [20, 9], aircon: [34, 14], duck: [16, 14], wok: [28, 16], compass: [18, 20], shield: [18, 22], kompang: [18, 20], lava: [10, 24], bonsai: [24, 22], piano: [38, 30], statue: [16, 40], ferris: [44, 48], cup: [20, 28] });
Object.assign(thing, {
  poster(c, x, y) { rect(c, x, y - 24, 18, 24, P.ink); rect(c, x + 1, y - 23, 16, 16, '#8d55c7'); person(c, { skin: 1, hair: 4, shirt: 1 }, x + 9, y - 3, { seat: true }); rect(c, x + 1, y - 7, 16, 6, P.yellow); rect(c, x + 3, y - 5, 12, 1, P.ink); rect(c, x + 5, y - 3, 8, 1, P.ink); },
  keyboard(c, x, y) { rect(c, x, y - 9, 26, 9, P.ink); for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) rect(c, x + 1 + i * 3, y - 8 + j * 3, 2, 2, (i + j) % 7 === 3 ? P.yellow : j === 2 && i > 1 && i < 6 ? P.white : P.greyL); },
  robot(c, x, y, t = 0) { rect(c, x, y - 6, 20, 4, P.greyL); rect(c, x + 2, y - 8, 16, 2, P.white); rect(c, x + 1, y - 2, 18, 2, P.greyD); rect(c, x + 9, y - 9, 3, 1, Math.floor(t * 2) % 2 ? P.leaf : P.green); rect(c, x + 14, y - 5, 3, 1, P.sky); },
  aircon(c, x, y, t = 0) { rect(c, x, y - 14, 34, 9, P.white); rect(c, x, y - 7, 34, 2, P.greyL); rect(c, x + 27, y - 12, 4, 2, P.leaf); for (let i = 0; i < 4; i++) rect(c, x + 5 + i * 8 + Math.sin(t * 3 + i) * 1.5, y - 4 + i % 2, 2, 3, P.glass); },
  duck(c, x, y) { disc(c, x + 7, y - 5, 5, P.yellow); rect(c, x + 2, y - 5, 13, 5, P.yellow); disc(c, x + 11, y - 10, 4, P.yellow); rect(c, x + 14, y - 10, 3, 2, P.orange); rect(c, x + 12, y - 12, 1, 2, P.ink); rect(c, x + 4, y - 5, 5, 2, P.yellowD); },
  wok(c, x, y) { for (let i = 0; i < 9; i++) rect(c, x + i, y - 9 + i, 22 - i * 2, 1, i < 2 ? P.greyD : P.ink); rect(c, x + 21, y - 10, 7, 2, P.woodD); for (let i = 0; i < 4; i++) rect(c, x + 4 + i * 4, y - 12 - i % 2, 3, 3, [P.leaf, P.red, P.orange, P.yellow][i]); },
  compass(c, x, y) { disc(c, x + 9, y - 9, 9, P.yellowD); disc(c, x + 9, y - 9, 7, P.wall); line(c, x + 9, y - 9, x + 13, y - 14, P.red); line(c, x + 10, y - 9, x + 14, y - 14, P.red); line(c, x + 9, y - 9, x + 5, y - 4, P.ink); rect(c, x + 8, y - 20, 3, 3, P.yellowD); },
  shield(c, x, y) { for (let i = 0; i < 22; i++) { const w = i < 11 ? 18 : 18 - (i - 11) * 1.6; rect(c, x + 9 - w / 2, y - 22 + i, w, 1, P.blueD); if (i > 1 && i < 19) rect(c, x + 9 - w / 2 + 2, y - 22 + i, Math.max(1, w - 4), 1, P.blue); } for (const [a, b, h, q] of [[7, 5, 9, P.red], [8, 7, 7, P.orange], [9, 9, 4, P.yellow]]) disc(c, x + 9, y - 10 + (a - 7), Math.round(h / 2), q); },
  kompang(c, x, y) { disc(c, x + 9, y - 10, 9, P.woodD); disc(c, x + 9, y - 10, 7, '#f4ead8'); for (let i = 0; i < 8; i++) rect(c, x + 9 + Math.cos(i * 0.785) * 8, y - 10 + Math.sin(i * 0.785) * 8, 2, 2, P.yellow); disc(c, x + 9, y - 10, 2, '#e0d3b5'); },
  lava(c, x, y, t = 0) { rect(c, x + 1, y - 5, 8, 5, P.greyD); rect(c, x + 2, y - 20, 6, 15, '#5b2a8c'); rect(c, x + 3, y - 23, 4, 3, P.greyD); for (let i = 0; i < 3; i++) { const k = 0.5 + 0.5 * Math.sin(t * 0.8 + i * 2.1); disc(c, x + 4 + i % 2, y - 7 - k * 10, i ? 1 : 2, i % 2 ? P.pink : P.orange); } },
  bonsai(c, x, y) { rect(c, x + 5, y - 5, 14, 5, P.blueD); rect(c, x + 4, y - 6, 16, 2, P.blue); line(c, x + 12, y - 6, x + 9, y - 12, P.woodD); line(c, x + 9, y - 12, x + 15, y - 17, P.woodD); line(c, x + 13, y - 6, x + 10, y - 12, P.woodD); for (const [a, b, r] of [[6, 13, 4], [16, 18, 5], [18, 12, 3]]) { disc(c, x + a, y - b, r, P.greenD); disc(c, x + a, y - b - 1, r - 1, P.leaf); } },
  piano(c, x, y) { rect(c, x, y - 30, 38, 30, '#3a2030'); rect(c, x + 2, y - 28, 34, 10, '#52303f'); rect(c, x - 1, y - 16, 40, 5, '#2a1622'); rect(c, x + 1, y - 16, 36, 3, P.white); for (let i = 0; i < 12; i++) if (i % 7 !== 2 && i % 7 !== 6) rect(c, x + 3 + i * 3, y - 16, 1, 2, P.ink); rect(c, x + 12, y - 26, 13, 7, P.white); for (let i = 0; i < 3; i++) rect(c, x + 14, y - 25 + i * 2, 9, 1, P.grey); rect(c, x + 2, y - 11, 3, 11, '#2a1622'); rect(c, x + 33, y - 11, 3, 11, '#2a1622'); },
  cup(c, x, y) { rect(c, x + 3, y - 6, 14, 6, P.woodD); rect(c, x + 5, y - 4, 10, 2, P.yellow); rect(c, x + 8, y - 11, 4, 5, P.yellowD); rect(c, x + 4, y - 26, 12, 9, P.yellow); rect(c, x + 6, y - 17, 8, 4, P.yellow); rect(c, x + 8, y - 13, 4, 2, P.yellow); rect(c, x + 5, y - 25, 2, 7, P.glow); rect(c, x + 13, y - 26, 3, 9, P.yellowD); for (const q of [0, 17]) { rect(c, x + q, y - 25, 3, 2, P.yellowD); rect(c, x + (q ? 18 : 0), y - 25, 2, 6, P.yellowD); rect(c, x + q, y - 20, 3, 2, P.yellowD); } },
  statue(c, x, y) { rect(c, x, y - 12, 16, 12, P.grey); rect(c, x - 1, y - 14, 18, 2, P.greyL); rect(c, x + 4, y - 9, 8, 4, P.yellow); disc(c, x + 8, y - 31, 4, P.yellowD); rect(c, x + 4, y - 27, 8, 8, P.yellowD); rect(c, x + 5, y - 19, 2, 5, P.yellowD); rect(c, x + 9, y - 19, 2, 5, P.yellowD); line(c, x + 11, y - 26, x + 15, y - 34, P.yellowD, 2); rect(c, x + 12, y - 38, 6, 4, P.yellow); rect(c, x + 5, y - 33, 3, 2, P.glow); rect(c, x + 5, y - 26, 2, 5, P.yellow); },
  ferris(c, x, y, t = 0) { const mx = x + 22, my = y - 26; line(c, mx, my, x + 8, y, P.greyD); line(c, mx, my, x + 36, y, P.greyD); line(c, mx + 1, my, x + 37, y, P.greyD); for (let i = 0; i < 60; i++) rect(c, mx + Math.cos(i / 60 * 6.283) * 19, my + Math.sin(i / 60 * 6.283) * 19, 1, 1, P.white); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + t * 0.25, u = mx + Math.cos(a) * 19, v = my + Math.sin(a) * 19; line(c, mx, my, u, v, P.greyL); rect(c, u - 3, v, 7, 5, [P.red, P.yellow, P.leaf, P.blue][i % 4]); rect(c, u - 2, v + 1, 5, 2, P.glass); } disc(c, mx, my, 2, P.yellow); },
});
Object.assign(cloth, {
  baju: (i, j) => j < 1 ? '#0d8a7a' : (i === 5 || i === 6) && j < 4 ? P.yellow : j === 5 ? '#c0467e' : '#17a894', raincoat: (i, j) => i === 5 && j % 2 ? P.ink : j === 5 ? P.yellowD : P.yellow,
  robot: (i, j) => j === 2 && i > 3 && i < 8 ? [P.red, P.leaf, P.sky, P.yellow][i - 4] : j % 5 === 4 ? P.greyD : P.greyL, champion: (i, j, T) => j === 3 || j === 4 ? i === 5 || i === 6 ? P.white : i > 3 && i < 8 ? P.yellow : P.yellowD : T, knight: (i, j) => (i + j) % 4 === 0 ? P.white : i === 5 || i === 6 ? P.red : P.grey,
});
Object.assign(hatArt, {
  ears: [['..K.....K...', '..KK...KK...', '..KRK.KRK...', '..KKKKKKK...'], 23], cowboy: [['....yyyy....', '...yyyyyy...', '...yyyyyy...', '...RRRRRR...', 'yyyyyyyyyyyy', '.yyyyyyyyyy.'], 24], wizard: [['.......B....', '......BB....', '.....BBB....', '.....BYB....', '....BBBBB...', '...BBBBYB...', '...BYBBBB...', '.BBBBBBBBBB.'], 27],
  gladiator: [['....RRRRRR..', '...RRRRRRRR.', '...yYYYYYy..', '..yYYYYYYYy.', '..YYYYYYYY..', '..YYYYKKKK..', '..YYYYYKYK..', '..YYYYKKKK..', '...YYYY.....'], 23], laurel: [['..L......L..', '.LLL....LLL.', '..LLLYYLLL..'], 20],
  halo: [['...YYYYYY...', '..Y......Y..', '...YYYYYY...'], 25], helm: [['.....RR.....', '....RRRR....', '...wwwwww...', '..wwwwwwww..', '..wWwwwwww..', '..wwwwwwww..', '..wwKKKKKK..', '..wwwwwwww..', '..wwKwKwKw..', '...wwwwww...'], 23],
});
