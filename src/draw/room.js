// The inside of your home. Things you buy appear in their own places.
import { fish } from '../game/content.js';
import { lookOf } from '../game/rules.js';
import { pet, petNames } from './pets.js';
import { P, disc, person, rect, sleepingCat, thing } from './sprites.js';
import { sky } from './world.js';
const style = { room: ['#a9d5c4', '#8cc0ac', '#c79a63', 'lino'], kampung: ['#d59a56', '#bb7f3f', '#8a5530', 'wood'], terrace: ['#f1d7e0', '#e0b9c8', '#c9cfd8', 'tile'], bungalow: ['#dfe8f5', '#b9c9e4', '#a9784a', 'wood'], treehouse: ['#c4d99a', '#9ab56c', '#a4713c', 'wood'], castle: ['#a9a4c4', '#8782a8', '#8c3a4a', 'tile'], boat: ['#e9d3a8', '#c9a56c', '#7a5230', 'wood'], cloud: ['#cfe6ff', '#a9ccf2', '#eef6ff', 'lino'] };
export const ROOM = [224, 116];
function shell(c, s) {
  const [W, H] = ROOM, F = 84, [wall, trim, floor, kind] = style[s.home];
  rect(c, 0, 0, W, F, wall);
  if (['kampung', 'treehouse', 'boat'].includes(s.home)) for (let x = 0; x < W; x += 9) rect(c, x, 0, 1, F, trim); else if (s.home === 'terrace') for (let x = 4; x < W; x += 12) for (let y = 5; y < F - 8; y += 12) rect(c, x + (y % 24 > 12 ? 6 : 0), y, 2, 2, trim); else if (s.home === 'bungalow') rect(c, 0, 0, W, 8, P.white); else if (s.home === 'castle') for (let y = 0; y < F; y += 9) { rect(c, 0, y, W, 1, trim); for (let x = y / 9 % 2 * 9; x < W; x += 18) rect(c, x, y, 1, 9, trim); }
  rect(c, 0, F - 5, W, 5, trim); rect(c, 0, F, W, H - F, floor);
  for (let y = F; y < H; y += 8) { rect(c, 0, y, W, 1, 'rgba(32,32,74,.16)'); if (kind !== 'lino') for (let x = (y / 8 % 2) * 12; x < W; x += 24) rect(c, x, y, 1, 8, 'rgba(32,32,74,.16)'); }
}

export function drawRoom(c, s, phase, t = 0) {
  const [W, H] = ROOM, F = 84, own = id => s.things.includes(id);
  shell(c, s);
  const [a, b] = sky(phase), big = s.home === 'bungalow', wx = 92, ww = big ? 52 : 34; // the window shows the real time of day
  rect(c, wx - 2, 16, ww + 4, 32, P.white); rect(c, wx, 18, ww, 28, a); rect(c, wx, 32, ww, 14, b); rect(c, wx, 40, ww, 6, phase === 'night' ? '#1c3a55' : P.green); if (phase === 'night') { rect(c, wx + 6, 22, 1, 1, P.white); rect(c, wx + 20, 26, 1, 1, P.white); disc(c, wx + 26, 24, 3, '#f5f0d0'); } rect(c, wx + ww / 2 - 1, 18, 1, 28, P.white);
  rect(c, 4, F + 6, 52, 6, P.woodD); rect(c, 4, F - 14, 4, 30, P.woodD); rect(c, 8, F - 4, 48, 11, P.white); rect(c, 22, F - 4, 34, 11, { room: P.sky, kampung: P.red, terrace: P.leaf, bungalow: P.blue, treehouse: P.orange, castle: '#8d55c7', boat: P.blueD, cloud: P.pink }[s.home]); for (let i = 24; i < 56; i += 8) rect(c, i, F, 3, 3, P.yellow); rect(c, 10, F - 8, 11, 6, P.yellow); rect(c, 53, F + 10, 3, 6, P.woodD);
  if (own('wau')) thing.wau(c, 48, 34); if (own('books')) thing.books(c, 62, F + 4); if (own('lamp')) thing.lamp(c, 90, F + 4);
  if (own('desk')) thing.desk(c, 148, F + 4); else { rect(c, 152, F - 9, 30, 3, P.woodL); rect(c, 154, F - 6, 2, 10, P.wood); rect(c, 178, F - 6, 2, 10, P.wood); rect(c, 160, F - 18, 13, 8, P.ink); rect(c, 161, F - 17, 11, 6, '#2d3a7a'); rect(c, 162, F - 16, 5, 1, P.leaf); rect(c, 158, F - 10, 17, 1, P.greyD); }
  if (own('coffee')) { rect(c, 196, F - 8, 20, 12, P.woodL); rect(c, 196, F - 8, 20, 2, P.wood); thing.coffee(c, 200, F - 8); }
  if (own('fan')) thing.fan(c, 130, F + 4, t); if (own('tv')) thing.tv(c, 186, H - 1); if (own('plant')) thing.plant(c, 168, H - 3); if (own('sofa')) thing.sofa(c, 118, H - 3);
  if (own('aircon')) thing.aircon(c, 156, 26, t); if (own('poster')) thing.poster(c, 196, 52); if (own('keyboard')) { rect(c, 156, F - 11, 14, 2, P.ink); for (let i = 0; i < 6; i++) rect(c, 157 + i * 2, F - 11, 1, 1, i % 3 ? P.greyL : P.yellow); } if (own('duck')) { c.save(); c.translate(174, F - 10); c.scale(0.5, 0.5); thing.duck(c, 0, 0); c.restore(); }
  if (own('robot')) { const k = (t * 5) % 160; thing.robot(c, 4 + (k > 80 ? 160 - k : k), H - 1, t); }
  person(c, lookOf(s), 98, H - 6); if (own('cat')) sleepingCat(c, 64, H - 5);
  if (phase === 'night') rect(c, 0, 0, W, H, own('lamp') ? 'rgba(30,26,80,.12)' : 'rgba(18,20,70,.3)');
}

