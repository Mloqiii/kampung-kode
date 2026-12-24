import test from 'node:test';
import assert from 'node:assert/strict';
import { act, eventOf, energyCost, isOpen, newGame, nextRank, payFor, price } from '../src/game/rules.js';
import { achievements, events, foods, homes, things, vehicles } from '../src/game/content.js';
import { clean, KEY, load, save } from '../src/game/save.js';
import { jobs, jobById } from '../src/jobs/index.js';

const go = (s, ...as) => as.reduce((x, a) => act(x, a).state, s);
const rich = (extra = {}) => ({ ...newGame({ seed: 5 }), money: 1e6, energy: 100, ...extra });
const finish = job => ({ type: 'finishJob', job });
const onDay = want => { for (let day = 2; ; day++) { const s = rich({ day }); if (eventOf(s) === want) return s; } };

test('finishing a job pays, uses energy and leaves the old state alone', () => {
  const s = newGame(), r = act(s, finish('sql-1'));
  assert.equal(s.money, 20); assert.equal(s.done['sql-1'], undefined);
  assert.equal(r.state.money, 20 + 60 + 25); // job + first badge gift
  assert.equal(r.state.energy, 72); assert.equal(r.state.xp, 10); assert.equal(r.state.stats.earned, 85);
  assert.ok(r.news.some(n => n.type === 'badge'));
});
test('the pay lines always add up to the pay', () => {
  const s = rich({ rank: 3, fed: 2, done: { 'sql-1': 1 }, daily: { date: '2026-01-01', job: 'sql-1', done: false }, helped: { 'sql-1': { hints: 3 }, 'git-1': { hints: 3, shown: true } } });
  for (const j of jobs) { const p = payFor(s, j); assert.equal(p.lines.reduce((a, l) => a + l[1], 0), p.pay); assert.ok(p.pay > 0); }
});
test('practice, hints and shown answers pay less; the first hint is free', () => {
  const s = newGame(), pay = x => payFor(x, jobById['sql-1']).pay, h = { type: 'hint', job: 'sql-1' };
  assert.equal(pay(go(s, h)), 60); assert.equal(pay(go(s, h, h)), 54); assert.equal(pay(go(s, h, h, h)), 48);
  assert.equal(pay({ ...go(s, h, h), things: ['books'] }), 60);
  assert.throws(() => go(s, h, { type: 'showAnswer', job: 'sql-1' }), /three hints/);
  assert.equal(pay(go(s, h, h, h, { type: 'showAnswer', job: 'sql-1' })), 15);
  assert.equal(pay({ ...s, done: { 'sql-1': 1 } }), 24);
});
test('you cannot overspend, buy twice, use what you do not own, or work when tired', () => {
  const s = newGame();
  assert.throws(() => go(s, { type: 'buy', kind: 'vehicle', id: 'bicycle' }), /RM130 more/);
  assert.throws(() => go(rich(), { type: 'buy', kind: 'thing', id: 'cat' }, { type: 'buy', kind: 'thing', id: 'cat' }), /already own/);
  assert.throws(() => go(s, { type: 'use', kind: 'vehicle', id: 'sports' }), /do not own/);
  assert.throws(() => go(s, { type: 'buy', kind: 'thing', id: 'constructor' }), /Not for sale/);
  assert.throws(() => go({ ...s, energy: 3 }, finish('sql-1')), /tired/);
  assert.throws(() => go(s, finish('sql-10')), /locked/);
  assert.throws(() => go(s, { type: 'toString' }), /Unknown/);
});
test('sleep is always free and is enough to start any job, so nobody gets stuck', () => {
  const s = go({ ...newGame(), money: 0, energy: 0 }, { type: 'sleep' });
  assert.equal(s.money, 0); for (const j of jobs) assert.ok(s.energy >= energyCost(s, j));
});
test('harder jobs open after two easier ones in the same skill', () => {
  let s = rich(); assert.equal(isOpen(s, jobById['sql-4']), false);
  s = go(s, finish('sql-1'), finish('sql-2')); assert.ok(isOpen(s, jobById['sql-4'])); assert.equal(isOpen(s, jobById['git-4']), false);
});
test('events change prices and pay, and every event can happen', () => {
  for (const e of Object.keys(events)) onDay(e);
  assert.equal(price(onDay('rain'), 'food', 'mee'), 4); assert.equal(price(onDay('market'), 'thing', 'cat'), 240);
  assert.equal(payFor(onDay('git'), jobById['git-1']).pay, 90); assert.equal(payFor(onDay('git'), jobById['sql-1']).pay, 60);
  assert.throws(() => go(onDay('normal'), { type: 'eat', id: 'durian' }), /season/);
  assert.ok(go(onDay('durian'), { type: 'eat', id: 'durian' }).badges.includes('durian'));
});
test('food gives energy and a pay bonus that runs out, and never lowers energy', () => {
  let s = go(rich({ energy: 50 }), { type: 'eat', id: 'nasi' }); assert.equal(s.energy, 72); assert.equal(payFor(s, jobById['sql-1']).pay, 66);
  s = go(s, finish('sql-1'), finish('sql-2')); assert.equal(s.fed, 0);
  assert.equal(go(rich({ energy: 130 }), { type: 'eat', id: 'nasi' }).energy, 130);
});
test('daily job: double pay once, gentle streak, no trick with the clock', () => {
  const day = d => ({ type: 'visit', date: `2026-03-${String(d).padStart(2, '0')}` });
  let s = go(rich(), day(1)); const first = s.daily.job;
  assert.equal(payFor(s, jobById[first]).pay, 120);
  assert.equal(go(s, day(1)).daily.job, first); assert.equal(go(s, { type: 'visit', date: '2026-02-01' }).daily.date, '2026-03-01');
  s = go(s, finish(first)); assert.equal(s.streak.count, 1); assert.equal(payFor(s, jobById[first]).pay, 24);
  const doDay = d => { s = go({ ...s, energy: 100 }, day(d)); s = go(s, finish(s.daily.job)); };
  doDay(2); doDay(3); assert.equal(s.streak.count, 3); assert.ok(s.badges.includes('daily3'));
  doDay(5); assert.equal(s.streak.count, 3); doDay(25); assert.equal(s.streak.count, 1);
});
test('a full playthrough unlocks every job, reaches the top rank and pays for a good life', () => {
  let s = newGame({ seed: 9 });
  for (const tier of [1, 2, 3, 4]) for (const j of jobs.filter(x => x.tier === tier)) { if (s.energy < 25) s = go(s, { type: 'sleep' }); s = go(s, finish(j.id)); }
  assert.equal(nextRank(s), null); assert.ok(s.badges.includes('all'));
  assert.ok(s.stats.earned > homes.kampung.price + homes.terrace.price + vehicles.hatchback.price, `earned ${s.stats.earned}`);
  assert.ok(s.stats.earned < 40000);
});
test('every achievement can be earned', () => {
  const s = rich({ energy: 100 });
  Object.assign(s, { done: Object.fromEntries(jobs.map(j => [j.id, 1])), rank: 5, homes: Object.keys(homes), vehicles: Object.keys(vehicles), things: Object.keys(things), eaten: Object.fromEntries(Object.keys(foods).map(f => [f, 1])) });
  for (const k of Object.keys(s.stats)) s.stats[k] = 1e5;
  assert.equal(go(s, { type: 'sleep' }).badges.length, achievements.length);
});

