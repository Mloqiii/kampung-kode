// The inside of your home. Things you buy appear in their own places.
import { P, disc, person, rect, sleepingCat, thing } from './sprites.js';
import { sky } from './world.js';
const style = { room: ['#a9d5c4', '#8cc0ac', '#c79a63', 'lino'], kampung: ['#d59a56', '#bb7f3f', '#8a5530', 'wood'], terrace: ['#f1d7e0', '#e0b9c8', '#c9cfd8', 'tile'], bungalow: ['#dfe8f5', '#b9c9e4', '#a9784a', 'wood'] };
export const ROOM = [224, 116];
export function drawRoom(c, s, phase, t = 0) {
  const [W, H] = ROOM, F = 84, [wall, trim, floor, kind] = style[s.home], own = id => s.things.includes(id);
  rect(c, 0, 0, W, F, wall);
  if (s.home === 'kampung') for (let x = 0; x < W; x += 9) rect(c, x, 0, 1, F, trim); else if (s.home === 'terrace') for (let x = 4; x < W; x += 12) for (let y = 5; y < F - 8; y += 12) rect(c, x + (y % 24 > 12 ? 6 : 0), y, 2, 2, trim); else if (s.home === 'bungalow') rect(c, 0, 0, W, 8, P.white);
  rect(c, 0, F - 5, W, 5, trim); rect(c, 0, F, W, H - F, floor);
  for (let y = F; y < H; y += 8) { rect(c, 0, y, W, 1, 'rgba(32,32,74,.16)'); if (kind !== 'lino') for (let x = (y / 8 % 2) * 12; x < W; x += 24) rect(c, x, y, 1, 8, 'rgba(32,32,74,.16)'); }
  const [a, b] = sky(phase), big = s.home === 'bungalow', wx = 92, ww = big ? 52 : 34; // the window shows the real time of day
  rect(c, wx - 2, 16, ww + 4, 32, P.white); rect(c, wx, 18, ww, 28, a); rect(c, wx, 32, ww, 14, b); rect(c, wx, 40, ww, 6, phase === 'night' ? '#1c3a55' : P.green); if (phase === 'night') { rect(c, wx + 6, 22, 1, 1, P.white); rect(c, wx + 20, 26, 1, 1, P.white); disc(c, wx + 26, 24, 3, '#f5f0d0'); } rect(c, wx + ww / 2 - 1, 18, 1, 28, P.white);
  rect(c, 4, F + 6, 52, 6, P.woodD); rect(c, 4, F - 14, 4, 30, P.woodD); rect(c, 8, F - 4, 48, 11, P.white); rect(c, 22, F - 4, 34, 11, { room: P.sky, kampung: P.red, terrace: P.leaf, bungalow: P.blue }[s.home]); for (let i = 24; i < 56; i += 8) rect(c, i, F, 3, 3, P.yellow); rect(c, 10, F - 8, 11, 6, P.yellow); rect(c, 53, F + 10, 3, 6, P.woodD);
  if (own('wau')) thing.wau(c, 48, 34); if (own('books')) thing.books(c, 62, F + 4); if (own('lamp')) thing.lamp(c, 90, F + 4);
  if (own('desk')) thing.desk(c, 148, F + 4); else { rect(c, 152, F - 9, 30, 3, P.woodL); rect(c, 154, F - 6, 2, 10, P.wood); rect(c, 178, F - 6, 2, 10, P.wood); rect(c, 160, F - 18, 13, 8, P.ink); rect(c, 161, F - 17, 11, 6, '#2d3a7a'); rect(c, 162, F - 16, 5, 1, P.leaf); rect(c, 158, F - 10, 17, 1, P.greyD); }
  if (own('coffee')) { rect(c, 196, F - 8, 20, 12, P.woodL); rect(c, 196, F - 8, 20, 2, P.wood); thing.coffee(c, 200, F - 8); }
  if (own('fan')) thing.fan(c, 130, F + 4, t); if (own('tv')) thing.tv(c, 186, H - 1); if (own('plant')) thing.plant(c, 168, H - 3); if (own('sofa')) thing.sofa(c, 118, H - 3);
  person(c, s.look, 98, H - 6); if (own('cat')) sleepingCat(c, 64, H - 5);
  if (phase === 'night') rect(c, 0, 0, W, H, own('lamp') ? 'rgba(30,26,80,.12)' : 'rgba(18,20,70,.3)');
}
