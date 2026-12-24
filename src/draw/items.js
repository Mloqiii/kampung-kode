// Fish and plants: 24 by 20 icons for the bag, and plants as they grow in the garden.
import { P, disc, rect } from './sprites.js';
function aFish(c, col, belly, { long = 0, fin = col, eye = P.ink, spots } = {}) {
  const l = 5 - long, w = 13 + long * 2;
  for (let i = 0; i < w; i++) { const h = Math.max(1, Math.round((long ? 3 : 4.4) * Math.sin(Math.PI * (i + 1.5) / (w + 2)))); rect(c, l + i, 10 - h, 1, h * 2, col); rect(c, l + i, 10 + Math.floor(h / 2), 1, Math.ceil(h / 2), belly); }
  for (let i = 0; i < 4; i++) rect(c, l + w - 1 + i, 9 - i, 1, 2 + i * 2, fin);
  rect(c, l + 5, long ? 6 : 5, 4, 2, fin); rect(c, l + 2, 8, 2, 2, P.white); rect(c, l + 2, 8, 1, 1, eye);
  if (spots) for (let i = 0; i < 4; i++) rect(c, l + 5 + i * 2, 8 + i % 2 * 2, 1, 1, spots);
}
export const item = {
  boot(c) { rect(c, 7, 3, 6, 11, P.woodD); rect(c, 7, 11, 12, 5, P.woodD); rect(c, 6, 16, 14, 2, P.ink); rect(c, 7, 3, 6, 2, P.wood); for (let i = 0; i < 3; i++) rect(c, 11, 7 + i * 2, 3, 1, P.greyL); rect(c, 9, 13, 2, 1, P.leaf); },
  keli(c) { aFish(c, '#5d5a66', '#a8a3ad', { long: 2 }); rect(c, 0, 11, 4, 1, P.ink); rect(c, 1, 13, 3, 1, P.ink); },
  tilapia: c => aFish(c, '#e78a7d', '#f9d3c4'), puyu: c => aFish(c, '#7a8a4a', '#c9cf9a', { fin: '#56662f', spots: P.ink }), patin: c => aFish(c, '#8fa3b8', P.white, { long: 1, fin: P.greyD }),
  siakap: c => aFish(c, '#9fb4a8', P.white, { long: 1, fin: P.yellowD }), toman: c => aFish(c, '#2c3a5e', '#d9a05a', { long: 3, fin: '#1c2747', spots: P.orange }), kelah: c => aFish(c, '#d9783a', '#ffd48a', { long: 1, fin: P.red, spots: '#a8501f' }), arowana: c => aFish(c, '#d23b3b', P.yellow, { long: 3, fin: P.redD, spots: P.yellow }),
  udang(c) { for (let i = 0; i < 9; i++) { const a = i / 8 * 2.6 + 0.4; disc(c, 12 + Math.cos(a) * 6, 8 + Math.sin(a) * 5, 2, i % 2 ? '#f0873a' : '#ffb27a'); } rect(c, 17, 9, 1, 1, P.ink); rect(c, 18, 4, 1, 5, P.redD); rect(c, 20, 5, 1, 5, P.redD); rect(c, 4, 7, 4, 2, P.redD); for (let i = 0; i < 4; i++) rect(c, 8 + i * 2, 14, 1, 3, P.redD); },
  naga(c) { for (let i = 0; i < 16; i++) disc(c, 4 + i, 12 + Math.sin(i / 2.3) * 3, 2, i % 3 ? P.leaf : P.green); disc(c, 19, 8, 3, P.leaf); rect(c, 20, 7, 1, 1, P.ink); rect(c, 21, 9, 3, 2, P.leaf); rect(c, 17, 2, 1, 4, P.yellow); rect(c, 20, 2, 1, 4, P.yellow); rect(c, 8, 7, 4, 2, P.red); rect(c, 1, 12, 3, 1, P.yellow); },
  kangkung(c) { for (const [x, h] of [[7, 13], [11, 15], [15, 12]]) { rect(c, x, 18 - h, 1, h, P.leaf); disc(c, x - 2, 18 - h + 3, 2, P.green); disc(c, x + 2, 18 - h + 1, 2, P.green); } rect(c, 6, 14, 11, 2, P.red); },
  cili(c) { for (const [x, col] of [[6, P.red], [11, P.redD], [15, P.red]]) { rect(c, x, 7, 3, 6, col); rect(c, x, 13, 2, 3, col); rect(c, x - 1, 16, 1, 1, col); rect(c, x, 5, 3, 2, P.green); } },
  jagung(c) { rect(c, 9, 3, 6, 13, P.yellow); for (let y = 4; y < 15; y += 2) for (let x = 9; x < 15; x += 2) rect(c, x, y, 1, 1, P.yellowD); rect(c, 6, 9, 3, 8, P.leaf); rect(c, 15, 9, 3, 8, P.leaf); rect(c, 8, 15, 8, 3, P.green); },
  nanas(c) { for (const [x, h] of [[8, 3], [10, 6], [12, 7], [14, 5]]) rect(c, x, 8 - h, 2, h, P.green); rect(c, 7, 8, 10, 10, P.yellowD); for (let y = 9; y < 18; y += 3) for (let x = 7 + y % 2; x < 17; x += 3) rect(c, x, y, 1, 1, P.woodD); },
  tembikai(c) { disc(c, 12, 11, 7, P.green); for (const x of [7, 10, 14, 17]) rect(c, x, 6, 1, 11, P.greenD); rect(c, 10, 9, 9, 7, P.red); rect(c, 10, 15, 9, 1, P.white); for (const x of [12, 15]) rect(c, x, 11, 1, 2, P.ink); },
  rafflesia(c) { for (const [x, y] of [[12, 5], [6, 9], [18, 9], [8, 15], [16, 15]]) { disc(c, x, y, 4, '#c0392b'); rect(c, x - 1, y - 1, 1, 1, '#ffd9b8'); rect(c, x + 1, y + 1, 1, 1, '#ffd9b8'); } disc(c, 12, 11, 4, '#8e1f2a'); disc(c, 12, 11, 2, P.ink); },
};
export function growing(c, id, x, y, k) { // k from 0 just planted to 1 ready; y is the soil
  if (k <= 0) { rect(c, x - 1, y - 2, 2, 2, P.leaf); return; }
  if (k >= 1) { const t = document.createElement('canvas'); t.width = 24; t.height = 20; item[id](t.getContext('2d')); c.imageSmoothingEnabled = false; c.drawImage(t, 3, 0, 18, 20, x - 7, y - 16, 14, 16); return; }
  const h = Math.round(4 + k * 8); rect(c, x, y - h, 1, h, P.green); for (let i = 2; i < h; i += 3) { rect(c, x - 3, y - i - 1, 3, 1, P.leaf); rect(c, x + 1, y - i - 2, 3, 1, P.leaf); }
}
