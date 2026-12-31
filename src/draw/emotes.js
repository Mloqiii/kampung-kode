// What your character can do in town. Everything is drawn from the time since it began, facing right; the caller may flip it.
import { disc, grid, P, person, rect, shirts, sign, signWidth, skins, line, cloth } from './sprites.js';

const { sin, cos, abs, floor, min, max } = Math, PANTS = '#3a3f66', PARTY = [P.red, P.yellow, P.leaf, P.sky, P.pink, P.white];
const KITE = ['Y..RR..Y', 'YRRRRRRY', '.YRYYRY.', '...YY...', 'R..YY..R', 'YRRRRRRY', '..YRRY..'];
const DUCK = ['..YYY...', '..YKYOO.', 'Y.YYY...', 'YYYYYY..', 'YYyyYY..', '.YYYYY..', '..O.O...'];
const fall = (k, n, draw) => { for (let i = 0; i < n; i++) { const p = (k.t * 0.55 + i * 0.37) % 1; draw((i * 11) % 38 - 19 + sin(k.t * 3 + i) * 2, -40 + p * 40, i); } };
const heart = (k, x, y) => { k.px(x, y, 2, 2, P.red); k.px(x + 3, y, 2, 2, P.red); k.px(x, y + 1, 5, 2, P.red); k.px(x + 1, y + 3, 3, 1, P.red); k.px(x + 2, y + 4, 1, 1, P.red); };
const mark = (k, x, y) => { k.px(x - 1, y - 1, 4, 9, P.white); k.px(x, y, 2, 4, P.red); k.px(x, y + 5, 2, 2, P.red); };

