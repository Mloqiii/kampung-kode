// A shared town: strange messages must be harmless, and everybody must agree on where a friend is.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calls, EDGE, face, SPEED, tidy, towns, walkable, where, WIDTH } from '../src/game/together.js';
import { vehicles } from '../src/game/content.js';

test('strange messages become a normal player', () => {
  for (const m of [{}, { x: 'a', dir: {}, left: 1, ride: '__proto__', look: null }, { x: NaN, dir: NaN, ride: 'constructor', look: { skin: 99, hat: 'toString' } }, { x: Infinity, dir: '<b>' }])
    assert.deepEqual(tidy(m), { x: 160, dir: 0, left: false, ride: 'walk', look: { skin: 0, hair: 0, shirt: 0, hat: 'none', outfit: 'plain' }, sit: false });
  assert.equal(tidy({ x: 1e9 }).x, WIDTH - EDGE); assert.equal(tidy({ x: -5 }).x, EDGE); assert.equal(tidy({ dir: -7 }).dir, -1);
  assert.equal(face({ hat: 'gladiator' }).hat, 'gladiator');
});
test('a friend walks at the speed of the ride and stops at the end of the street', () => {
  const p = { x: 500, dir: 1, ride: 'walk' };
  assert.equal(where(p, 2000), 500 + 2 * SPEED); assert.equal(where({ ...p, dir: 0 }, 9000), 500); assert.equal(where({ ...p, dir: -1, ride: 'bicycle' }, 1000), 500 - SPEED * vehicles.bicycle.speed);
  assert.equal(where(p, 1e9), WIDTH - EDGE); assert.equal(where(p, -50), 500); assert.equal(new Set(calls).size, calls.length);
});
test('nobody can walk over the gap between the two towns', () => {
  const [a, b] = towns; assert.equal(walkable(1e5, a.to - 20), a.to - EDGE); assert.equal(walkable(0, b.from + 20), b.from + EDGE); assert.equal(walkable(900, 890), 900);
});
