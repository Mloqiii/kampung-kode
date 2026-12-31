// Duel questions must be fair (our own answer passes, an empty one does not) and the referee must follow the rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import initSqlJs from 'sql.js';
import ts from 'typescript';
import JSCPP from 'JSCPP';
import { loadPyodide } from 'pyodide';
import { LuaFactory } from 'wasmoon';
import { JSDOM } from 'jsdom';
import { build, idsFor, skills } from '../server/src/bank/index.js';
import { choices } from '../server/src/bank/choices.js';
import { logic, logical } from '../server/src/bank/logic.js';
import { dice } from '../server/src/bank/dice.js';
import { answer, canStart, giveUp, gone, GRACE, hasPlace, join, leave, newDuel, playerOf, READ, SECTIONS, start, tick, view, wakeAt } from '../server/src/duel.js';
import { runCode } from '../src/engines/check.js';
import { callPython } from '../src/engines/python.js';
import { callJs } from '../src/engines/js.js';
import { callLua } from '../src/engines/lua.js';
import { callC } from '../src/engines/c.js';
import { java } from './real-java.js';
import { callTyped, compileTs } from '../src/engines/ts.js';
import { runSql } from '../src/engines/sql.js';
import { pieces } from '../src/engines/regex.js';
import { testOf, webGoals, wrap } from '../src/engines/web.js';
import { makeMachine, run } from '../src/engines/shell.js';
import { act, canEmote, newGame } from '../src/game/rules.js';
import { emotes } from '../src/game/content.js';
import { effects } from '../src/sound/sound.js';
import { load } from '../src/game/save.js';
import { unpack } from '../src/game/arrive.js';
import { mayPaste, remember } from '../src/ui/nopaste.js';

const SQL = await initSqlJs(), lib = new URL('../node_modules/typescript/lib/', import.meta.url);
const make = compileTs(ts, Object.fromEntries(fs.readdirSync(lib).filter(f => /^lib\.(es5|decorators|es201[5-9])/.test(f)).map(f => [f, fs.readFileSync(new URL(f, lib), 'utf8')])));
const call = { java, ts: (c, g, t) => callTyped(callJs, make(c, g, t))(c, g, t), c: callC(JSCPP), python: callPython(await loadPyodide({ jsglobals: {} })), js: callJs, lua: callLua(new LuaFactory()) };
const out = async (skill, code, given = {}) => { const r = await runCode(call[skill], { skill, runs: [{ given }] }, code); assert.ok(!r.err, `${skill}\n${code}\n${r.err}`); return r.out; };
const SEEDS = [1, 77, 4242, 99991, 3000000019];