const all = {
  wave(k) { k.body(); k.arm(-1, -6, -5); k.arm(1, 7 + sin(k.t * 10) * 2.5, -17); },
  silat(k) {
    const p = floor(k.t * 2) % 4; k.body({ dy: p === 2 ? 0 : 1, frame: p === 2 ? 2 : 1 });
    if (p === 0) { k.arm(-1, -8, -13); k.arm(1, 9, -9); } if (p === 1) { k.arm(-1, 5, -8); k.arm(1, 6, -17); }
    if (p === 2) { k.line(2, -4, 11, -10, PANTS, 2); k.px(11, -12, 2, 4, P.ink); k.arm(-1, -9, -12); k.arm(1, 5, -12); } if (p === 3) { k.arm(-1, -7, -7); k.arm(1, 12, -9); for (const i of [0, 1, 2]) k.px(15 + i, -11 + i * 2, 2, 1, P.white); }
  },
  wau(k) { const up = min(1, k.t / 0.8), x = 6 + 5 * up + sin(k.t * 2) * 3, y = -14 - 18 * up + cos(k.t * 2.6) * 2; k.line(6, -13, x + 4, y + 3, P.white); k.body(); k.arm(-1, -6, -5); k.arm(1, 6, -14 + sin(k.t * 5)); k.grid(KITE, x, y); },
  tehtarik(k) { const p = (sin(k.t * 3) + 1) / 2, top = -11 - 11 * p; k.body(); k.arm(-1, 5, -6); k.arm(1, 7, top + 2); k.px(9, top + 2, 2, -top - 8, '#b8692e'); for (const [y, h] of [[top - 2, 5], [-8, 6]]) { k.px(6, y, 7, h, P.greyD); k.px(7, y, 5, h - 1, P.white); } k.px(7, -9, 6, 2, '#e8b77c'); },
  joget(k) { const b = sin(k.t * 7), side = floor(k.t / 0.9) % 2; k.body({ dx: b * 3, dy: -abs(b), frame: floor(k.t * 4) % 2 ? 1 : 0, flip: !!side }); k.arm(-1, -8, b > 0 ? -16 : -8); k.arm(1, 7, b > 0 ? -8 : -16); for (const i of [0, 1]) { const p = (k.t * 0.6 + i / 2) % 1, x = i ? 13 : -16; k.px(x, -14 - p * 18, 2, 2, P.ink); k.px(x + 2, -19 - p * 18, 1, 6, P.ink); k.px(x + 2, -19 - p * 18, 3, 1, P.ink); } },
  typing(k) { k.body(); k.px(4, -7, 9, 2, P.greyL); k.line(12, -8, 15, -14, P.greyD, 2); k.line(12, -9, 14, -13, P.sky); const f = floor(k.t * 14) % 2; k.arm(-1, 5, f ? -9 : -8); k.arm(1, 8, f ? -8 : -10); for (let i = 0; i < 5; i++) { const p = (k.t * 1.1 + i / 5) % 1; k.px(9 + i * 2 % 7, -16 - p * 16, 2 + i % 3, 1, PARTY[i]); } },
  bug(k) { const x = -22 + (k.t % 4) * 13, near = max(0, 1 - abs(x) / 13); k.body({ dy: -9 * near, flip: x < 0 }); if (near) { k.arm(-1, -8, -17); k.arm(1, 7, -17); mark(k, -1, -36); } else { k.arm(-1, -5, -6); k.arm(1, 4, -6); } const f = floor(k.t * 12) % 2; k.px(x - 3, -4, 7, 3, P.red); k.px(x - 2, -5, 5, 1, P.red); k.px(x + 3, -4, 2, 2, P.ink); k.px(x - 1, -4, 1, 1, P.ink); k.px(x + 1, -3, 1, 1, P.ink); for (const i of [-3, 0, 3]) k.px(x + i + f, -1, 1, 1, P.ink); },
  works(k) { fall(k, 16, (x, y, i) => k.px(x, y, 2, i % 2 ? 2 : 1, PARTY[i % 6])); k.body({ dy: -abs(sin(k.t * 6)) * 7 }); k.arm(-1, -8, -18); k.arm(1, 7, -18); },
  loading(k) { k.body(); k.arm(-1, -5, -6); k.arm(1, 5, -17 + floor(k.t * 8) % 2 * 2); k.px(-15, -39, 31, 13, P.ink); k.text('LOADING', -13, -37, P.white); k.px(-13, -30, 27, 2, P.greyD); k.px(-13, -30, 27 * min(0.92, k.t / 3), 2, P.leaf); },
  sleep(k) { k.body({ dy: 3, seat: true }); k.arm(-1, -4, -5); k.arm(1, 4, -5); k.px(-3, -3, 9, 3, PANTS); k.px(6, -4, 3, 4, '#23233b'); k.px(0, -15, 1, 1, k.skin); k.px(3, -15, 1, 1, k.skin); for (let i = 0; i < 3; i++) { const p = (k.t * 0.4 + i / 3) % 1; k.text('Z', 6 + p * 9, -20 - p * 17, P.white, P.ink); } },
  clap(k) { const g = abs(sin(k.t * 9)) * 5; k.body(); k.arm(-1, 2 - g, -12); k.arm(1, 3 + g, -12); if (g < 2) for (const [x, y] of [[-3, -17], [3, -19], [9, -17]]) k.px(x, y, 1, 2, P.yellow); },
  love(k) { k.body(); k.arm(-1, -3, -22); k.arm(1, 2, -22); for (let i = 0; i < 4; i++) { const p = (k.t * 0.5 + i / 4) % 1; heart(k, [-12, 8, -5, 3][i] + sin(p * 6 + i) * 2, -20 - p * 20); } },
  duck(k) { const yes = k.t % 4 > 2.2; k.body(); k.arm(-1, yes ? -8 : -5, yes ? -17 : -6); k.arm(1, yes ? 7 : 4, yes ? -17 : -15); k.grid(DUCK, 12, -7 - (yes ? abs(sin(k.t * 9)) * 4 : 0)); if (yes) mark(k, -1, -36); else for (let i = 0; i < 3; i++) if (k.t % 1.1 > i * 0.3) k.px(-5 + i * 4, -31, 2, 2, P.ink); },
  sepak(k) { const p = (k.t * 1.3) % 1, kick = p < 0.16 || p > 0.86; k.body({ frame: kick ? 2 : 0 }); k.arm(-1, -8, -10); k.arm(1, 7, -12); if (kick) { k.line(1, -4, 7, -6, PANTS, 2); k.px(7, -7, 4, 2, P.ink); } const y = -10 - 100 * p * (1 - p); k.disc(9, y, 3, P.wood); k.px(7, y - 1, 5, 1, P.yellow); k.px(9, y - 3, 1, 6, P.woodD); },
  kompang(k) { const hit = floor(k.t * 5) % 2; k.body({ dy: hit }); k.disc(7, -11, 6, P.wood); k.disc(7, -11, 5, '#f3e6c8'); k.arm(-1, 3, -6); k.arm(1, hit ? 7 : 11, hit ? -11 : -16); if (hit) for (const [x, y] of [[15, -16], [17, -11], [15, -6]]) k.px(x, y, 3, 1, P.yellow); },
  bungaapi(k) { k.body(); k.arm(-1, -6, -6); const x = 9 + sin(k.t * 4) * 3, y = -19 + cos(k.t * 4) * 2; k.arm(1, 7, -13); k.line(8, -13, x, y, P.greyD); for (let i = 0; i < 14; i++) { const a = i * 2.4 + floor(k.t * 6), r = 3 + (i * 5 + floor(k.t * 9)) % 8; k.px(x + cos(a) * r, y + sin(a) * r, i % 2 + 1, i % 2 + 1, [P.yellow, P.white, P.orange][i % 3]); } k.disc(x, y, 2, P.white); },
  duit(k) { k.body({ dy: -abs(sin(k.t * 4)) * 2 }); k.arm(-1, -8, -16); k.arm(1, 7, -16); fall(k, 13, (x, y, i) => { k.px(x, y, 6, 3, i % 3 ? P.leaf : P.sky); k.px(x + 2, y + 1, 2, 1, P.white); }); },
  harimau(k) {
    const up = min(1, k.t / 0.7), y = -16 - 10 * up, roar = abs(sin(k.t * 2)) * 4; k.c.globalAlpha = 0.85 * up; k.disc(-9, y - 10, 4, P.orange); k.disc(9, y - 10, 4, P.orange); k.disc(-9, y - 10, 2, P.ink); k.disc(9, y - 10, 2, P.ink); k.disc(0, y, 14, P.orange); k.disc(0, y + 6, 7, P.white);
    for (const s of [-1, 1]) { k.px(s * 5 - 2, y - 5, 4, 3, P.yellow); k.px(s * 5, y - 5, 1, 3, P.ink); for (const j of [-3, 1, 5]) k.px(s > 0 ? 10 : -13, y + j, 4, 1, P.ink); } k.px(-1, y - 13, 2, 5, P.ink); k.px(-5, y - 12, 1, 3, P.ink); k.px(4, y - 12, 1, 3, P.ink); k.c.globalAlpha = 1;
    k.body({ dy: 1, frame: 1 }); k.arm(-1, -10, -12 - roar / 2); k.arm(1, 9, -12 - roar / 2); for (const s of [-10, 9]) for (let i = 0; i < 3; i++) k.px(s + i * 1.5 - 1, -15 - roar / 2, 1, 2, P.white);
  },
  keris(k) { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + k.t * 0.6; k.line(8 + cos(a) * 6, -29 + sin(a) * 6, 8 + cos(a) * 10, -29 + sin(a) * 10, P.yellow); } k.body({ frame: 1 }); k.arm(-1, -6, -8); k.arm(1, 7, -18); k.px(5, -21, 6, 2, P.woodD); for (let i = 0; i < 15; i++) { const w = i > 12 ? 1 : 2, s = round1(sin(i * 0.9)); k.px(7 + s, -22 - i, w + 1, 1, P.yellowD); k.px(7 + s, -22 - i, w, 1, '#fff6cf'); } },
  petir(k) { // one strike in 1.3 seconds, because fast flashes can hurt people
    const p = k.t % 1.3, n = floor(k.t / 1.3), side = n % 2 ? 1 : -1; if (p < 0.55) { let x = side * 14; for (let i = 0; i < 5; i++) { const to = side * (14 + (i % 2 ? 4 : -4)); k.line(x, -44 + i * 9, to, -35 + i * 9, P.yellow, 2); x = to; } for (const i of [-5, 0, 5]) k.px(side * 14 + i, -2 - abs(i) / 2, 2, 2, P.white); }
    const dy = -4 - sin(k.t * 3) * 2; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + k.t * 2; k.px(cos(a) * 11, dy - 10 + sin(a) * 12, 2, 2, i % 2 ? P.sky : P.white); } k.body({ dy }); k.arm(-1, -9, -13); k.arm(1, 8, -13); k.px(0, -15, 1, 2, P.sky); k.px(3, -15, 1, 2, P.sky); k.px(-4, 1 - dy, 8, 1, 'rgba(32,32,74,.35)');
  },
};
const round1 = v => v > 0.3 ? 1 : v < -0.3 ? -1 : 0;
export const emoteIds = Object.keys(all);