// The second room. Everything here is optional, so it starts empty.
export function drawLiving(c, s, phase, t = 0) {
  const [W, H] = ROOM, F = 84, own = id => s.things.includes(id);
  shell(c, s);
  if (own('painting')) thing.painting(c, 74, 46); if (own('clock')) thing.clock(c, 118, 50, t); if (own('fairy')) thing.fairy(c, 0, 14, t, W);
  if (own('cabinet')) thing.cabinet(c, 6, F + 4, t, Math.max(1, Math.floor(s.badges.length / 10)));
  if (own('tank')) thing.tank(c, 146, F + 4, t, Object.keys(s.caught).filter(f => f !== 'boot').slice(0, 10).map(f => [P.greyD, '#e78a7d', '#b7c46a', P.greyL, P.white, P.orange, '#2c3a5e', '#d9783a', P.red, P.leaf, '#c3cfda', P.orange, '#6b6a3a', P.glass, P.yellow][Object.keys(fish).indexOf(f) - 1]));
  if (own('machine')) thing.machine(c, 194, F + 6, t); if (own('radio')) { rect(c, 44, F - 8, 22, 12, P.woodL); rect(c, 44, F - 8, 22, 2, P.wood); thing.radio(c, 45, F - 8); if (t) for (let i = 0; i < 2; i++) { const k = (t * 0.6 + i / 2) % 1; c.globalAlpha = 1 - k; rect(c, 62 + k * 8, F - 26 - k * 16, 2, 2, P.ink); rect(c, 63 + k * 8, F - 30 - k * 16, 1, 5, P.ink); c.globalAlpha = 1; } }
  if (own('cup')) thing.cup(c, 200, H - 3); if (own('piano')) thing.piano(c, 76, F + 5); if (own('kompang')) thing.kompang(c, 40, 42); if (own('lava')) thing.lava(c, 15, 49, t); if (own('bonsai')) thing.bonsai(c, 44, H - 2);
  if (own('rug')) { c.save(); c.translate(68, H - 3); c.scale(2, 1.7); thing.rug(c, 0, 0); c.restore(); }
  if (own('guitar')) thing.guitar(c, 128, F + 3); if (own('telescope')) thing.telescope(c, 16, H - 1); if (own('beanbag')) thing.beanbag(c, 170, H - 3);
  person(c, lookOf(s), 112, H - 7);
  petNames.filter(p => p !== 'cat' && own(p)).forEach((p, i) => pet(c, p, [66, 86, 146, 196, 50, 130, 30, 160][i], p === 'bird' ? 76 : H - 3 - i % 2 * 3, 0, i % 2 > 0));
  if (phase === 'night') rect(c, 0, 0, W, H, own('fairy') ? 'rgba(30,26,80,.14)' : 'rgba(18,20,70,.3)');
}
