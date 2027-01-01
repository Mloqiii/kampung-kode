// The friend list and home visits of the server, on a real database without a network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { ASKS, HERE, sync, TABLES, visit } from '../server/src/pals.js';
import { asGame, snap, stickers, tidyHome } from '../src/game/visit.js';
import { act, newGame, TEH } from '../src/game/rules.js';
import { clean } from '../src/game/save.js';
import { icons } from '../src/draw/icons.js';

const NOW = 1e12, DAY = '2027-01-02';
function town(...nicks) {
  const d = new DatabaseSync(':memory:'), db = { rows: (q, ...v) => d.prepare(q).all(...v) };
  d.exec('CREATE TABLE players (id INTEGER PRIMARY KEY, nick TEXT NOT NULL UNIQUE COLLATE NOCASE)'); d.exec(TABLES); d.exec(TABLES); nicks.forEach((n, i) => db.rows('INSERT INTO players VALUES (?, ?)', i + 1, n));
  return { db, sync: (id, b = {}, now = NOW) => sync(db, id, b, now), visit: (id, b, day = DAY, now = NOW) => visit(db, { id }, b, now, day) };
}
const game = (x = {}) => ({ ...newGame({ seed: 4 }), home: 'kampung', things: ['cat', 'wau'], garden: [{ id: 'cili', grown: 1 }, { id: 'kangkung', grown: 1 }], caught: { naga: 1 }, ...x });
function pair() { const t = town('Ali', 'Siti', 'Bala'); t.sync(1, { ask: 'siti' }); t.sync(2, { yes: 'Ali' }); return t; }