export function emote(c, id, look, x, y, t, flip = false) { // x is the middle, y is the ground, t is seconds
  x = Math.round(x); y = Math.round(y); let at = [0, 0]; const [T, dark] = shirts[look.shirt] ?? shirts[0], skin = skins[look.skin] ?? skins[1], sleeve = cloth[look.outfit]?.(4, 3, T) ?? (look.hair === 2 ? P.greyL : dark), X = v => x + v + at[0], Y = v => y + v + at[1];
  if (flip) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
  const k = {
    c, t, skin, px: (a, b, w, h, col) => rect(c, x + a, y + b, w, h, col), line: (a, b, d, e, col, w) => line(c, x + a, y + b, x + d, y + e, col, w), disc: (a, b, r, col) => disc(c, x + a, y + b, r, col), grid: (rows, a, b) => grid(c, rows, { R: P.red, Y: P.yellow, y: P.yellowD, K: P.ink, O: P.orange }, Math.round(x + a), Math.round(y + b)),
    body({ dx = 0, dy = 0, ...o } = {}) { at = [Math.round(dx), Math.round(dy)]; person(c, look, x + at[0], y + at[1], { ...o, bare: true }); },
    arm(side, a, b) { line(c, X(side < 0 ? -4 : 2), Y(-9), X(a), Y(b), sleeve, 2); rect(c, X(a), Y(b), 2, 2, skin); }, // from the shoulder to the hand
    text(s, a, b, col, back) { const w = signWidth(s), mid = x + a + w / 2; c.save(); if (flip) { c.translate(mid * 2, 0); c.scale(-1, 1); } if (back) rect(c, x + a - 1, y + b - 1, w + 2, 7, back); sign(c, s, x + a, y + b, col); c.restore(); }, // letters never flip
  };
  all[id](k); if (flip) c.restore();
}
