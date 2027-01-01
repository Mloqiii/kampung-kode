// The buildings of Bandar Data, the second town. x is the left edge, y is the ground, `lit` turns the lights on.
import { P, disc, rect, sign, signWidth } from './sprites.js';

const STEEL = '#3b4a78', PANE = '#8fc7ea';
const name = (c, text, mid, y, bg, fg) => { const w = signWidth(text) + 6; rect(c, mid - w / 2 - 1, y - 1, w + 2, 11, P.ink); rect(c, mid - w / 2, y, w, 9, bg); sign(c, text, mid - w / 2 + 3, y + 2, fg); };
const panes = (c, x, y, cols, rows, w, h, gx, gy, lit, odd = 3) => { for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const on = lit && (i * 3 + j * 5) % odd > 0; rect(c, x + i * gx, y + j * gy, w, h, on ? P.glow : PANE); if (!on) rect(c, x + i * gx, y + j * gy, 2, 1, P.white); } };
const glassDoor = (c, x, y, w, h, lit, col = P.ink) => { rect(c, x - 2, y - h - 2, w + 4, h + 2, col); rect(c, x, y - h, w / 2 - 1, h, lit ? P.glow : PANE); rect(c, x + w / 2 + 1, y - h, w / 2 - 1, h, lit ? P.glow : PANE); rect(c, x + w / 2 - 3, y - h / 2, 1, 4, P.white); rect(c, x + w / 2 + 2, y - h / 2, 1, 4, P.white); };

