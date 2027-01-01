// The lepak table at the kopitiam: everybody sits around one long marble table.
import { P, disc, person, rect } from './sprites.js';
export const TABLE = [224, 104];
export function drawTable(c, looks, cups, t = 0) { // `cups` is 0 to 1: how full the glasses are
  const [W, H] = TABLE, F = 70;
  rect(c, 0, 0, W, F, '#bfe0cf'); rect(c, 0, 34, W, F - 34, '#2f8f6b'); rect(c, 0, 33, W, 2, P.white); for (let x = 0; x < W; x += 12) rect(c, x, 35, 1, F - 35, '#277a5b'); for (let y = 46; y < F; y += 12) rect(c, 0, y, W, 1, '#277a5b');
  for (let y = F; y < H; y += 10) for (let x = 0; x < W; x += 10) rect(c, x, y, 10, 10, (x + y - F) / 10 % 2 ? '#e7d9bd' : '#b9543f');
  rect(c, 78, 5, 68, 22, P.ink); rect(c, 80, 7, 64, 18, '#2d4a3e'); for (const [y, w] of [[10, 34], [14, 44], [18, 28]]) { rect(c, 85, y, w, 1, P.white); rect(c, 134, y, 5, 1, P.yellow); } // the menu board
  for (const x of [40, 184]) { const k = Math.floor(t * 8) % 2; rect(c, x, 0, 1, 7, P.ink); rect(c, x - (k ? 12 : 6), 7, k ? 25 : 13, 2, P.woodD); disc(c, x, 8, 2, P.ink); } // fans
  rect(c, 8, 12, 18, 14, P.white); rect(c, 9, 13, 16, 12, P.red); rect(c, 15, 16, 4, 6, P.yellow); rect(c, 198, 12, 18, 14, P.white); rect(c, 199, 13, 16, 12, P.sky); rect(c, 199, 20, 16, 5, P.green); // pictures
  const n = looks.length, at = i => Math.round(W / 2 + (i - (n - 1) / 2) * Math.min(26, 190 / n));
  looks.forEach((look, i) => { const x = at(i); rect(c, x - 5, F + 1, 11, 3, P.red); rect(c, x - 4, F + 4, 2, 12, P.redD); rect(c, x + 3, F + 4, 2, 12, P.redD); person(c, look, x, F + 2 + (cups > 0 && cups < 1 && Math.floor(t * 3 + i) % 2 ? 1 : 0), { seat: true }); });
  const w = Math.max(70, n * 26 + 14), l = Math.round(W / 2 - w / 2); rect(c, l, F - 4, w, 5, P.white); rect(c, l, F + 1, w, 2, P.greyL); rect(c, l + 8, F + 3, 4, 24, P.woodD); rect(c, l + w - 12, F + 3, 4, 24, P.woodD); rect(c, l + 4, F + 26, 12, 2, P.ink); rect(c, l + w - 16, F + 26, 12, 2, P.ink);
  looks.forEach((_, i) => { const x = at(i) + 7; rect(c, x, F - 11, 5, 7, P.glass); const h = Math.round(cups * 6); rect(c, x, F - 4 - h, 5, h, '#b8692e'); if (h > 3) { rect(c, x, F - 5 - h, 5, 1, '#f1d9b5'); const k = (t * 0.6 + i * 0.3) % 1; c.globalAlpha = 1 - k; rect(c, x + 2 + Math.round(Math.sin(t * 3 + i)), F - 14 - k * 8, 1, 2, P.white); c.globalAlpha = 1; } });
}