async function work(skill, show, code) { // the same as the desk in the browser does
  if (call[skill]) { const a = []; for (const g of show.given) a.push(await out(skill, code, g)); return a; }
  if (skill === 'sql') return show.sets.map(s => runSql(SQL, s, code).result?.rows ?? null);
  if (skill === 'regex') return pieces(code, [...show.lines.map(l => l[0]), ...show.more]);
  if (skill === 'web') return webGoals({ goals: show.goals.map(([t, g]) => [t, testOf(g)]) }, new JSDOM(wrap(code)).window);
  return code.split('\n');
}
for (const skill of skills) test(`${skill}: every scenario can be solved`, async () => {
  assert.ok(idsFor(1, skill).length >= 5);
  for (const id of idsFor(1, skill)) for (const seed of SEEDS) {
    const q = build(1, id, seed), sent = JSON.parse(JSON.stringify(q.show)), r = q.check(JSON.parse(JSON.stringify(await work(skill, sent, q.solution))));
    assert.ok(r.ok, `${id} ${seed}: ${r.why}\n${q.solution}`); assert.ok(!JSON.stringify(sent).includes(q.solution), id);
    for (const bad of [undefined, null, 'x', {}, [], [null], Array(9).fill(''), Array(400).fill('ls')]) assert.equal(q.check(bad).ok, false, id);
  }
});
test('logic: the answers are what really comes out', async () => {
  for (const id of Object.keys(logic)) for (const seed of SEEDS) {
    const q = logical(id, dice(seed)), x = q.raw, { skill } = logic[id]; assert.equal(q.check(` ${q.right.toUpperCase()} `).ok, true, id); for (const bad of ['', undefined, null, {}, q.right + 'x']) assert.equal(q.check(bad).ok, false, id); assert.ok(!('right' in q.show || 'a' in q.show));
    if (call[skill]) assert.equal((await out(skill, x.code)).trim(), q.right, x.code);
    if (x.sql) { const { rows } = runSql(SQL, x.sql[0], x.sql[1]).result ?? { rows: [] }; assert.equal(String(x.rows ? rows.length : rows[0][0]), q.right, x.code); }
    if (x.run) { const m = makeMachine({ files: { [x.run[0]]: x.run[1].join('\n') + '\n' } }); assert.equal(run(m, x.run[2]).out.trim(), q.right, x.code); }
    if (x.re) assert.equal(String((x.re[1].match(new RegExp(x.re[0], 'g')) ?? []).length), q.right);
    if (x.first) assert.equal(x.first[1].match(x.first[0])[0], q.right);
  }
});
test('multiple choice: four different answers, one is right, no question twice', () => {
  const all = Object.entries(choices); assert.equal(new Set(all.map(([, q]) => q[2] + q[0])).size, all.length); assert.ok(all.length > 200);
  for (const [id, q] of all) { assert.equal(new Set([q[3], ...q[4]]).size, 4, q[2]); const b = build(0, id, 5); assert.ok(b.show.options.includes(b.right)); assert.equal(b.check(b.right).ok, true); assert.equal(b.check(q[4][0]).ok, false); }
  for (const s of skills) assert.ok(idsFor(0, s).length >= 20 && idsFor(2, s).length >= 15, s); // more than three duels without the same question
});

const T = 1e6, pair = (ids = [1, 2]) => { const s = newDuel('ABCDE'); for (const id of ids) assert.equal(join(s, { id, name: 'P' + id, look: {}, known: ['sql', id === 1 ? 'c' : 'lua'] }), null); return s; };
const begin = ids => { const s = pair(ids); let n = 1; for (const p of s.players) p.ready = true; assert.ok(canStart(s)); start(s, 'sql', SECTIONS.map((x, k) => idsFor(k, 'sql').slice(0, x.count)), () => n++, T); tick(s, T + READ); assert.equal(s.phase, 'play'); return s; };
const right = (s, id, n) => { const q = playerOf(s, id).qs[s.section][n]; return build(s.section, q.id, q.seed).right; };
const all = (s, id, now, good) => { const k = s.section; for (let n = 0; n < SECTIONS[k].count; n++) answer(s, id, k, n, n < good ? right(s, id, n) : 'wrong', now); };