const box = () => { const d = new Map(); return { getItem: k => d.get(k) ?? null, setItem: (k, v) => d.set(k, v) }; };
test('saving and loading gives back exactly the same game', () => {
  const b = box(); assert.equal(load(b), null);
  const s = go(rich(), { type: 'visit', date: '2026-01-01' }, { type: 'hint', job: 'git-1' }, { type: 'failTry', job: 'git-1' }, finish('sql-1'), { type: 'buy', kind: 'home', id: 'terrace' }, { type: 'buy', kind: 'vehicle', id: 'sports' }, { type: 'buy', kind: 'thing', id: 'coffee' }, { type: 'eat', id: 'teh' }, { type: 'sleep' });
  assert.ok(save(b, s)); assert.deepEqual(load(b), s);
  assert.equal(save({ setItem() { throw new Error('full'); } }, s), false);
});
test('damaged saves are kept aside, and strange values are cleaned', () => {
  const b = box(); b.setItem(KEY, '{oops'); assert.equal(load(b), null); assert.equal(b.getItem(KEY + '-broken'), '{oops');
  for (const bad of [null, 5, [], { version: 99 }]) assert.throws(() => clean(bad));
  const s = clean({ version: 1, name: '<b>'.repeat(20), money: -5, energy: NaN, day: 0, home: 'bungalow', things: ['cat', 'cat', 'nope', '__proto__'], done: { 'sql-1': 2, evil: 1 }, look: { hair: 99 }, stats: null });
  assert.equal(s.money, 0); assert.equal(s.energy, 80); assert.equal(s.home, 'room'); assert.deepEqual(s.things, ['cat']); assert.deepEqual(s.done, { 'sql-1': 2 }); assert.equal(s.name.length, 16); assert.equal(s.look.hair, 4);
  assert.doesNotThrow(() => go(s, { type: 'sleep' }));
});
