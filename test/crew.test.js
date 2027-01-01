// Team projects, boss raids and the weekly tournament: the rules of the server, played without a network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from '../server/src/bank/index.js';
import { GRACE, newCrew } from '../server/src/crew.js';
import { team } from '../server/src/team.js';
import { HP, INTRO, PUZZLE, raid, TEAM, TIME } from '../server/src/raid.js';
import * as cup from '../server/src/cup.js';
import { projects } from '../src/jobs/projects.js';

const dice = (n = 7) => () => (n = Math.imul(n, 1103515245) + 12345 >>> 0); // the same "random" numbers each time
const room = (kind, rules, n) => { const s = newCrew(kind, 'ABCDE'); for (let id = 1; id <= n; id++) assert.equal(rules.join(s, { id, name: 'P' + id, look: {}, known: ['sql', 'git'] }), null); return s; };

test('a team builds together: one part each, later parts wait, and everybody is paid for their work', () => {
  const s = room('team', team, 3), act = (id, m, now = 1000) => team.act(s, id, m, now), all = projects.kopitiam.parts;
  assert.equal(act(1, { t: 'pick', project: '__proto__' }), false); act(1, { t: 'pick', project: 'kopitiam' }); for (const id of [1, 2]) act(id, { t: 'ready', on: true }); assert.equal(s.phase, 'lobby'); act(3, { t: 'ready', on: true }); assert.equal(s.phase, 'build');
  act(1, { t: 'take', part: 'header' }); assert.equal(act(2, { t: 'take', part: 'header' }), false); assert.equal(act(2, { t: 'take', part: 'style' }), false, 'step 2 waits'); assert.equal(act(2, { t: 'take', part: 'constructor' }), false);
  act(1, { t: 'take', part: 'menu' }); assert.equal(s.parts.header.by, null, 'one part at a time'); act(1, { t: 'drop', text: '<ul>' }); assert.equal(team.view(s, 2).parts.find(p => p.id === 'menu').draft, '<ul>');
  act(3, { t: 'take', part: 'total' }); team.gone(s, 3, 2000); assert.equal(team.wakeAt(s), 2000 + GRACE); team.tick(s, 2000 + GRACE); assert.equal(s.parts.total.by, null, 'a lost friend gives the part back'); assert.equal(team.wakeAt(s), Infinity);
  assert.equal(act(1, { t: 'done', part: 'menu', text: 'x' }), false, 'only your own part'); assert.equal(team.join(s, { id: 4, name: 'P4' }), null, 'a friend may come later'); assert.match(team.join(s, { id: 5, name: 'P5' }), /full/);
  all.forEach((p, i) => { const id = i % 2 + 1; assert.ok(act(id, { t: 'take', part: p.id })); assert.equal(act(id, { t: 'done', part: p.id, text: ' ' }), false); assert.ok(act(id, { t: 'done', part: p.id, text: 'code ' + p.id }, 9000)); });
  assert.equal(s.phase, 'over'); assert.equal(s.took, 8000); assert.deepEqual(team.prizes(s).map(p => [p.id, p.money]), [[1, 300], [2, 300]]); assert.equal(team.view(s, 1).parts.find(p => p.id === 'form').text, 'code form');
  act(1, { t: 'pick', project: 'bus' }); assert.equal(s.phase, 'lobby');
});

function fight(n) { const s = room('raid', raid, n), seed = dice(); for (let id = 1; id <= n; id++) raid.act(s, id, { t: 'ready', on: true }, 0, seed); assert.equal(s.phase, 'intro'); raid.tick(s, INTRO, seed); assert.equal(s.phase, 'fight'); return { s, seed, now: INTRO }; }
const reply = (f, id, good, now = f.now += TEAM + 1) => { const p = f.s.players.find(x => x.id === id); if (!p.q) raid.act(f.s, id, { t: 'next' }, now, f.seed); const q = p.q, b = build(q.section, q.id, q.seed); return raid.act(f.s, id, { t: 'answer', n: q.n, a: good ? b.right : 'zzz' }, now, f.seed); };
test('a raid: hits, hitting together, the shield and the end', () => {
  const f = fight(2), { s } = f; assert.equal(s.hp, 2 * HP); assert.ok(!('right' in raid.view(s, 1, f.now).q), 'the answer is not sent');
  assert.ok(reply(f, 1, true).ok); assert.equal(s.hp, 2 * HP - 1); reply(f, 2, true, f.now + 100); assert.equal(s.hp, 2 * HP - 3, 'together'); reply(f, 1, false); assert.equal(s.hearts, 5);
  for (let i = 0; s.hp > HP; i++) reply(f, 1, true); assert.equal(s.shield, 2); const hp = s.hp; for (const p of s.players) if (p.q?.section !== PUZZLE) p.q = null;
  reply(f, 1, false); assert.equal(s.hearts, 5, 'puzzles cost no hearts'); reply(f, 1, true); reply(f, 2, true); assert.equal(s.shield, null); assert.equal(s.hp, hp);
  for (let i = 0; s.phase === 'fight' && i < 40; i++) reply(f, i % 2 + 1, true, f.now += 10); assert.equal(s.won, true); assert.equal(s.hp, 0); assert.ok(raid.prizes(s).every(p => p.money === 120));
});
test('a raid is lost without hearts, without time, or when everybody leaves', () => {
  let f = fight(2); for (let i = 0; i < 6; i++) reply(f, 1, false); assert.equal(f.s.won, false); assert.deepEqual(raid.prizes(f.s).map(p => p.money), [0, 0]);
  f = fight(3); assert.match(raid.join(f.s, { id: 9 }), /already started/); raid.tick(f.s, INTRO + TIME, f.seed); assert.equal(f.s.won, false);
  f = fight(2); raid.gone(f.s, 1, f.now); raid.tick(f.s, f.now + GRACE, f.seed); assert.equal(f.s.players.length, 1); assert.equal(f.s.hp, 2 * HP - HP / 2); raid.leave(f.s, 2); assert.equal(f.s.phase, 'over');
});

test('the tournament: one try, ten minutes, no second answer, and the key only comes at the end', () => {
  const seed = dice(3), ids = cup.draw('2026-12-28', seed); assert.equal(new Set(ids).size, 5); assert.notEqual(cup.skillOf('2026-12-28'), cup.skillOf('2027-01-04'));
  const r = cup.begin(ids, seed, 1000), right = n => build(cup.ITEMS[n][0], ids[n], r.qs[n].seed), v = JSON.stringify(cup.view(r, 1000)); assert.ok(!/"right"|"why"|"solution"/.test(v));
  assert.ok(cup.answer(r, 0, right(0).right, 2000).ok); assert.equal(cup.answer(r, 0, right(0).right, 2000), null); assert.equal(cup.answer(r, 1, 'zzz', 2000).ok, false); for (const n of [-1, 9, '__proto__', 1.5]) assert.equal(cup.answer(r, n, 'a', 2000), null);
  cup.answer(r, 3, right(3).right, 3000); assert.equal(cup.score(r), 30); assert.equal(cup.answer(r, 2, 'x', 1000 + cup.LIMIT + cup.LATE), null); assert.ok(cup.isLate(r, 1000 + cup.LIMIT + cup.LATE)); cup.close(r, 9e9); assert.equal(cup.timeOf(r), cup.LIMIT); assert.ok(cup.view(r, 9e9).items[0].right);
});