export function busStop(c, x, y, lit) {
  rect(c, x + 4, y - 38, 3, 38, P.greyD); rect(c, x + 65, y - 38, 3, 38, P.greyD); rect(c, x + 7, y - 34, 58, 22, lit ? '#d9c98a' : '#bfe4f2'); rect(c, x, y - 43, 72, 6, P.red); rect(c, x, y - 37, 72, 1, P.redD); name(c, 'BAS', x + 36, y - 56, P.blue, P.white);
  rect(c, x + 14, y - 12, 44, 3, P.wood); rect(c, x + 18, y - 9, 3, 9, P.woodD); rect(c, x + 51, y - 9, 3, 9, P.woodD); rect(c, x + 46, y - 31, 15, 13, P.white); for (let i = 0; i < 4; i++) rect(c, x + 48, y - 29 + i * 3, 7 + i * 5 % 4, 1, i ? P.grey : P.red);
}
export function bus(c, x, y) { // it waits next to the stop
  rect(c, x, y - 27, 66, 22, P.red); rect(c, x, y - 29, 64, 2, P.redD); rect(c, x, y - 12, 66, 3, P.yellow); for (let i = 0; i < 4; i++) rect(c, x + 4 + i * 12, y - 24, 10, 9, PANE); rect(c, x + 53, y - 24, 10, 18, PANE); rect(c, x + 64, y - 10, 3, 3, P.yellow); for (const k of [14, 50]) { disc(c, x + k, y - 4, 5, P.ink); disc(c, x + k, y - 4, 2, P.greyL); }
}
export function dataTower(c, x, y, lit) { // the windows are a bar chart
  rect(c, x, y - 124, 108, 124, STEEL); rect(c, x - 3, y - 128, 114, 5, P.ink); rect(c, x + 52, y - 142, 2, 14, P.greyD); disc(c, x + 53, y - 143, 2, P.red);
  panes(c, x + 6, y - 120, 8, 2, 9, 7, 12.4, 10, lit); rect(c, x + 6, y - 98, 96, 52, P.ink); for (let i = 0; i < 4; i++) rect(c, x + 8, y - 90 + i * 12, 92, 1, '#33335f'); [14, 22, 18, 30, 27, 38, 44].forEach((h, i) => rect(c, x + 12 + i * 13, y - 48 - h, 8, h, i === 6 ? P.yellow : '#4be08a'));
  name(c, 'DATA', x + 54, y - 40, P.blue, P.white); glassDoor(c, x + 38, y, 32, 24, lit); for (const k of [6, 84]) { rect(c, x + k, y - 22, 18, 16, lit ? P.glow : PANE); rect(c, x + k, y - 6, 18, 6, P.greyD); disc(c, x + k + 5, y - 7, 4, P.green); disc(c, x + k + 12, y - 7, 4, P.leaf); }
}
export function studio(c, x, y, lit) { // a workshop with a crane, always building something
  rect(c, x, y - 64, 108, 64, '#d9683f'); for (let j = 0; j < 64; j += 6) for (let i = j / 6 % 2 * 6; i < 104; i += 12) rect(c, x + i, y - 64 + j, 5, 1, '#b64f2b'); for (let k = 0; k < 4; k++) for (let i = 0; i < 12; i++) rect(c, x + k * 27 + i * 2.25, y - 65 - i, 27 - i * 2.25, 1, i % 4 === 3 ? P.greyD : P.grey);
  rect(c, x + 84, y - 116, 3, 40, P.yellowD); rect(c, x + 44, y - 116, 58, 3, P.yellow); rect(c, x + 52, y - 113, 1, 14, P.ink); rect(c, x + 46, y - 99, 13, 9, P.blue); rect(c, x + 48, y - 97, 9, 1, P.white); rect(c, x + 48, y - 94, 6, 1, P.white);
  name(c, 'STUDIO', x + 54, y - 58, P.ink, P.yellow); rect(c, x + 6, y - 40, 42, 40, P.ink); for (let i = 0; i < 4; i++) rect(c, x + 8, y - 38 + i * 4, 38, 3, P.greyL); rect(c, x + 8, y - 22, 38, 22, lit ? P.glow : '#6b5a48'); for (const [k, q] of [[11, P.red], [19, P.blue], [27, P.yellow], [35, P.leaf]]) { rect(c, x + k, y - 12, 7, 4, q); disc(c, x + k + 3, y - 15, 2, P.woodL); } rect(c, x + 10, y - 8, 34, 2, P.wood);
  panes(c, x + 58, y - 38, 2, 1, 20, 16, 24, 1, lit, 9); glassDoor(c, x + 66, y, 24, 18, lit, P.woodD);
}
export function hall(c, x, y, lit) { // steps, columns and a golden cup
  const S = '#f1ead8', D = '#cdbf9c'; rect(c, x + 4, y - 66, 104, 66, S); for (let i = 0; i < 16; i++) rect(c, x + 2 + i * 3.4, y - 72 - i, 108 - i * 6.8, 1, i % 5 === 4 ? D : S); rect(c, x, y - 72, 112, 6, D); for (let i = 0; i < 3; i++) rect(c, x - 2 + i * 2, y - 2 - i * 2, 116 - i * 4, 2, i % 2 ? S : D);
  for (const k of [10, 28, 78, 96]) { rect(c, x + k, y - 62, 8, 56, P.white); rect(c, x + k + 5, y - 62, 2, 56, D); rect(c, x + k - 1, y - 64, 10, 3, D); rect(c, x + k - 1, y - 8, 10, 2, D); } name(c, 'JUARA', x + 56, y - 62, P.redD, P.yellow); glassDoor(c, x + 42, y - 6, 28, 32, lit, P.woodD);
  rect(c, x + 49, y - 105, 14, 9, P.yellow); rect(c, x + 46, y - 104, 20, 5, P.yellowD); rect(c, x + 50, y - 105, 12, 11, P.yellow); rect(c, x + 54, y - 94, 4, 5, P.yellowD); rect(c, x + 50, y - 89, 12, 3, P.yellow); rect(c, x + 52, y - 103, 2, 6, P.white);
}
export function serverRoom(c, x, y, lit) { // something big lives in here
  rect(c, x, y - 78, 104, 78, '#2c2c4e'); rect(c, x - 3, y - 82, 110, 5, P.ink); for (let k = 0; k < 2; k++) { const a = x + 8 + k * 62; rect(c, a, y - 60, 26, 54, P.ink); for (let i = 0; i < 8; i++) { rect(c, a + 2, y - 58 + i * 6.5, 22, 5, '#45456f'); rect(c, a + 4, y - 56 + i * 6.5, 2, 2, i % 3 ? P.leaf : P.red); rect(c, a + 8, y - 56 + i * 6.5, 2, 2, i % 2 ? P.yellow : P.leaf); rect(c, a + 14, y - 56 + i * 6.5, 8, 1, '#6b6b9c'); } }
  name(c, 'SERVER', x + 52, y - 74, P.red, P.white); rect(c, x + 37, y - 44, 30, 44, P.ink); rect(c, x + 39, y - 42, 26, 42, '#17172e'); for (const s of [-1, 1]) { disc(c, x + 52 + s * 6, y - 26, 3, P.red); rect(c, x + 52 + s * 6 - 1, y - 27, 2, 2, P.yellow); } for (let i = 0; i < 5; i++) rect(c, x + 43 + i * 4, y - 16, 2, 3, P.white); // eyes and teeth in the dark
  for (let i = 0; i < 12; i++) rect(c, x + i * 9, y - 4, 5, 4, i % 2 ? P.yellow : P.ink); for (const k of [14, 84]) { rect(c, x + k, y - 94, 12, 12, P.grey); disc(c, x + k + 6, y - 88, 4, P.greyD); rect(c, x + k + 2, y - 88, 9, 1, P.greyL); } if (lit) rect(c, x + 50, y - 86, 4, 3, P.glow);
}
export function gallery(c, x, y, lit) {
  rect(c, x, y - 60, 100, 60, P.white); for (let i = 0; i < 14; i++) rect(c, x - 4 + i * 2, y - 61 - i, 108 - i * 4, 1, i % 4 === 3 ? '#1b8d8d' : '#2bb0a8'); name(c, 'GALERI', x + 50, y - 57, '#1b8d8d', P.white);
  rect(c, x + 6, y - 42, 34, 30, P.woodD); rect(c, x + 8, y - 40, 30, 26, '#fdf6e3'); [8, 14, 11, 20].forEach((h, i) => rect(c, x + 11 + i * 7, y - 15 - h, 5, h, [P.red, P.blue, P.green, P.orange][i])); rect(c, x + 72, y - 42, 22, 22, P.woodD); disc(c, x + 83, y - 31, 8, P.blue); rect(c, x + 83, y - 39, 8, 8, P.yellow); rect(c, x + 83, y - 31, 9, 1, P.white); rect(c, x + 83, y - 39, 1, 9, P.white);
  glassDoor(c, x + 46, y, 20, 28, lit, '#1b8d8d'); for (const k of [10, 24, 76, 88]) { rect(c, x + k, y - 6, 8, 6, P.orange); disc(c, x + k + 4, y - 9, 4, P.leaf); }
}
export function skyline(c, from, to, G, far, near) { // tall buildings far away, instead of palm trees
  for (let x = from, i = 0; x < to; x += 26, i++) { const h = 50 + i * 37 % 46; rect(c, x, G - h, 20, h, far); rect(c, x + 7, G - h - 6, 6, 6, far); for (let j = 6; j < h - 8; j += 8) for (const k of [3, 9, 15]) if ((i + j + k) % 5) rect(c, x + k, G - h + j, 2, 3, near); }
}