test('a duel from start to end: points, time and who wins', () => {
  const s = begin(); let now = T + READ + 1000; all(s, 1, now, 5); assert.equal(playerOf(s, 1).score, 50); assert.equal(s.phase, 'play'); assert.equal(answer(s, 1, 0, 0, right(s, 1, 0), now), null, 'no second try');
  all(s, 2, now + 5000, 3); assert.deepEqual([s.phase, s.section], ['intro', 1]); assert.equal(answer(s, 2, 1, 0, [], now), null, 'not before it starts');
  tick(s, wakeAt(s)); assert.equal(s.phase, 'play'); now = s.began; assert.equal(answer(s, 2, 1, 0, [], now + 1).ok, false); const q = build(1, s.players[1].qs[1][0].id, s.players[1].qs[1][0].seed);
  assert.equal(answer(s, 2, 1, 0, q.show.sets.map(x => runSql(SQL, x, q.solution).result.rows), now + 9000).ok, true, 'a scenario may be tried again'); giveUp(s, 1, now + 10000); assert.equal(s.section, 2);
  tick(s, wakeAt(s)); all(s, 1, s.began + 1000, 3); tick(s, s.until); assert.equal(s.phase, 'over'); assert.deepEqual(s.players.map(p => p.score), [110, 90]); assert.deepEqual([s.result.winner, s.result.why], [1, 'points']); assert.equal(s.players[0].ms, 1000 + 300000 + 1000);
  const v = view(s, 2, 0); assert.equal(v.result.won, false); assert.equal(v.review[0].length, 5);
});
test('the same points: the faster one wins, and nobody wins an exact draw', () => {
  for (const [late, want] of [[3000, 1], [0, null]]) { const s = begin(); for (let k = 0; k < 3; k++) { if (s.phase === 'intro') tick(s, s.until); if (k === 1) { giveUp(s, 1, s.began + 5); giveUp(s, 2, s.began + 5); continue; } const at = s.began + 1000; all(s, 1, at, 1); all(s, 2, at + late, 1); } assert.equal(s.result.winner, want); assert.equal(s.result.why, want ? 'time' : 'draw'); }
});
test('what a player may see: no answers and no questions of the other', () => {
  const s = begin(), v = JSON.stringify(view(s, 1, T)); for (const w of ['seed', '"why"', 'right', 'solution', '"qs"']) assert.ok(!v.includes(w), w); assert.equal(answer(s, 1, 1, 0, [], T + READ + 1), null, 'only the open part'); assert.equal(answer(s, 1, 0, 9, 'x', T + READ + 1), null); assert.equal(answer(s, 1, 0, '__proto__', 'x', T + READ + 1), null); assert.equal(answer(s, 9, 0, 0, 'x', T + READ + 1), null);
  assert.equal(answer(s, 1, 0, 0, right(s, 1, 0), s.until), null, 'too late');
});
test('lost connections: half a minute to come back', () => {
  let s = begin(); gone(s, 2, T + 6000); assert.equal(wakeAt(s), T + 6000 + GRACE); assert.equal(join(s, { id: 2, name: 'P2', look: {}, known: [] }), null); tick(s, T + 6000 + GRACE); assert.equal(s.phase, 'play');
  gone(s, 2, T + 8000); tick(s, T + 8000 + GRACE); assert.deepEqual([s.result.winner, s.result.why], [1, 'left']);
  s = begin(); gone(s, 1, T + 6000); gone(s, 2, T + 9000); tick(s, T + 6000 + GRACE); assert.equal(s.phase, 'play', 'the other one may still come back'); tick(s, wakeAt(s)); assert.deepEqual([s.result.winner, s.result.why], [null, 'empty']);
  s = begin(); leave(s, 1, T); assert.deepEqual([s.phase, s.result.winner, s.result.why], ['over', 2, 'left']); assert.match(join(begin(), { id: 3, known: [] }), /started/);
});
test('a room: ready, nothing in common, and somebody new', () => {
  const s = pair(); for (const p of s.players) p.ready = true; s.players[1].known = ['lua']; assert.equal(canStart(s), false); leave(s, 2, T); assert.equal(s.players.length, 1); assert.equal(join(s, { id: 3, name: 'P3', known: ['sql'] }), null);
  gone(s, 3, T); assert.equal(join(s, { id: 4, name: 'P4', known: ['sql'] }), null); assert.deepEqual(s.players.map(p => p.id), [1, 4]);
});
test('three players: everybody must be ready, and the best of three wins', () => {
  const three = pair([1, 2, 3]); assert.equal(hasPlace(three), true); for (const p of three.players.slice(1)) p.ready = true; assert.equal(canStart(three), false); three.players[0].ready = true; assert.equal(canStart(three), true);
  const s = begin([1, 2, 3]); all(s, 1, s.began + 1000, 2); all(s, 2, s.began + 2000, 4); assert.equal(s.phase, 'play', 'the third is still working'); all(s, 3, s.began + 3000, 4); assert.equal(s.section, 1);
  tick(s, s.until); for (const id of [1, 2, 3]) giveUp(s, id, s.began + 5); tick(s, s.until); for (const id of [1, 2, 3]) all(s, id, s.began + 1000, 0);
  assert.deepEqual([s.phase, s.result.winner, s.result.why], ['over', 2, 'time']); assert.deepEqual(s.result.table.map(p => p.id), [2, 3, 1]);
  leave(s, 1, 0); assert.equal(s.players.length, 3, 'the result stays'); assert.equal(join(s, { id: 4, name: 'P4', known: ['sql'] }), null); assert.equal(s.phase, 'over'); assert.deepEqual(s.players.map(p => p.id), [2, 3, 4]);
  assert.equal(view(s, 4, 0).result.won, false); assert.ok(view(s, 4, 0).review.flat().every(q => q.a === undefined && q.ok === undefined)); for (const p of s.players) p.ready = true; assert.ok(canStart(s));
});
test('four players: a fifth can only watch, and the duel goes on until one is left', () => {
  const ids = [1, 2, 3, 4], full = pair(ids); assert.equal(hasPlace(full), false); assert.match(join(full, { id: 5, known: ['sql'] }), /full/); assert.deepEqual(view(full, 4, 0).foes.map(p => p.name), ['P1', 'P2', 'P3']);
  const s = begin(ids); for (const id of [1, 2, 3]) all(s, id, s.began + 1000, id); assert.equal(s.phase, 'play', 'the fourth is still working'); all(s, 4, s.began + 1000, 5); assert.equal(s.section, 1);
  leave(s, 4, T); leave(s, 1, T); assert.equal(s.phase, 'intro'); assert.deepEqual(view(s, null, 0).foes.map(p => p.out), [true, false, false, true]); leave(s, 3, T); assert.deepEqual([s.result.winner, s.result.why], [2, 'left']); assert.deepEqual(s.result.table.map(p => p.id), [2, 4, 3, 1]);
});
test('three players: one leaves and the others play on', () => {
  let s = begin([1, 2, 3]); all(s, 1, s.began + 1000, 5); all(s, 2, s.began + 1000, 1); leave(s, 3, s.began + 2000); assert.deepEqual([s.phase, s.section], ['intro', 1], 'nobody waits for who left'); assert.match(join(s, { id: 3, known: ['sql'] }), /started/);
  tick(s, s.until); assert.equal(playerOf(s, 3).ended, true); leave(s, 1, s.began); assert.deepEqual([s.result.winner, s.result.why], [2, 'left']); assert.equal(s.result.table[0].id, 2, 'who stayed is first, also with fewer points');
  s = begin([1, 2, 3]); const t = s.began; gone(s, 1, t); gone(s, 2, t + 5000); assert.equal(wakeAt(s), t + GRACE); tick(s, t + GRACE); assert.deepEqual([s.phase, playerOf(s, 1).out], ['play', true]); join(s, { id: 2, name: 'P2' }); tick(s, t + 5000 + GRACE); assert.equal(s.phase, 'play');
  gone(s, 2, t + 40000); gone(s, 3, t + 41000); tick(s, t + 40000 + GRACE); assert.equal(s.phase, 'play'); tick(s, wakeAt(s)); assert.equal(s.result.why, 'empty');
});
test('who watches sees points and no questions until the end', () => {
  const s = begin([1, 2, 3]); all(s, 1, s.began + 1000, 5); const v = view(s, null, s.began); assert.equal(v.watching, true); assert.equal(v.me, null); assert.deepEqual(v.foes.map(p => [p.score, p.done]), [[50, 5], [0, 0], [0, 0]]);
  const text = JSON.stringify(v); assert.ok(!('items' in v) && !('review' in v)); for (const p of s.players) for (const q of p.qs.flat()) assert.ok(!text.includes(q.id) , q.id); assert.ok(!/"(seed|a|q|qs|id)":/.test(text));
  leave(s, 2, 0); leave(s, 3, 0); const end = view(s, null, 0); assert.equal(end.result.won, false); assert.equal(end.review[0].length, 5); assert.ok(end.review.flat().every(q => q.a === undefined && q.right !== undefined));
});
test('prizes: paid once, only real items, kept in the save', () => {
  const s = newGame({ name: 'A' }), prize = { id: 7, money: 150, xp: 60, item: 'gladiator' }, { state: a, news } = act(s, { type: 'duelPrize', prize }), gifts = news.reduce((t, x) => t + (x.gift ?? 0), 0);
  assert.equal(a.money, s.money + 150 + gifts); assert.equal(a.xp, s.xp + 60); assert.ok(a.hats.includes('gladiator')); const b = act(a, { type: 'duelPrize', prize }).state; assert.equal(b.money, a.money);
  const c = act(a, { type: 'duelPrize', prize: { id: 8, money: 0, xp: 0, item: 'crown' } }).state; assert.deepEqual(c.hats, a.hats); for (const bad of [null, {}, { id: 9, money: 1e9, xp: 0 }, { id: 9, money: -5, xp: 0 }]) assert.throws(() => act(s, { type: 'duelPrize', prize: bad }));
  for (const [kind, id] of [['hat', 'gladiator'], ['outfit', 'champion'], ['thing', 'cup'], ['emote', 'keris']]) assert.throws(() => act({ ...a, money: 1e6, hats: ['none'] }, { type: 'buy', kind, id }), /colosseum|room|house/i);
  assert.deepEqual(load({ getItem: () => JSON.stringify(a) }).prizes, [7]);
});
test('emotes: 13 free, 4 to buy, 3 to win, and they stay in the save', () => {
  const s = { ...newGame({ name: 'A' }), money: 500 }, ids = Object.keys(emotes), count = f => ids.filter(id => f(emotes[id])).length; assert.deepEqual([count(e => e.free), count(e => e.price), count(e => e.won)], [13, 4, 3]); for (const id of ids) assert.ok(effects.includes(emotes[id].sound), id);
  assert.ok(canEmote(s, 'wave')); assert.equal(canEmote(s, 'sepak'), false); assert.equal(canEmote(s, 'toString'), false); const a = act(s, { type: 'buy', kind: 'emote', id: 'sepak' }).state; assert.equal(a.money, 380); assert.ok(canEmote(a, 'sepak'));
  for (const id of ['wave', 'sepak', 'petir', 'duit', 'x']) assert.throws(() => act(a, { type: 'buy', kind: 'emote', id })); const b = act(a, { type: 'duelPrize', prize: { id: 4, money: 0, xp: 0, item: 'harimau' } }).state;
  assert.deepEqual(load({ getItem: () => JSON.stringify(b) }).emotes, ['sepak', 'harimau']); const { emotes: _, ...old } = s; assert.deepEqual(load({ getItem: () => JSON.stringify({ ...old, emotes: undefined }) }).emotes, []); assert.throws(() => act(b, { type: 'use', kind: 'emote', id: 'sepak' }));
});
test('pasting: my own text yes, text from outside no', () => { assert.equal(mayPaste('print(1)'), false); remember('for x in a:\n  y'); assert.equal(mayPaste('for x in a:\r\n  y\r\n'), true); assert.equal(mayPaste('something else'), false); assert.equal(mayPaste(''), false); remember(''); assert.equal(mayPaste('for x in a:\n  y'), true); });
test('moving from the old address: a real game comes along, anything else does not', () => {
  const s = { ...newGame({ name: 'Mei' }), money: 777 }, got = unpack({ save: JSON.stringify(s), duel: '{"nick":"Mei","secret":"AB","x":1}', volume: 'broken' }), k = 'kampung-kode-save';
  assert.equal(JSON.parse(got[k]).money, 777); assert.deepEqual(JSON.parse(got[k + '-duel']), { nick: 'Mei', secret: 'AB' }); assert.equal(got[k + '-volume'], undefined);
  for (const bad of [null, {}, { save: 'x' }, { save: 'null' }, { save: '5' }]) assert.equal(unpack(bad), null);
});
