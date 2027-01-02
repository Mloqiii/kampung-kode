// The inside of your home. Things you buy appear in their own places.
import { fish } from '../game/content.js';
import { lookOf } from '../game/rules.js';
import { pet, petNames } from './pets.js';
import { P, disc, person, rect, sleepingCat, thing } from './sprites.js';
import { sky } from './world.js';
const style = { room: ['#a9d5c4', '#8cc0ac', '#c79a63', 'lino'], kampung: ['#d59a56', '#bb7f3f', '#8a5530', 'wood'], terrace: ['#f1d7e0', '#e0b9c8', '#c9cfd8', 'tile'], bungalow: ['#dfe8f5', '#b9c9e4', '#a9784a', 'wood'], treehouse: ['#c4d99a', '#9ab56c', '#a4713c', 'wood'], castle: ['#a9a4c4', '#8782a8', '#8c3a4a', 'tile'], boat: ['#e9d3a8', '#c9a56c', '#7a5230', 'wood'], cloud: ['#cfe6ff', '#a9ccf2', '#eef6ff', 'lino'] };
export const ROOM = [224, 116];
function shell(c, s) {
  const [W, H] = ROOM, [wall, trim, floor, kind] = style[s.home];
  rect(c, 0, 0, W, F, wall);
  if (['kampung', 'treehouse', 'boat'].includes(s.home)) for (let x = 0; x < W; x += 9) rect(c, x, 0, 1, F, trim); else if (s.home === 'terrace') for (let x = 4; x < W; x += 12) for (let y = 5; y < F - 8; y += 12) rect(c, x + (y % 24 > 12 ? 6 : 0), y, 2, 2, trim); else if (s.home === 'bungalow') rect(c, 0, 0, W, 8, P.white); else if (s.home === 'castle') for (let y = 0; y < F; y += 9) { rect(c, 0, y, W, 1, trim); for (let x = y / 9 % 2 * 9; x < W; x += 18) rect(c, x, y, 1, 9, trim); }
  rect(c, 0, F - 5, W, 5, trim); rect(c, 0, F, W, H - F, floor);
  for (let y = F; y < H; y += 8) { rect(c, 0, y, W, 1, 'rgba(32,32,74,.16)'); if (kind !== 'lino') for (let x = (y / 8 % 2) * 12; x < W; x += 24) rect(c, x, y, 1, 8, 'rgba(32,32,74,.16)'); }
}

