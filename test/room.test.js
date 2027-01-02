// Moving the furniture, and finding the broken line in an error.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fit, inside, ROOM } from '../src/draw/room.js';
import { act, newGame } from '../src/game/rules.js';
import { clean } from '../src/game/save.js';
import { snap, tidyHome } from '../src/game/visit.js';
import { things } from '../src/game/content.js';
import { brokenLine } from '../src/ui/lines.js';

const place = (s, id, x, y) => act(s, { type: 'place', id, x, y }).state;
test('furniture stays where you put it, in the save and for visitors', () => {
  let s = { ...newGame(), things: ['sofa', 'piano'] }; s = place(place(s, 'sofa', 60, 110), 'bed', 150, 104);
  const at = (s, room, id) => { const i = inside(room, s).find(x => x.id === id); return i && [i.x, i.y]; };
  assert.deepEqual([at(s, 'room', 'sofa'), at(s, 'room', 'bed'), at(s, 'living', 'piano'), at(s, 'living', 'bed')], [[60, 110], [150, 104], [76, 89], undefined]);
  for (const t of [clean(JSON.parse(JSON.stringify(s))), tidyHome(JSON.parse(JSON.stringify(snap(s))))]) assert.deepEqual(t.spots, { sofa: [60, 110], bed: [150, 104] });
  assert.deepEqual(act(s, { type: 'back' }).state.spots, {}); assert.throws(() => place(s, 'tv', 10, 100), /not have/); assert.throws(() => place(s, 'sofa', 1e9, 0), /not fit/); assert.throws(() => place(s, 'sofa'), /not fit/);
  const old = JSON.parse(JSON.stringify(s)); delete old.spots; assert.deepEqual(clean(old).spots, {}, 'saves from before'); old.spots = { __proto__x: [1, 2], sofa: ['a', 1], bed: [1], tv: [1, 2, 3] }; assert.deepEqual(clean(old).spots, {});
});
test('everything for the two rooms can be moved, and nothing can leave them', () => {
  const s = { ...newGame(), things: Object.keys(things) }, ids = ['room', 'living'].flatMap(r => inside(r, s).map(i => i.id));
  for (const [id, t] of Object.entries(things)) if (['room', 'living'].includes(t.where) && !['fairy', 'robot', 'keyboard', 'duck'].includes(id)) assert.ok(ids.includes(id), id);
  const box = [-10, -20, 30, 0], [W, H] = ROOM;
  for (const kind of ['wall', 'floor', 'flat', 'small']) for (const [x, y] of [[-999, -999], [999, 999], [50, 90]]) { const [a, b] = fit(kind, box, x, y); assert.ok(a - 10 >= 0 && a + 30 <= W && b - 20 >= 0 && b <= H, `${kind} ${a} ${b}`); if (kind === 'floor') assert.ok(b >= 84); if (kind === 'wall') assert.ok(b <= 84); }
});
test('the broken line is read from every kind of error, but not from other text', () => {
  for (const [text, n] of [['Line 2: <identifier> expected', 2], ['Type check, line 7: no', 7], ['NameError on line 3: x', 3], ['ReferenceError on line 12: x is not defined', 12], ['On line 2: oops', 2], ['', 0], [undefined, 0], ['Expected Line 2: hello', 0], ['I printed line 4', 0]]) assert.equal(brokenLine(text), n, text);
});