test('nobody is a friend, or sees anything, before the other person says yes', () => {
  const t = town('Ali', 'Siti'); t.sync(2, { code: 'ABCDE', home: snap(game()) });
  let a = t.sync(1, { ask: ' SITI ' }); assert.deepEqual([a.pals, a.asked], [[], ['Siti']]); assert.match(t.visit(1, { friend: 'Siti' }).error, /only visit friends/); assert.match(t.sync(1, { ask: 'Siti' }).error, /already/);
  assert.deepEqual(t.sync(1, { yes: 'Siti' }).pals, [], 'you cannot say yes to your own question'); assert.deepEqual(t.sync(2).asks, ['Ali']);
  t.sync(2, { yes: 'Ali', code: 'ABCDE' }); a = t.sync(1); assert.deepEqual([a.pals[0].nick, a.pals[0].on, a.pals[0].code, a.asked], ['Siti', true, 'ABCDE', []]);
  assert.match(t.sync(1, { ask: 'Nobody1' }).error, /Nobody has/); assert.match(t.sync(1, { ask: 'Ali' }).error, /you/); assert.match(t.sync(1, { ask: { a: 1 } }).error, /Nobody has/);
});
test('a no stays a no, without telling, and only the other side can change it', () => {
  const t = town('Ali', 'Siti'); t.sync(1, { ask: 'Siti' }); t.sync(2, { no: 'Ali' }); assert.deepEqual(t.sync(2).asks, []); assert.deepEqual(t.sync(1).asked, ['Siti'], 'looks like no answer yet');
  t.sync(1, { drop: 'Siti' }); assert.deepEqual(t.sync(1).asked, []); t.sync(1, { ask: 'Siti' }); assert.deepEqual(t.sync(2).asks, [], 'asking again does not help'); t.sync(2, { ask: 'Ali' }); assert.equal(t.sync(1).pals.length, 1);
  t.sync(1, { drop: 'Siti' }); assert.deepEqual([t.sync(1).pals, t.sync(2).pals], [[], []]); assert.match(t.visit(2, { friend: 'Ali' }).error, /only/);
});
test('two people who ask each other are friends, and nobody can ask the whole town', () => {
  const t = town('Me1', ...Array.from({ length: ASKS + 1 }, (_, i) => 'P' + (100 + i))); t.sync(2, { ask: 'Me1' }); t.sync(1, { ask: 'P100' }); assert.equal(t.sync(1).pals.length, 1);
  for (let i = 1; i < ASKS; i++) assert.ok(!t.sync(1, { ask: 'P' + (100 + i) }).error); t.sync(1, { ask: 'P' + (100 + ASKS) }); assert.equal(t.sync(1).asked.length, ASKS);
});
test('friends go offline after a while or when they quit, and then the town code is hidden', () => {
  const t = pair(), see = now => { const p = t.sync(1, {}, now).pals[0]; return [p.on, p.code]; }; t.sync(2, { code: 'ABCDE' });
  assert.deepEqual(see(NOW + HERE - 1), [true, 'ABCDE']); assert.deepEqual(see(NOW + HERE + 1), [false, null]); t.sync(2, { code: 'not a code' }); assert.deepEqual(see(NOW), [true, null]); t.sync(2, { off: true, code: 'ABCDE' }); assert.deepEqual(see(NOW), [false, null]);
});
test('a visit: see the home, water one plant and leave one sticker a day', () => {
  const t = pair(); assert.equal(t.visit(1, { friend: 'Siti' }).home, null); t.sync(2, { home: snap(game()) }); t.sync(2); const v = t.visit(1, { friend: 'Siti' }); assert.deepEqual([v.home.home, v.home.things, v.watered, v.own], ['kampung', ['cat', 'wau'], false, false]);
  assert.match(t.visit(1, { friend: 'Siti', water: 'kangkung' }).error, /not here/, 'a ripe plant needs no water'); assert.match(t.visit(1, { friend: 'Siti', water: 'constructor' }).error, /not here/); assert.match(t.visit(1, { friend: 'Siti', sticker: 'you are ugly' }).error, /not here/);
  assert.equal(t.visit(1, { friend: 'Siti', water: 'cili' }).watered, true); assert.match(t.visit(1, { friend: 'Siti', water: 'cili' }).error, /tomorrow/); assert.equal(t.visit(1, { friend: 'Siti', sticker: 'bagus' }).book[0].nick, 'Ali'); assert.match(t.visit(1, { friend: 'Siti', sticker: 'sun' }).error, /tomorrow/);
  for (let i = 10; i < 50; i++) t.visit(1, { friend: 'Siti', sticker: 'sun' }, '2027-02-' + i); assert.equal(t.visit(2, { friend: 'Siti' }).book.length, 30); assert.match(t.visit(2, { friend: 'Siti', sticker: 'sun' }).error, /own/); assert.match(t.visit(3, { friend: 'Siti' }).error, /only/);
  const notes = t.sync(2, { since: 0 }).notes; assert.deepEqual([notes[0].kind, notes[0].guest], ['water', 'Ali']); assert.ok(!t.sync(2, { since: notes[0].id }).notes.some(n => n.kind === 'water'));
});
test('a watered plant grows one step, and every visit counts once', () => {
  const note = (id, x) => ({ type: 'visited', note: { id, guest: 'Ali', kind: 'water', what: 'cili', ...x } }); let r = act(game(), note(7)); assert.equal(r.state.garden[0].grown, 2); assert.ok(r.news.some(n => n.type === 'watered' && n.name === 'Chilli'));
  assert.equal(act(r.state, note(7)).news.length, 0); r = act(r.state, note(8)); assert.equal(r.state.garden[0].grown, 2, 'never more than ripe'); assert.equal(act(r.state, note(9, { kind: 'sticker', what: 'sun' })).state.guest, 9); assert.equal(act(game(), { type: 'visited', note: null }).state.guest, 0);
  assert.equal(clean(JSON.parse(JSON.stringify(r.state))).guest, 8);
});
test('teh tarik: the host pays for everybody, and the energy comes once between two jobs', () => {
  let s = { ...newGame(), money: 50, energy: 40, day: 1 }; s = act(s, { type: 'treat', guests: 2 }).state; assert.equal(s.money, 50 - 6 + 25, 'three glasses, and a gift for the first time'); assert.equal(s.energy, 40 + TEH); s = act(s, { type: 'treated', from: 'Ali' }).state; assert.equal(s.energy, 40 + TEH);
  assert.equal(act(clean(JSON.parse(JSON.stringify(s))), { type: 'treated' }).state.energy, 40 + TEH); s.stats.jobs++; assert.equal(act(s, { type: 'treated' }).state.energy, 40 + 2 * TEH);
  for (const guests of [0, 8, 1.5, '2']) assert.throws(() => act(s, { type: 'treat', guests }), /table/); assert.throws(() => act({ ...s, money: 1 }, { type: 'treat', guests: 1 }), /more/);
});
test('a strange home becomes a normal one, and every sticker has a picture', () => {
  assert.equal(tidyHome(null), null); const h = tidyHome({ look: 3, home: '__proto__', things: ['cat', 'cat', 'bomb', {}], garden: [{ id: 'toString' }, { id: 'cili', grown: 1e9 }, null], caught: 'x', badges: -3, rank: 99, xp: 'a' });
  assert.deepEqual([h.home, h.things, h.garden, h.caught, h.badges, h.xp], ['room', ['cat'], [null, { id: 'cili', grown: 2 }, null], [], 0, 0]); assert.equal(asGame(h).level, 1); assert.deepEqual(tidyHome(JSON.parse(JSON.stringify(snap(game())))), tidyHome(snap(game())));
  for (const [icon] of Object.values(stickers)) assert.ok(icons[icon], icon);
});