const F = 84; // where the floor begins
// Everything that can be moved: [kind, x, y, draw]. x and y are its first place; draw gets the place where it is now.
// A `wall` thing hangs on the wall, a `floor` thing stands on the floor, a `flat` one lies on it, and a `small` one can go anywhere, also on top of other things.
const rooms = {
  room: {
    bed: ['floor', 4, F + 16, (c, x, y, s) => { rect(c, x, y - 10, 52, 6, P.woodD); rect(c, x, y - 30, 4, 30, P.woodD); rect(c, x + 4, y - 20, 48, 11, P.white); rect(c, x + 18, y - 20, 34, 11, { room: P.sky, kampung: P.red, terrace: P.leaf, bungalow: P.blue, treehouse: P.orange, castle: '#8d55c7', boat: P.blueD, cloud: P.pink }[s.home]); for (let i = 20; i < 52; i += 8) rect(c, x + i, y - 16, 3, 3, P.yellow); rect(c, x + 6, y - 24, 11, 6, P.yellow); rect(c, x + 49, y - 6, 3, 6, P.woodD); }],
    wau: ['wall', 48, 34], books: ['floor', 62, F + 4], lamp: ['floor', 90, F + 4],
    desk: ['floor', 148, F + 4, (c, x, y, s) => { // a plain table until you buy the desk. The keyboard and the duck stay on it
      if (s.things.includes('desk')) thing.desk(c, x, y); else { rect(c, x + 4, y - 13, 30, 3, P.woodL); rect(c, x + 6, y - 10, 2, 10, P.wood); rect(c, x + 30, y - 10, 2, 10, P.wood); rect(c, x + 12, y - 22, 13, 8, P.ink); rect(c, x + 13, y - 21, 11, 6, '#2d3a7a'); rect(c, x + 14, y - 20, 5, 1, P.leaf); rect(c, x + 10, y - 14, 17, 1, P.greyD); }
      if (s.things.includes('keyboard')) { rect(c, x + 8, y - 15, 14, 2, P.ink); for (let i = 0; i < 6; i++) rect(c, x + 9 + i * 2, y - 15, 1, 1, i % 3 ? P.greyL : P.yellow); } if (s.things.includes('duck')) { c.save(); c.translate(x + 26, y - 14); c.scale(0.5, 0.5); thing.duck(c, 0, 0); c.restore(); } }],
    coffee: ['floor', 196, F + 4, (c, x, y) => { rect(c, x, y - 12, 20, 12, P.woodL); rect(c, x, y - 12, 20, 2, P.wood); thing.coffee(c, x + 4, y - 12); }],
    fan: ['floor', 130, F + 4], tv: ['floor', 186, ROOM[1] - 1], plant: ['floor', 168, ROOM[1] - 3], sofa: ['floor', 118, ROOM[1] - 3], aircon: ['wall', 156, 26], poster: ['wall', 196, 52], cat: ['small', 64, ROOM[1] - 5, sleepingCat],
  },
  living: {
    painting: ['wall', 74, 46], clock: ['wall', 118, 50], kompang: ['wall', 40, 42], cabinet: ['floor', 6, F + 4, (c, x, y, s, t) => thing.cabinet(c, x, y, t, Math.max(1, Math.floor(s.badges.length / 10)))],
    tank: ['floor', 146, F + 4, (c, x, y, s, t) => thing.tank(c, x, y, t, Object.keys(s.caught).filter(f => f !== 'boot').slice(0, 10).map(f => [P.greyD, '#e78a7d', '#b7c46a', P.greyL, P.white, P.orange, '#2c3a5e', '#d9783a', P.red, P.leaf, '#c3cfda', P.orange, '#6b6a3a', P.glass, P.yellow][Object.keys(fish).indexOf(f) - 1]))],
    machine: ['floor', 194, F + 6], radio: ['floor', 44, F + 4, (c, x, y, s, t) => { rect(c, x, y - 12, 22, 12, P.woodL); rect(c, x, y - 12, 22, 2, P.wood); thing.radio(c, x + 1, y - 12); if (t) for (let i = 0; i < 2; i++) { const k = (t * 0.6 + i / 2) % 1; c.globalAlpha = 1 - k; rect(c, x + 18 + k * 8, y - 30 - k * 16, 2, 2, P.ink); rect(c, x + 19 + k * 8, y - 34 - k * 16, 1, 5, P.ink); c.globalAlpha = 1; } }],
    piano: ['floor', 76, F + 5], guitar: ['floor', 128, F + 3], telescope: ['floor', 16, ROOM[1] - 1], beanbag: ['floor', 170, ROOM[1] - 3], rug: ['flat', 68, ROOM[1] - 3, (c, x, y) => { c.save(); c.translate(x, y); c.scale(2, 1.7); thing.rug(c, 0, 0); c.restore(); }],
    cup: ['small', 200, ROOM[1] - 3], lava: ['small', 15, 49], bonsai: ['small', 44, ROOM[1] - 2],
  },
};
const LAYER = { flat: 0, wall: 1, floor: 2, small: 3 };
// What stands in a room now, from the back to the front.
export const inside = (which, s) => Object.entries(rooms[which]).filter(([id]) => id === 'bed' || id === 'desk' || s.things.includes(id)).map(([id, [kind, x, y, draw]]) => { const at = s.spots?.[id] ?? [x, y]; return { id, kind, x: at[0], y: at[1], draw: draw ?? ((c, x, y, _, t) => thing[id](c, x, y, t)) }; }).sort((a, b) => LAYER[a.kind] - LAYER[b.kind] || (a.kind === 'floor' ? a.y - b.y : 0));
// The nearest place where a thing may be. `box` is its picture around its own point: [left, top, right, bottom].
export function fit(kind, [l, t, r, b], x, y) {
  const [W, H] = ROOM, [top, low] = { wall: [-t, F - 5 - b], floor: [F + 2 - b, H - b], flat: [F + 1 - t, H - b], small: [-t, H - b] }[kind], to = (v, a, z) => Math.round(Math.max(a, Math.min(z, v)));
  return [to(x, -l, W - r), to(y, top, Math.max(top, low))];
}

export function drawRoom(c, s, phase, t = 0) {
  const [W, H] = ROOM, own = id => s.things.includes(id);
  shell(c, s);
  const [a, b] = sky(phase), big = s.home === 'bungalow', wx = 92, ww = big ? 52 : 34; // the window shows the real time of day
  rect(c, wx - 2, 16, ww + 4, 32, P.white); rect(c, wx, 18, ww, 28, a); rect(c, wx, 32, ww, 14, b); rect(c, wx, 40, ww, 6, phase === 'night' ? '#1c3a55' : P.green); if (phase === 'night') { rect(c, wx + 6, 22, 1, 1, P.white); rect(c, wx + 20, 26, 1, 1, P.white); disc(c, wx + 26, 24, 3, '#f5f0d0'); } rect(c, wx + ww / 2 - 1, 18, 1, 28, P.white);
  for (const i of inside('room', s)) i.draw(c, i.x, i.y, s, t);
  if (own('robot')) { const k = (t * 5) % 160; thing.robot(c, 4 + (k > 80 ? 160 - k : k), H - 1, t); }
  person(c, lookOf(s), 98, H - 6);
  if (phase === 'night') rect(c, 0, 0, W, H, own('lamp') ? 'rgba(30,26,80,.12)' : 'rgba(18,20,70,.3)');
}

// The second room. Everything here is optional, so it starts empty.
export function drawLiving(c, s, phase, t = 0) {
  const [W, H] = ROOM, own = id => s.things.includes(id);
  shell(c, s); if (own('fairy')) thing.fairy(c, 0, 14, t, W);
  for (const i of inside('living', s)) i.draw(c, i.x, i.y, s, t);
  person(c, lookOf(s), 112, H - 7);
  petNames.filter(p => p !== 'cat' && own(p)).forEach((p, i) => pet(c, p, [66, 86, 146, 196, 50, 130, 30, 160][i], p === 'bird' ? 76 : H - 3 - i % 2 * 3, 0, i % 2 > 0));
  if (phase === 'night') rect(c, 0, 0, W, H, own('fairy') ? 'rgba(30,26,80,.14)' : 'rgba(18,20,70,.3)');
}
