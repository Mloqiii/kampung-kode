import test from 'node:test';
import assert from 'node:assert/strict';
import { clientLook, clientPet, dishes, EMOTE, emotes, foods, monsters, outfits, shops, hats, homes, items, friends, things, vehicles } from '../src/game/content.js';
import { food, hatArt, thing, thingSize, vehicle } from '../src/draw/sprites.js';
import { emote, emoteIds } from '../src/draw/emotes.js';
import { jobs } from '../src/jobs/index.js';
import { data } from '../src/jobs/data.js';
import { projects } from '../src/jobs/projects.js';
import * as city from '../src/draw/city.js';
import { monster } from '../src/draw/monsters.js';
import { item, shopArt } from '../src/draw/items.js';
import { pet, petNames } from '../src/draw/pets.js';
import { homeDraw, places } from '../src/draw/world.js';
import { drawLiving, drawRoom } from '../src/draw/room.js';
import { newGame } from '../src/game/rules.js';
import { drawTable } from '../src/draw/table.js';
import { drinks } from '../src/ui/meal.js';

const c = new Proxy({}, { get: (_, k) => k === 'fillRect' ? (...n) => assert.ok(n.every(Number.isFinite), n.join()) : () => {}, set: () => true }); // a canvas that only checks numbers
test('everything in the game has a picture that draws without errors', () => {
  for (const id of Object.keys(foods)) food[id](c);
  for (const id of Object.keys(items)) item[id](c);
  for (const k of ['busStop', 'dataTower', 'studio', 'hall', 'serverRoom', 'gallery']) for (const lit of [true, false]) city[k](c, 0, 150, lit);
  for (const j of [...jobs, ...data, ...Object.values(projects)]) assert.ok(clientLook(j.client) || clientPet(j.client), `${j.client} has a face`);
  for (const id of Object.keys(shops)) shopArt[id](c);
  for (const n of [1, 4, 8]) for (const cups of [0, 0.5, 1]) drawTable(c, Array(n).fill({ skin: 1, hair: 2, shirt: 1, hat: 'chef', outfit: 'batik' }), cups, 3.3);
  for (const m of monsters) for (const t of [0, 0.7, 3.3]) monster[m.id](c, 40, 70, t);
  for (const id of Object.keys(homes)) for (const lit of [true, false]) homeDraw[id](c, 0, 90, lit);
  for (const id of Object.keys(hats)) assert.ok(id === 'none' || hatArt[id], id);
  assert.deepEqual(emoteIds, Object.keys(emotes)); for (const id of emoteIds) for (let t = 0; t < EMOTE; t += 0.13) emote(c, id, { skin: 1, hair: 2, shirt: 1, outfit: t > 2 ? 'batik' : 'plain' }, 22, 44, t, t > 2);
  for (const id of Object.keys(vehicles)) if (id !== 'walk') vehicle(c, id, 0, 0, {});
  for (const [id, t] of Object.entries(things)) if (t.where === 'pet') { assert.ok(petNames.includes(id), id); for (const f of [0, 1]) pet(c, id, 0, 0, f); } else { assert.equal(thingSize[id]?.length, 2, id); thing[id](c, 0, 0, 1); }
  for (const home of Object.keys(homes)) for (const draw of [drawRoom, drawLiving]) draw(c, { ...newGame(), home, things: Object.keys(things), caught: { naga: 1, keli: 2 } }, 'night', 2);
});
test('friends walk where no door is in the way', () => {
  for (const f of Object.values(friends)) for (const p of places) assert.ok(f.to < p.x - p.half || f.from > p.x + p.half, f.name + ' and ' + p.name);
});
test('every drink in the eating scene is something you can really drink', () => {
  for (const id of drinks) assert.ok(foods[id] || dishes[id], id);
});
