// The street. It only reads the game state and draws it: no rules in here.
import { crops, EMOTE, friends } from '../game/content.js';
import { digSpot, lookOf, plotsOf } from '../game/rules.js';
import { townAt, towns, WIDTH } from '../game/together.js';
import { bus, busStop, dataTower, gallery, hall, serverRoom, skyline, studio } from './city.js';
import { emote } from './emotes.js';
import { growing } from './items.js';
import { pet, petNames } from './pets.js';
import { P, disc, lamp, lantern, mural, palm, person, rect, sign, signWidth, thing, tree, vehicle } from './sprites.js';

export { WIDTH };
const LAKE = 140;
export const places = [
  { id: 'home', name: 'Home', x: 100, half: 52 },
  { id: 'food', name: 'Kopitiam Rosnah', x: 325, half: 50 },
  { id: 'jobs', name: 'Kode office', x: 485, half: 52 },
  { id: 'shop', name: 'Kedai Serbaguna', x: 650, half: 48 },
  { id: 'cars', name: 'Uncle Lim Motor', x: 815, half: 56 },
  { id: 'houses', name: 'Rumah Agent', x: 980, half: 44 },
  { id: 'butik', name: 'Butik Mei', x: 1125, half: 46 },
  { id: 'arcade', name: 'Arked', x: 1290, half: 52 },
  { id: 'garden', name: 'Your garden', x: 1480, half: 60 },
  { id: 'lake', name: 'The lake', x: 1655, half: 58 },
  { id: 'tower', name: 'The Bug tower', x: 1842, half: 44 },
  { id: 'biz', name: 'Business centre', x: 1988, half: 52 },
  { id: 'duel', name: 'The Colosseum', x: 2150, half: 66 },
  { id: 'case', name: 'Pondok Polis', x: 2336, half: 48 },
  { id: 'bus', name: 'Bus to Bandar Data', x: 2446, half: 36 },
  { id: 'bus2', name: 'Bus to the kampung', x: 2664, half: 36 },
  { id: 'data', name: 'Menara Data', x: 2810, half: 56 },
  { id: 'team', name: 'Studio Projek', x: 2965, half: 56 },
  { id: 'cup', name: 'Dewan Juara', x: 3125, half: 58 },
  { id: 'raid', name: 'Server room', x: 3285, half: 54 },
  { id: 'stats', name: 'Galeri Data', x: 3436, half: 52 },
];
const LAMPS = [22, 250, 415, 585, 750, 925, 1040, 1230, 1412, 1545, 1778, 1936, 2060, 2240, 2394, 2498, 2612, 2724, 2882, 3040, 3202, 3360, 3510];
const people = [[2700, 2960, { skin: 2, hair: 1, shirt: 4, outfit: 'suit' }], [3000, 3240, { skin: 0, hair: 3, shirt: 2 }], [3200, 3500, { skin: 1, hair: 2, shirt: 5, hat: 'cap' }]]; // they are busy, so they only walk by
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
  treehouse(c, x, y, lit) {
    for (let i = 0; i < 40; i++) rect(c, x + 43 - (i < 8 ? 8 - i : 0), y - i, 14 + (i < 8 ? (8 - i) * 2 : 0), 1, i % 5 ? P.woodD : P.wood); for (const [i, j, r] of [[14, 66, 13], [86, 66, 13], [28, 76, 12], [72, 76, 12], [50, 78, 11]]) disc(c, x + i, y - j, r, P.greenD);
    rect(c, x + 12, y - 40, 76, 4, P.woodL); rect(c, x + 12, y - 36, 76, 2, P.woodD); rect(c, x + 26, y - 66, 48, 26, P.woodL); for (let i = 0; i < 26; i += 5) rect(c, x + 26, y - 66 + i, 48, 1, P.wood); roof(c, x + 26, y - 66, 48, 14, P.yellowD, P.wood, 5);
    win(c, x + 32, y - 60, 12, 11, lit); door(c, x + 54, y - 40, 19, P.green); for (let i = 0; i < 24; i += 6) { rect(c, x + 12 + i / 2, y - 48, 1, 8, P.wood); rect(c, x + 77 + i / 2, y - 48, 1, 8, P.wood); } rect(c, x + 12, y - 48, 14, 1, P.wood); rect(c, x + 74, y - 48, 14, 1, P.wood);
    rect(c, x + 66, y - 36, 1, 36, P.woodL); rect(c, x + 74, y - 36, 1, 36, P.woodL); for (let i = 3; i < 36; i += 5) rect(c, x + 66, y - i, 9, 1, P.woodL); for (const [i, j, r] of [[8, 58, 9], [92, 58, 9], [18, 72, 7], [82, 74, 8]]) { disc(c, x + i, y - j, r, P.green); disc(c, x + i - 2, y - j - 2, r - 4, P.leaf); }
    rect(c, x + 24, y - 34, 1, 14, P.woodD); rect(c, x + 32, y - 34, 1, 14, P.woodD); rect(c, x + 23, y - 20, 11, 2, P.red);
  },
  boat(c, x, y, lit) {
    rect(c, x - 14, y - 8, 128, 10, '#3f9fd0'); for (let i = 0; i < 12; i++) rect(c, x - 10 + i * 10, y - 6 + i % 3 * 2, 6, 1, '#7cc4e6'); for (let i = 0; i < 16; i++) rect(c, x + 2 + i * 0.9, y - 21 + i, 100 - i * 2, 1, i < 2 ? P.yellow : i % 4 === 3 ? P.woodD : P.wood); rect(c, x + 102, y - 26, 5, 8, P.wood); rect(c, x - 4, y - 24, 8, 5, P.wood);
    rect(c, x + 18, y - 48, 66, 27, P.woodL); for (let i = 0; i < 66; i += 6) rect(c, x + 18 + i, y - 48, 1, 27, P.wood); roof(c, x + 18, y - 48, 66, 14, P.greenD, P.green, 6); win(c, x + 24, y - 42, 14, 12, lit); win(c, x + 64, y - 42, 14, 12, lit); door(c, x + 45, y - 21, 20, P.red); rect(c, x + 10, y - 76, 1, 55, P.woodD); rect(c, x + 11, y - 75, 10, 6, P.red); rect(c, x + 11, y - 72, 10, 1, P.yellow); disc(c, x + 92, y - 17, 4, P.white); disc(c, x + 92, y - 17, 2, P.red);
  },
  cloud(c, x, y, lit) {
    for (let i = 0; i < 36; i += 5) { rect(c, x + 48, y - i - 2, 8, 1, P.yellowD); } rect(c, x + 47, y - 38, 1, 38, P.yellow); rect(c, x + 56, y - 38, 1, 38, P.yellow);
    for (const [a, b, r] of [[14, 38, 10], [30, 34, 11], [50, 33, 12], [70, 34, 11], [87, 38, 10], [22, 44, 9], [78, 44, 9]]) disc(c, x + a, y - b, r, '#d9e6f7'); for (const [a, b, r] of [[14, 40, 9], [30, 37, 10], [50, 36, 11], [70, 37, 10], [87, 40, 9]]) disc(c, x + a, y - b, r, P.white);
    rect(c, x + 28, y - 70, 46, 28, '#f6d5ea'); roof(c, x + 28, y - 70, 46, 15, '#8d55c7', '#61358f', 6); win(c, x + 33, y - 64, 11, 11, lit); win(c, x + 58, y - 64, 11, 11, lit); door(c, x + 45, y - 43, 18, P.yellowD); for (const [a, b] of [[20, 78], [84, 74], [50, 90]]) { rect(c, x + a, y - b, 1, 5, P.yellow); rect(c, x + a - 2, y - b + 2, 5, 1, P.yellow); }
  },
  castle(c, x, y, lit) {
    const S = '#b9b4d4', D = '#8f89b3', brick = (a, b, w, h) => { rect(c, x + a, y - b, w, h, S); for (let j = 3; j < h; j += 6) for (let i = j / 3 % 2 * 4; i < w - 3; i += 9) rect(c, x + a + i, y - b + j, 4, 1, D); }, teeth = (a, b, w) => { for (let i = 0; i < w; i += 6) rect(c, x + a + i, y - b - 4, 4, 4, S); };
    brick(14, 46, 72, 46); teeth(14, 46, 72); brick(30, 62, 40, 20); teeth(30, 62, 40); for (const a of [-4, 82]) { brick(a, 66, 22, 66); for (let i = 0; i < 14; i++) rect(c, x + a - 2 + i, y - 67 - i, 26 - i * 2, 1, i % 4 === 3 ? P.redD : P.red); win(c, x + a + 6, y - 54, 9, 12, lit); win(c, x + a + 6, y - 30, 9, 12, lit); }
    rect(c, x + 49, y - 86, 1, 22, P.ink); rect(c, x + 50, y - 86, 13, 8, P.yellow); rect(c, x + 50, y - 82, 13, 2, P.red); win(c, x + 44, y - 60, 12, 10, lit);
    disc(c, x + 50, y - 22, 10, P.woodD); rect(c, x + 40, y - 22, 21, 22, P.woodD); for (let i = 0; i < 20; i += 4) rect(c, x + 41 + i, y - 24, 1, 24, P.wood); rect(c, x + 48, y - 14, 4, 4, P.yellow); win(c, x + 22, y - 34, 10, 10, lit); win(c, x + 68, y - 34, 10, 10, lit); for (const k of [18, 26, 74, 82]) disc(c, x + k, y - 3, 4, k % 4 ? P.leaf : P.green);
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

function butik(c, x, y, lit) {
  rect(c, x, y - 70, 86, 70, '#f6b7cf'); rect(c, x - 3, y - 74, 92, 5, '#c65c86'); board(c, 'BUTIK MEI', x + 43, y - 65, P.white, '#c0467e'); awning(c, x - 3, y - 50, 92, '#8d55c7', P.white);
  rect(c, x + 5, y - 37, 50, 31, lit ? P.glow : P.glass); rect(c, x + 5, y - 6, 50, 6, '#c65c86'); person(c, { skin: 1, hair: 1, shirt: 0, outfit: 'batik' }, x + 18, y - 6); person(c, { skin: 2, hair: 0, shirt: 0, outfit: 'suit', hat: 'crown' }, x + 40, y - 6); door(c, x + 66, y, 26, '#8d55c7');
}
function arcade(c, x, y, lit) {
  rect(c, x, y - 84, 100, 84, '#3a2f7a'); rect(c, x - 3, y - 88, 106, 5, P.ink); for (let i = 0; i < 100; i += 6) rect(c, x + i, y - 82, 3, 2, [P.pink, P.yellow, P.leaf, P.sky][i / 6 % 4]); board(c, 'ARKED', x + 50, y - 74, P.ink, P.pink);
  for (const [k, q] of [[8, P.red], [32, P.yellow], [56, P.leaf]]) { rect(c, x + k, y - 58, 18, 14, P.ink); rect(c, x + k + 3, y - 54, 5, 5, q); rect(c, x + k + 10, y - 51, 3, 3, P.white); rect(c, x + k + 3, y - 47, 11, 1, q); } rect(c, x + 80, y - 58, 14, 14, lit ? P.glow : P.glass);
  rect(c, x + 6, y - 36, 58, 36, lit ? P.glow : '#5a4fae'); thing.machine(c, x + 9, y); thing.machine(c, x + 36, y); door(c, x + 76, y, 28, P.pink);
}
function garden(c, s, x, y) { // the beds sit in front of a fence
  rect(c, x, y - 1, 116, 11, '#7a5230'); for (let i = 0; i < 116; i += 8) { rect(c, x + i, y - 18, 4, 17, P.white); rect(c, x + i + 1, y - 20, 2, 2, P.white); } rect(c, x, y - 14, 116, 2, P.white); rect(c, x, y - 7, 116, 2, P.white);
  rect(c, x + 88, y - 44, 28, 44, P.woodL); for (let i = 0; i < 28; i += 5) rect(c, x + 88 + i, y - 44, 1, 44, P.wood); roof(c, x + 88, y - 44, 28, 10, P.green, P.greenD, 3); door(c, x + 96, y, 24, P.woodD); board(c, 'KEBUN', x + 42, y - 34, P.greenD, P.white); rect(c, x + 28, y - 24, 2, 8, P.woodD); rect(c, x + 54, y - 24, 2, 8, P.woodD);
  for (let i = 0; i < plotsOf(s); i++) { const a = x + 2 + i * 10.6; rect(c, a, y + 2, 9, 5, '#4a2f1a'); rect(c, a, y + 2, 9, 1, '#63401f'); const g = s.garden[i]; if (g) growing(c, g.id, Math.round(a + 4), y + 4, g.grown / crops[g.id].grow); }
}
function lake(c, x, y, h) {
  rect(c, x, y - 7, LAKE, h, '#3f9fd0'); for (let i = 0; i < 60; i++) rect(c, x + 3 + i * 47 % 130, y - 5 + i * 31 % (h - 4), 7, 1, i % 2 ? '#7cc4e6' : '#2f86b8'); for (let i = 0; i < 30; i++) { rect(c, x - 1 + i % 3, y - 7 + i * 4, 3, 4, '#e9cf9a'); rect(c, x + LAKE - 1 - i % 3, y - 7 + i * 4, 3, 4, '#e9cf9a'); } for (const k of [4, 12, 128]) { rect(c, x + k, y - 24, 1, 18, P.green); rect(c, x + k + 3, y - 20, 1, 14, P.green); rect(c, x + k - 1, y - 26, 3, 6, P.woodD); }
  rect(c, x, y - 1, LAKE, 10, P.woodL); for (let i = 0; i < LAKE; i += 6) rect(c, x + i, y - 1, 1, 10, P.wood); rect(c, x, y + 9, LAKE, 2, P.woodD);
  for (let i = 6; i < LAKE; i += 25) rect(c, x + i, y + 28, 4, 12, P.greyD); rect(c, x, y + 11, LAKE, 18, P.wood); for (let i = 0; i < LAKE; i += 7) rect(c, x + i, y + 11, 1, 18, P.woodD); rect(c, x, y + 29, LAKE, 2, P.woodD); // a bridge, so cars stay dry
  rect(c, x + 44, y - 34, 2, 33, P.woodD); rect(c, x + 86, y - 34, 2, 33, P.woodD); roof(c, x + 44, y - 34, 44, 14, P.yellowD, P.wood, 6); board(c, 'TASIK', x + 66, y - 33, P.blue, P.white); rect(c, x + 54, y - 8, 24, 2, P.wood); rect(c, x + 56, y - 6, 2, 5, P.woodD); rect(c, x + 74, y - 6, 2, 5, P.woodD);
  rect(c, x + 92, y + 42, 34, 6, P.red); rect(c, x + 95, y + 48, 28, 2, P.redD); rect(c, x + 92, y + 42, 34, 1, P.white); thing.rod(c, x + 100, y);
}

function tower(c, x, y, lit, floor) { // the higher you climb, the more windows are clean
  const S = '#8f89b3', D = '#6f6a96'; rect(c, x + 14, y - 104, 60, 104, S); rect(c, x + 8, y - 14, 72, 14, D); for (let j = 0; j < 104; j += 7) for (let i = j / 7 % 2 * 6; i < 56; i += 13) rect(c, x + 15 + i, y - 102 + j, 6, 1, D); rect(c, x + 8, y - 111, 72, 8, D); for (let i = 0; i < 72; i += 12) rect(c, x + 8 + i, y - 116, 7, 5, D);
  for (let i = 0; i < 12; i++) { const a = x + 20 + i % 3 * 18, b = y - 56 - (i / 3 | 0) * 13; if (i < floor) win(c, a, b, 11, 7, lit); else { rect(c, a - 1, b - 1, 13, 9, P.ink); rect(c, a + 2 + i % 3, b + 2, 2, 2, P.red); rect(c, a + 6 + i % 3, b + 2, 2, 2, P.red); } }
  const k = y - 125; disc(c, x + 44, k, 7, P.red); disc(c, x + 44, k - 5, 3, P.ink); rect(c, x + 44, k - 2, 1, 9, P.ink); for (const q of [-1, 1]) { for (let i = 0; i < 3; i++) rect(c, x + 44 + q * 9 - 1, k - 3 + i * 4, 3, 1, P.ink); rect(c, x + 44 + q * 4 - 1, k, 2, 2, P.ink); rect(c, x + 44 + q * 3 - 1, k + 4, 2, 2, P.ink); }
  board(c, 'MENARA', x + 44, y - 44, P.redD, P.yellow); disc(c, x + 44, y - 18, 10, P.ink); rect(c, x + 34, y - 18, 21, 18, P.ink); rect(c, x + 36, y - 16, 17, 16, P.woodD); for (let i = 0; i < 17; i += 4) rect(c, x + 37 + i, y - 22, 1, 22, P.wood); rect(c, x + 48, y - 10, 2, 2, P.yellow); for (const k of [22, 64]) { rect(c, x + k, y - 24, 2, 8, P.woodD); disc(c, x + k + 1, y - 27, 3, P.orange); rect(c, x + k, y - 28, 2, 3, P.yellow); }
}
function centre(c, x, y, lit, own) {
  rect(c, x, y - 82, 104, 82, '#e9a35c'); rect(c, x - 3, y - 87, 110, 6, P.woodD); rect(c, x, y - 44, 104, 3, '#b8713a'); for (let i = 0; i < 5; i++) win(c, x + 7 + i * 20, y - 74, 11, 20, lit); board(c, 'NIAGA', x + 52, y - 41, P.greenD, P.yellow);
  for (let i = 0; i < 4; i++) { const a = x + 3 + i * 26; if (i === 1) { door(c, a + 6, y, 24, P.greenD); continue; } rect(c, a, y - 27, 21, 27, lit ? P.glow : P.glass); awning(c, a - 1, y - 30, 23, [P.red, P.green, P.blue, P.orange][i], P.white); rect(c, a, y - 6, 21, 6, P.wood); } disc(c, x + 52, y - 94, 7, P.yellowD); disc(c, x + 52, y - 94, 5, P.yellow); rect(c, x + 51, y - 97, 2, 7, P.yellowD);
  for (let i = 0; i < Math.min(6, own); i++) { rect(c, x + 6 + i * 17, y - 100, 1, 13, P.greyD); rect(c, x + 7 + i * 17, y - 100, 8, 5, [P.red, P.sky, P.leaf, P.pink, P.yellow, P.white][i]); }
}

function colosseum(c, x, y, lit) { // two rows of arches, broken on the right side like the old one
  const S = '#e3cfa4', D = '#b99c6b', arch = (a, b, w, h, col) => { rect(c, a + 1, b - 1, w - 2, 1, col); rect(c, a, b, w, h, col); };
  rect(c, x, y - 48, 132, 48, S); rect(c, x + 4, y - 84, 100, 36, S); rect(c, x + 104, y - 72, 10, 24, S); rect(c, x + 114, y - 60, 8, 12, S); rect(c, x + 2, y - 88, 78, 4, D); rect(c, x + 80, y - 86, 14, 3, D); rect(c, x - 2, y - 50, 136, 3, D); rect(c, x - 2, y - 4, 136, 4, D);
  for (let i = 0; i < 6; i++) arch(x + 10 + i * 16, y - 78, 9, 22, lit ? P.glow : '#6b5a48'); for (const k of [6, 24, 96, 114]) arch(x + k, y - 36, 12, 32, lit ? P.glow : '#6b5a48'); for (let i = 0; i < 26; i++) rect(c, x + 3 + i * 37 % 124, y - 44 + i * 23 % 38, 3, 1, D);
  for (const k of [12, 44, 76]) { rect(c, x + k, y - 104, 1, 17, P.woodD); rect(c, x + k + 1, y - 104, 11, 7, k === 44 ? P.yellow : P.red); rect(c, x + k + 1, y - 102, 11, 2, P.white); }
  rect(c, x + 42, y - 40, 48, 40, D); board(c, 'ARENA', x + 66, y - 47, P.redD, P.yellow); disc(c, x + 66, y - 20, 13, P.ink); rect(c, x + 53, y - 20, 27, 20, P.ink); for (let i = 0; i < 25; i += 5) rect(c, x + 55 + i, y - 28, 1, 28, P.greyD); for (let i = 0; i < 24; i += 7) rect(c, x + 54, y - 22 + i, 25, 1, P.greyD);
  for (const k of [46, 84]) { rect(c, x + k, y - 24, 2, 9, P.woodD); disc(c, x + k + 1, y - 27, 3, P.orange); rect(c, x + k, y - 28, 2, 3, P.yellow); }
}

function police(c, x, y, lit) { // a small blue and white hut, with a blue light on the roof
  rect(c, x, y - 58, 92, 58, P.white); rect(c, x, y - 22, 92, 22, '#2f5fb3'); rect(c, x, y - 24, 92, 2, P.yellow); roof(c, x, y - 58, 92, 20, '#2f5fb3', '#1f3f80', 6);
  rect(c, x + 42, y - 86, 8, 7, lit ? P.glow : P.sky); rect(c, x + 40, y - 79, 12, 2, P.ink); board(c, 'POLIS', x + 46, y - 54, '#1f3f80', P.white);
  win(c, x + 8, y - 41, 20, 15, lit); win(c, x + 64, y - 41, 20, 15, lit); door(c, x + 38, y, 32, '#1f3f80');
  rect(c, x + 66, y - 18, 20, 14, P.woodL); rect(c, x + 68, y - 16, 7, 9, P.white); rect(c, x + 77, y - 16, 7, 9, P.white); rect(c, x + 69, y - 14, 5, 3, P.red); rect(c, x + 78, y - 12, 5, 1, P.ink); // notices: the wau is missing
  disc(c, x + 6, y - 4, 4, P.green); disc(c, x + 14, y - 3, 3, P.leaf);
}

const folk = Object.entries(friends).map(([id, f]) => ({ id, ...f }));

export class World {
  constructor(canvas) { this.canvas = canvas; this.c = canvas.getContext('2d'); this.x = 150; this.face = false; this.moving = false; this.key = ''; }
  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    this.scale = Math.max(1, Math.min(Math.round(h / 190), Math.round(w / 165)));
    this.w = this.canvas.width = Math.ceil(w / this.scale); this.h = this.canvas.height = Math.ceil(h / this.scale);
    this.ground = this.h - Math.max(38, Math.min(96, Math.round(this.h * 0.27)));
    this.key = '';
  }
  get cam() { const t = townAt(this.x); return Math.max(t.from, Math.min(t.to - this.w, this.x - this.w / 2)); }
  toWorld(px) { return px / this.scale + this.cam; }

  prepare(s, still) { // the street changes rarely, so draw it once and reuse it
    const phase = phaseOf(s), key = [phase, s.home, s.tower, Object.keys(s.shops).length, s.vehicle, s.vehicles, s.things, this.w, this.h, plotsOf(s), JSON.stringify(s.garden)].join('|');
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
    const city = towns[1].from, edge = city * 0.35 + this.w * 0.15; skyline(c, edge, far, G - 6, { night: '#2c3270', sunset: '#7d6ab0' }[phase] ?? '#9fc3dd', night ? '#8a86a8' : '#c9e2f2');
    for (let x = 20; x < edge; x += 67) palm(c, x + x % 23, G - 8, 34 + x % 17, night ? '#163048' : '#3f8f70', night ? '#1a3a52' : '#3f9c73');

    this.street = make(WIDTH); c = this.street.getContext('2d');
    rect(c, 0, G, WIDTH, 9, '#c9cdb9'); for (let x = 0; x < WIDTH; x += 12) rect(c, x, G + 1, 1, 7, '#adb29c'); rect(c, 0, G + 8, WIDTH, 2, '#8d927f');
    rect(c, 0, G + 10, WIDTH, 20, '#5b6178'); for (let x = 4; x < WIDTH; x += 26) rect(c, x, G + 19, 13, 1, '#e8e3c0'); rect(c, 0, G + 30, WIDTH, 2, '#8d927f');
    rect(c, 0, G + 32, WIDTH, this.h - G, P.leaf);
    for (let y = G + 36, r = 0; y < this.h; y += 5 + r, r++) { rect(c, 0, y, WIDTH, 2 + (r >> 1), '#8fd4d9'); for (let x = r * 5 % 9; x < WIDTH; x += 7 + r) { rect(c, x, y - 2, 1, 4, P.green); rect(c, x + 2, y - 1, 1, 3, P.greenD); } }
    rect(c, city, G + 32, WIDTH - city, this.h - G, '#b9c3cf'); for (let y = G + 32; y < this.h; y += 12) { rect(c, city, y, WIDTH - city, 1, '#98a5b5'); for (let x = city + (y - G) % 24; x < WIDTH; x += 24) rect(c, x, y, 1, 12, '#98a5b5'); } for (let x = city + 40; x < WIDTH; x += 118) { rect(c, x, G + 40, 46, 7, P.greyD); rect(c, x + 2, G + 38, 42, 5, P.leaf); for (let i = 0; i < 6; i++) rect(c, x + 5 + i * 7, G + 36 + i % 2, 3, 3, [P.pink, P.yellow, P.white][i % 3]); } // the city has paving and flower beds
    for (const x of [2738, 2894, 3052, 3214, 3372]) tree(c, x, G + 1, 1); busStop(c, 2410, G, lit); busStop(c, 2628, G, lit); dataTower(c, 2756, G, lit); studio(c, 2911, G, lit); hall(c, 3069, G, lit); serverRoom(c, 3233, G, lit); gallery(c, 3386, G, lit);
    if (s.things.includes('trees')) for (const x of [212, 268, 398, 568, 735, 905, 1050, 1192, 1362, 1575, 1752, 1896, 2062]) tree(c, x, G + 1); else for (const x of [232, 568, 905, 1050, 1362, 1756, 2062]) tree(c, x, G + 1, 1);
    homeDraw[s.home](c, 50, G, lit); kopitiam(c, 275, G, lit); office(c, 433, G, lit, s.things.includes('mural')); kedai(c, 602, G, lit); garage(c, 759, G, lit); agent(c, 936, G, lit); butik(c, 1082, G, lit); arcade(c, 1240, G, lit); lake(c, 1600, G, this.h - G + 8); garden(c, s, 1422, G); tower(c, 1798, G, lit, s.tower); centre(c, 1936, G, lit, Object.keys(s.shops).length); colosseum(c, 2084, G, lit); police(c, 2290, G, lit); if (s.things.includes('statue')) thing.statue(c, 1904, G + 2);
    if (s.things.includes('flags')) for (let x = 0; x < 1590; x += 160) thing.flags(c, x, G - 74, 0, 160);
    const parked = s.vehicles.filter(v => v !== 'walk' && v !== s.vehicle).slice(-2); parked.forEach((v, i) => vehicle(c, v, 184 + i * 52, G + 3 + i));
    for (const x of LAMPS) lamp(c, x, G + 5);
    const day = night && c.getImageData(0, 0, WIDTH, this.h);
    if (night || phase === 'sunset') { c.globalCompositeOperation = 'source-atop'; rect(c, 0, 0, WIDTH, this.h, night ? 'rgba(18,20,70,.46)' : 'rgba(255,120,60,.13)'); c.globalCompositeOperation = 'source-over'; }
    if (night) { // lights go on top of the dark: lit windows keep their daytime colour
      const dark = c.getImageData(0, 0, WIDTH, this.h), from = new Uint32Array(day.data.buffer), to = new Uint32Array(dark.data.buffer), glow = 0xff8ae2ff; // P.glow as stored in memory
      for (let i = 0; i < from.length; i++) if (from[i] === glow) to[i] = glow;
      c.putImageData(dark, 0, 0);
      c.globalAlpha = 0.16; for (const x of LAMPS) { for (let i = 0; i < 40; i++) rect(c, x - 5 - i / 4, G - 34 + i, 12 + i / 2, 1, P.glow); } c.globalAlpha = 1;
      for (const x of LAMPS) { rect(c, x - 6, G - 32, 4, 2, P.glow); rect(c, x + 4, G - 32, 4, 2, P.glow); }
    }
    if (s.things.includes('lights')) for (let x = 14; x < 1590; x += 22) { const at = q => G - 96 + Math.sin(q / 40 * 3.14) * 5, y = at(x); if (night) { c.globalAlpha = 0.25; disc(c, x + 3, y + 3, 7, P.glow); c.globalAlpha = 1; } lantern(c, x, y); for (let i = 6; i < 23; i++) rect(c, x + i, y - 2 + (at(x + 22) - y) * i / 22 + Math.sin(i / 22 * 3.14) * 3, 1, 1, P.ink); }
  }

  draw(s, t, event, calm, others = []) {
    this.prepare(s); const look = lookOf(s), own = id => s.things.includes(id);
    const { c, w, h, ground: G, cam } = this, ride = s.vehicle !== 'walk', px = Math.round(this.x - cam), step = this.moving ? 1 + (Math.floor(t * 8) % 2) : 0;
    c.drawImage(this.back, 0, 0);
    if (event === 'rain') rect(c, 0, 0, w, h, 'rgba(98,110,138,.62)');
    if (event === 'rainbow' && this.phase !== 'night') { c.globalAlpha = 0.45; for (const [q, R] of [[0, G * 0.7], [1, G * 0.52]]) ['#e0383e', '#f0873a', '#ffc531', '#4fbf67', '#2f6fd0', '#8d55c7'].forEach((col, i) => { c.fillStyle = col; for (let x = 0; x < w; x++) { const d = x - w * 0.42, r = R - i * 2.4; if (Math.abs(d) < r) c.fillRect(x, G - Math.sqrt(r * r - d * d) - 8, 1, 3); } if (q) c.globalAlpha = 0.2; }); c.globalAlpha = 1; }
    const cloud = this.phase === 'night' ? '#3d4284' : event === 'rain' ? '#9fb0c2' : this.phase === 'sunset' ? '#ffc4a0' : P.white;
    for (let i = 0; i < (event === 'rain' ? 9 : 5); i++) { const x = ((i * 137 + (calm ? 0 : t * (3 + i % 3)) - cam * 0.08) % (w + 80) + w + 80) % (w + 80) - 40, y = 12 + (i * 29) % Math.max(20, G * 0.32); rect(c, x, y, 30, 6, cloud); rect(c, x + 6, y - 4, 16, 4, cloud); rect(c, x - 5, y + 3, 40, 4, cloud); }
    if (own('balloon')) thing.balloon(c, Math.round(((900 + (calm ? 0 : t * 2)) % 1300) - cam * 0.5), Math.round(G * 0.5 + (calm ? 0 : Math.sin(t * 0.5) * 4)));
    c.drawImage(this.hills, Math.round(-cam * 0.35), 0);
    c.drawImage(this.street, -Math.round(cam), 0);
    if (own('swing')) thing.swing(c, Math.round(1186 - cam), G + 3, calm ? 0 : t); if (own('ferris')) thing.ferris(c, Math.round(1748 - cam), G + 2, calm ? 0 : t); if (own('fountain')) thing.fountain(c, Math.round(1358 - cam), G + 4, calm ? 0.4 : t);
    if (event === 'festival' && ['night', 'sunset'].includes(this.phase)) for (let i = 0; i < 4; i++) { const k = calm ? 0.5 : (t * 0.45 + i * 0.27) % 1, n = Math.floor(t * 0.45 + i * 0.27), x = (i * 97 + n * 61) % w, y = G * (0.18 + (i * 3 + n) % 4 * 0.09); if (k < 0.3) rect(c, x, G - (G - y) * k / 0.3, 1, 4, P.glow); else { c.globalAlpha = 1 - (k - 0.3) / 0.7; for (let j = 0; j < 20; j++) { const a = j / 20 * 6.283, r = (k - 0.3) * 44 * (j % 2 ? 1 : 0.6); rect(c, x + Math.cos(a) * r, y + Math.sin(a) * r + k * 6, 2, 2, [P.pink, P.yellow, P.leaf, P.sky, P.red][(i + n + j % 2) % 5]); } c.globalAlpha = 1; } }
    if (!calm) for (let i = 0; i < 5; i++) { const k = (t * 0.5 + i / 5) % 1; c.globalAlpha = 0.5 * (1 - k); rect(c, 295 - cam + Math.sin(k * 8 + i) * 2, G - 26 - k * 14, 2, 2, P.white); } c.globalAlpha = 1;
    const act = (e, who, x, y, flip) => e && t - e.at < EMOTE && !emote(c, e.id, who, x, y, calm ? 1 : Math.max(0, t - e.at), flip); // true when it was drawn
    const dig = digSpot(s, 40, 1590); this.dig = dig; if (dig !== null) { const k = calm ? 1 : Math.floor(t * 3) % 4; rect(c, dig - cam - 4, G + 14, 9, 2, '#8a7f58'); for (const [a, b] of [[[0, 6]], [[-4, 9], [3, 4]], [[4, 8]], [[-2, 5], [5, 10]]][k]) { rect(c, dig - cam + a, G + 14 - b, 1, 3, P.yellow); rect(c, dig - cam + a - 1, G + 15 - b, 3, 1, P.yellow); } }
    bus(c, Math.round((this.x < towns[1].from ? 2414 : 2632) - cam), G + 23);
    people.forEach(([from, to, look], i) => { const span = to - from, k = calm ? 40 : (t * 11 + i * 90) % (span * 2); person(c, look, from + (k < span ? k : span * 2 - k) - cam, G + 6, { frame: calm ? 0 : 1 + (Math.floor(t * 5 + i) % 2), flip: k >= span }); });
    this.near = null; this.at = {};
    folk.forEach((f, i) => {
      const span = f.to - f.from, k = calm ? 0.3 : (t * 7 + i * 31) % (span * 2), x = f.from + (k < span ? k : span * 2 - k), close = Math.abs(x - this.x) < 13;
      if (close) this.near = f; this.at[f.id] = x;
      person(c, f.look, x - cam, G + 6, { frame: calm || close ? 0 : 1 + (Math.floor(t * 4 + i) % 2), flip: close ? this.x < x : k >= span });
    });
    for (const o of others) { const x = Math.round(o.x - cam), go = o.moving && !calm, acts = act(o.emote, o.look, x, G + 8, o.left); if (acts && o.ride === 'walk') continue; if (o.ride === 'walk') { person(c, o.look, x, G + 8, { frame: go ? 1 + (Math.floor(t * 8) % 2) : 0, flip: o.left }); continue; } c.save(); if (o.left) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); } vehicle(c, o.ride, x, G + 25 - (go ? Math.floor(t * 10) % 2 : 0), acts ? null : o.look); c.restore(); }
    petNames.filter(own).forEach((id, i) => { // everybody follows in a line
      const x = px + (this.face ? 1 : -1) * ((ride ? 38 : 20) + i * 16), hop = this.moving && !calm;
      pet(c, id, x, G + (ride ? 25 : 9), hop || (id === 'bird' && !calm) ? Math.floor(t * (id === 'bird' ? 6 : 8) + i) % 2 : 0, !this.face);
    });
    const acts = act(this.emote, look, px, G + 9, this.face);
    if (ride) { c.save(); if (this.face) { c.translate(px, 0); c.scale(-1, 1); c.translate(-px, 0); } vehicle(c, s.vehicle, px, G + 27 - (this.moving && !calm ? Math.floor(t * 10) % 2 : 0), acts ? null : look); c.restore(); }
    else if (!acts) { person(c, look, px, G + 9, { frame: step, flip: this.face }); if (event === 'rain' && s.things.includes('umbrella')) { const u = px + (this.face ? -3 : 3); rect(c, u, G - 18, 1, 14, P.woodD); for (let i = 0; i < 7; i++) rect(c, u - 2 - i * 1.4, G - 25 + i, 5 + i * 2.8, 1, i === 6 ? P.redD : P.red); } }
    if (event === 'rain') { c.globalAlpha = 0.55; for (let i = 0; i < w * 0.7; i++) { const x = (i * 61 + (calm ? 0 : t * -40)) % w, y = (i * 97 + (calm ? 0 : t * 260)) % h; rect(c, (x + w) % w, y, 1, 5, '#cfe9ff'); } c.globalAlpha = 1; }
    if (this.phase === 'night' && !calm) for (let i = 0; i < 8; i++) { if (Math.sin(t * 2 + i * 2) > 0) rect(c, (i * 71 + Math.sin(t + i) * 12 - cam * 0.9 % w + w * 9) % w, G + 38 + (i * 13) % 40, 1, 1, P.glow); }
  }
}

export function preview(canvas, w, h, draw) { canvas.width = w; canvas.height = h; const c = canvas.getContext('2d'); c.clearRect(0, 0, w, h); draw(c); }
