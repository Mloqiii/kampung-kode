import test from 'node:test';
import assert from 'node:assert/strict';
import { act, canTalk, digSpot, points, sellPrice, towerPay, heartsOf, prizeFor, eventOf, energyCost, isOpen, newGame, nextRank, payFor, price } from '../src/game/rules.js';
import { achievements, crops, dishes, events, finds, fish, levelAt, levelOf, monsters, shops, SIZE, STEPS, talents, foods, friends, games, hats, homes, items, outfits, quests, things, vehicles } from '../src/game/content.js';
import { clean, KEY, load, save } from '../src/game/save.js';
import { jobs, jobById } from '../src/jobs/index.js';
import { data } from '../src/jobs/data.js';
import { mystery, suspects, THIEF } from '../src/jobs/mystery.js';
import { stories, storyJobs, storyOf } from '../src/jobs/stories.js';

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
  for (const tier of [1, 2, 3, 4, 5]) for (const j of jobs.filter(x => x.tier === tier)) { if (s.energy < 30) s = go(s, { type: 'sleep' }); s = go(s, finish(j.id)); }
  assert.equal(nextRank(s), null); assert.ok(s.badges.includes('all'));
  assert.ok(s.stats.earned > homes.kampung.price + homes.terrace.price + vehicles.hatchback.price, `earned ${s.stats.earned}`);
  assert.ok(s.stats.earned < 120000);
});
test('every achievement can be earned', () => {
  const s = rich({ energy: 100 });
  Object.assign(s, { done: Object.fromEntries([...jobs, ...mystery, ...data, ...storyJobs].map(j => [j.id, 1])), solved: ['wau'], rank: 5, homes: Object.keys(homes), vehicles: Object.keys(vehicles), things: Object.keys(things), eaten: Object.fromEntries(Object.keys(foods).map(f => [f, 4])), rank: 9, day: 140, xp: 5000, tower: monsters.length, talents: { pro: STEPS }, shops: Object.fromEntries(Object.keys(shops).map(k => [k, SIZE])), cooked: Object.fromEntries(Object.keys(dishes).map(k => [k, 4])), found: Object.fromEntries(Object.keys(finds).map(k => [k, 4])), hats: Object.keys(hats), outfits: Object.keys(outfits),
    caught: Object.fromEntries(Object.keys(fish).map(f => [f, 9])), grown: Object.fromEntries(Object.keys(crops).map(f => [f, 19])), friends: Object.fromEntries(Object.keys(friends).map(f => [f, 30])), best: Object.fromEntries(Object.keys(games).map(g => [g, 500])) });
  for (const k of Object.keys(s.stats)) s.stats[k] = 1e5;
  const got = go(s, { type: 'sleep' }).badges; assert.deepEqual(achievements.filter(a => !got.includes(a.id)).map(a => a.id), []);
});

test('the mystery opens one clue at a time, and only the right name closes the case', () => {
  let s = rich(); const name = who => ({ type: 'accuse', who });
  assert.throws(() => go(s, finish('wau-2')), /locked/); assert.throws(() => go(s, name(THIEF)), /every clue/);
  for (const j of mystery) { s = go({ ...s, energy: 100 }, finish(j.id)); }
  assert.equal(isOpen(s, jobById['sql-4']), false); // clues are not office jobs
  for (const who of Object.keys(suspects)) if (who !== THIEF) assert.throws(() => go(s, name(who)), new RegExp(suspects[who].name));
  const end = go(s, name(THIEF)); assert.ok(end.hats.includes('detective') && end.badges.includes('wau') && end.money > s.money);
  assert.throws(() => go(end, name(THIEF)), /closed/); assert.deepEqual(clean(JSON.parse(JSON.stringify(end))).solved, ['wau']);
  assert.throws(() => go(s, { type: 'buy', kind: 'hat', id: 'detective' }), /solving/);
});
test('personal stories open with friendship, one chapter at a time, and end with a gift', () => {
  const [a, b, c] = storyOf('mei'); let s = rich(); assert.throws(() => go(s, finish(a.id)), /locked/);
  s = rich({ friends: { mei: 5 } }); assert.equal(isOpen(s, b), false); s = go(s, finish(a.id)); assert.equal(s.friends.mei, 8); assert.ok(isOpen(s, b)); s = go({ ...s, energy: 100 }, finish(b.id)); assert.equal(isOpen(s, c), false, 'two hearts'); assert.equal(s.friends.mei, 11);
  s = { ...s, energy: 100, friends: { mei: 14 } }; const r = act(s, finish(c.id)), end = r.news.find(n => n.type === 'tale'); assert.equal(end.end, stories.mei.end); assert.ok(r.state.money >= s.money + end.gift + 300); assert.ok(r.state.badges.includes('tale1'));
  assert.ok(!act({ ...r.state, energy: 100 }, finish(c.id)).news.some(n => n.type === 'tale'), 'only the first time'); assert.ok(clean(JSON.parse(JSON.stringify(r.state))).done[c.id]); assert.equal(isOpen(r.state, jobById['web-4']), false, 'not an office job');
});
test('data jobs open level by level and stay out of the office', () => {
  let s = rich({ energy: 100 }); assert.ok(isOpen(s, data[0])); assert.equal(isOpen(s, data[4]), false); assert.throws(() => go(s, finish(data[4].id)), /locked/);
  s = go(s, finish(data[0].id)); s = go({ ...s, energy: 100 }, finish(data[1].id)); assert.ok(isOpen(s, data[4])); assert.equal(isOpen(s, jobById['sql-4']), false); assert.ok(clean(JSON.parse(JSON.stringify(s))).done[data[0].id]);
});
test('prizes from playing with friends are counted, and their hats are not for sale', () => {
  const s = go(rich(), { type: 'duelPrize', prize: { id: 1, won: 1, money: 100, xp: 20, kind: 'team', item: 'hardhat' } });
  assert.ok(s.hats.includes('hardhat')); assert.equal(s.stats.teams, 1); for (const id of ['hardhat', 'horns', 'star']) assert.throws(() => go(rich(), { type: 'buy', kind: 'hat', id }), /cannot buy/);
});
test('promotion needs any four skills, not every skill', () => {
  let s = rich({ xp: 45 }); for (const j of ['web-1', 'lua-1', 'js-1']) s = go(s, finish(j)); assert.equal(s.rank, 0);
  assert.equal(go(s, finish('git-1')).rank, 1);
});
test('jobs earn tickets and a hot streak; a shown answer ends the streak', () => {
  let s = go(rich({ quests: [{ id: 'chat', from: 0, done: false }] }), finish('sql-1'), finish('git-1'), finish('lin-1')); assert.equal(s.tickets, 8); assert.equal(s.combo, 3);
  assert.equal(payFor(s, jobById['py-1']).pay, 66);
  s = go({ ...s, tickets: 12 }, { type: 'hint', job: 'py-1' }, { type: 'hint', job: 'py-1' }, { type: 'hint', job: 'py-1' }, { type: 'showAnswer', job: 'py-1' }, finish('py-1')); assert.equal(s.combo, 0); assert.equal(s.tickets, 12);
});
test('plants grow when you work, not when you sleep', () => {
  let s = go(rich(), { type: 'plant', plot: 2, id: 'cili' }); assert.equal(s.money, 1e6 - 12);
  assert.throws(() => go(s, { type: 'plant', plot: 2, id: 'cili' }), /already/); assert.throws(() => go(s, { type: 'plant', plot: 4, id: 'cili' }), /no garden bed/); assert.throws(() => go(s, { type: 'plant', plot: -1, id: 'cili' }), /no garden bed/);
  s = go(s, { type: 'sleep' }, { type: 'sleep' }, finish('sql-1')); assert.throws(() => go(s, { type: 'harvest', plot: 2 }), /not ready/); assert.throws(() => go(s, { type: 'harvest', plot: 0 }), /not ready/);
  s = go(s, finish('sql-2'), { type: 'harvest', plot: 2 }); assert.deepEqual(s.bag, { cili: 1 }); assert.equal(s.garden[2], null);
  const m = s.money; s = go(s, { type: 'sell', id: 'cili' }); assert.ok(s.money > m); assert.deepEqual(s.bag, {}); assert.throws(() => go(s, { type: 'sell', id: 'cili' }), /do not have/);
  for (const c of Object.values(crops)) assert.ok(c.sell > c.price);
});
test('fishing needs a ticket, better timing gives better fish, and every fish can be caught', () => {
  assert.throws(() => go(rich({ tickets: 0 }), { type: 'fish', quality: 2 }), /no tickets/);
  const value = quality => { let s = rich({ day: 1 }); for (let i = 0; i < 300; i++) s = go({ ...s, tickets: 5 }, { type: 'fish', quality }); return [Object.entries(s.caught).reduce((a, [id, k]) => a + items[id].sell * k, 0) / 300, Object.keys(s.caught).length]; };
  const [slow] = value(0), [good] = value(1), [perfect, kinds] = value(2); assert.ok(slow < good && good < perfect, [slow, good, perfect].join()); assert.ok(kinds >= 10); assert.ok(perfect < 120, 'fishing must not beat real jobs');
});
test('arcade prizes need a ticket, are capped, and scores are cleaned', () => {
  let s = rich({ tickets: 1 }); s = go(s, { type: 'play', game: 'snake', score: 10 }); assert.equal(s.stats.plays, 1); assert.equal(s.tickets, 0); assert.equal(s.best.snake, 10);
  const m = s.money; s = go(s, { type: 'play', game: 'snake', score: 12 }); assert.equal(s.money, m); assert.equal(s.best.snake, 12);
  assert.equal(prizeFor(rich(), 'snake', 1e9), 45); assert.equal(go(rich(), { type: 'play', game: 'snake', score: NaN }).best.snake, undefined); assert.throws(() => go(rich(), { type: 'play', game: 'toString', score: 1 }), /No such/);
});
test('friends: one chat between jobs, gifts they love count more, three hearts give a present', () => {
  let s = go(rich({ bag: { rafflesia: 1, boot: 9 } }), { type: 'chat', id: 'arun' }); assert.equal(s.friends.arun, 1); assert.equal(canTalk(s, 'arun'), false);
  assert.throws(() => go(s, { type: 'chat', id: 'arun' }), /just talked/); s = go(s, { type: 'gift', id: 'arun', item: 'rafflesia' }); assert.equal(s.friends.arun, 5); assert.equal(heartsOf(s, 'arun'), 1); assert.equal(s.bag.rafflesia, undefined);
  assert.throws(() => go(s, { type: 'gift', id: 'arun', item: 'boot' }), /One gift/); assert.throws(() => go(s, { type: 'chat', id: 'constructor' }), /Nobody/);
  s = go({ ...s, friends: { arun: 27 } }, finish('sql-1'), { type: 'chat', id: 'arun' }); assert.ok(s.hats.includes('straw')); assert.ok(payFor(s, jobById['git-1']).lines.some(l => l[0] === 'Best friends'));
  assert.throws(() => go(rich(), { type: 'buy', kind: 'hat', id: 'straw' }), /present/); assert.equal(go(rich(), { type: 'buy', kind: 'hat', id: 'cap' }).hat, 'cap');
  for (const f of Object.values(friends)) { assert.ok(f.likes.every(i => items[i])); assert.equal(f.story.length, 3); }
});
test('town board: three different goals, paid once, replaced the next morning, never lost', () => {
  for (let day = 1; day < 60; day++) for (const seed of [1, 7]) assert.equal(new Set(go(newGame({ seed }), ...Array(day % 9).fill({ type: 'sleep' })).quests.map(q => q.id)).size, 3);
  let s = rich({ quests: [{ id: 'chat', from: 0, done: false }, { id: 'jobs', from: 0, done: false }, { id: 'fish', from: 0, done: false }] });
  s = go(s, { type: 'chat', id: 'mat' }, { type: 'chat', id: 'mei' }); assert.equal(s.stats.quests, 0); const r = act(s, { type: 'chat', id: 'din' }); assert.ok(r.news.some(n => n.type === 'quest' && n.gift === quests.chat.pay)); assert.equal(r.state.stats.quests, 1);
  s = go(r.state, { type: 'chat', id: 'adam' }); assert.equal(s.stats.quests, 1); s = go(s, { type: 'sleep' }); assert.deepEqual(s.quests.slice(0, 2).map(q => q.id), ['jobs', 'fish']); assert.equal(s.quests.length, 3);
});
test('a save from the first version of the game still opens with everything in it', () => {
  const old = { version: 1, seed: 5, name: 'Ali', look: { skin: 2, hair: 3, shirt: 4 }, money: 777, xp: 300, rank: 3, energy: 60, fed: 1, day: 9, dayJobs: 2, done: { 'sql-1': 2, 'git-1': 1 }, tries: {}, helped: {}, homes: ['room', 'kampung'], home: 'kampung', vehicles: ['walk', 'scooter'], vehicle: 'scooter', things: ['cat', 'sofa'], eaten: { teh: 3 }, badges: ['first', 'cat'], daily: { date: '2026-01-01', job: 'sql-1', done: true }, streak: { count: 2, last: '2026-01-01' }, stats: { earned: 900, noHint: 1, hints: 2, comeback: 0, bestDay: 3, expert: 0, practice: 1, rainJobs: 0, bestStreak: 2 } };
  const s = clean(old); for (const k of Object.keys(old)) if (k !== 'stats') assert.deepEqual(s[k], old[k], k);
  for (const k of Object.keys(old.stats)) assert.equal(s.stats[k], old.stats[k]); assert.equal(s.stats.jobs, 3); assert.equal(s.tickets, 5); assert.equal(s.quests.length, 3);
  assert.doesNotThrow(() => go(s, { type: 'sleep' }, finish('js-1')));
});

const box = () => { const d = new Map(); return { getItem: k => d.get(k) ?? null, setItem: (k, v) => d.set(k, v) }; };
test('saving and loading gives back exactly the same game', () => {
  const b = box(); assert.equal(load(b), null);
  const s = go(rich(), { type: 'visit', date: '2026-01-01' }, { type: 'hint', job: 'git-1' }, { type: 'failTry', job: 'git-1' }, finish('sql-1'), { type: 'buy', kind: 'home', id: 'terrace' }, { type: 'buy', kind: 'vehicle', id: 'sports' }, { type: 'buy', kind: 'thing', id: 'coffee' }, { type: 'eat', id: 'teh' }, { type: 'plant', plot: 1, id: 'nanas' }, { type: 'fish', quality: 1 }, { type: 'play', game: 'bugs', score: 4 }, { type: 'chat', id: 'mei' }, { type: 'buy', kind: 'outfit', id: 'batik' }, { type: 'invest', id: 'dobi' }, { type: 'dig' }, { type: 'tower', floor: 1 }, finish('sql-2'), finish('git-1'), { type: 'learn', id: 'kind' }, { type: 'sleep' });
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

test('levels give talent points, a full rest, and talents do what they say', () => {
  for (let l = 1; l < 30; l++) { assert.equal(levelOf(levelAt(l)), l); if (l > 1) assert.equal(levelOf(levelAt(l) - 1), l - 1); }
  const r = act({ ...newGame(), xp: 25, energy: 20 }, finish('sql-1')); assert.ok(r.news.some(n => n.type === 'level' && n.level === 2)); assert.equal(r.state.energy, 80); assert.equal(points(r.state), 1);
  let s = go(r.state, { type: 'learn', id: 'stamina' }); assert.equal(energyCost(s, jobById['sql-2']), 7); assert.throws(() => go(s, { type: 'learn', id: 'pro' }), /no talent points/); assert.throws(() => go(rich(), { type: 'learn', id: 'toString' }), /No such talent/);
  s = rich({ xp: 5000, badges: achievements.map(a => a.id), talents: { pro: 3, bargain: 2, green: 1 } }); assert.throws(() => go(s, { type: 'learn', id: 'pro' }), /already know/); assert.equal(payFor(s, jobById['sql-1']).pay, 67); assert.equal(price(s, 'vehicle', 'bicycle'), 138); assert.equal(sellPrice(s, 'orkid'), 792);
  s = go(s, { type: 'forget' }); assert.deepEqual(s.talents, {}); assert.equal(s.money, 1e6 - 100); assert.throws(() => go(s, { type: 'forget' }), /nothing to change/);
  for (const t of Object.keys(talents)) assert.doesNotThrow(() => go(rich({ xp: 100 }), { type: 'learn', id: t }));
});
test('cooking uses what is in the bag; every dish is worth more than its parts and can be eaten, sold or given', () => {
  assert.throws(() => go(rich(), { type: 'cook', id: 'sambal' }), /missing/); let s = go(rich({ bag: { kangkung: 1, cili: 3 } }), { type: 'cook', id: 'sambal' }); assert.deepEqual(s.bag, { cili: 2, sambal: 1 }); assert.equal(s.cooked.sambal, 1);
  const r = act({ ...s, energy: 10 }, { type: 'eatDish', id: 'sambal' }); assert.equal(r.state.energy, 45); assert.equal(r.state.fed, 5); assert.equal(r.state.bag.sambal, undefined); assert.throws(() => go(r.state, { type: 'eatDish', id: 'sambal' }), /do not have/);
  s = go(s, { type: 'gift', id: 'mat', item: 'sambal' }); assert.equal(s.friends.mat, 4); assert.equal(s.stats.homemade, 1);
  for (const d of Object.values(dishes)) assert.ok(d.sell > Object.entries(d.needs).reduce((a, [i, k]) => a + items[i].sell * k, 0), d.name);
});
test('businesses pay after every job, grow to size 3 and never pay for sleeping', () => {
  let s = go(rich(), { type: 'invest', id: 'goreng' }, { type: 'invest', id: 'goreng' }); const m = s.money, r = act(s, finish('sql-1')); assert.ok(r.news.some(n => n.type === 'shops' && n.pay === 28)); assert.ok(r.state.money >= m + 60 + 28); assert.equal(r.state.stats.shopEarned, 28);
  s = go(s, { type: 'invest', id: 'goreng' }); assert.throws(() => go(s, { type: 'invest', id: 'goreng' }), /cannot grow/); assert.equal(go({ ...s, badges: [...s.badges, 'bizmax'] }, { type: 'sleep' }).money, s.money); assert.throws(() => go(newGame(), { type: 'invest', id: 'app' }), /more/);
});
test('the Bug tower opens floor by floor; the first win pays most, later wins need a ticket', () => {
  let s = rich({ tickets: 1 }); assert.throws(() => go(s, { type: 'tower', floor: 2 }), /not reached/); for (const bad of [0, -1, 1.5, '1', 99]) assert.throws(() => go(s, { type: 'tower', floor: bad }), /not reached/);
  const r = act(s, { type: 'tower', floor: 1, unhurt: true }), w = r.news.find(n => n.type === 'beat'); assert.deepEqual([w.first, w.pay, w.xp], [true, 75, 6]); s = r.state; assert.equal(s.tower, 1); assert.equal(s.tickets, 1); assert.equal(s.stats.unhurt, 1);
  assert.equal(towerPay(s, 1), 19); s = go(s, { type: 'tower', floor: 1 }); assert.equal(s.tickets, 0); assert.equal(act(s, { type: 'tower', floor: 1 }).news.find(n => n.type === 'beat').pay, 0);
});
test('one treasure a day, in a place you can reach, and all of them can be found', () => {
  let s = rich(); const at = digSpot(s, 40, 1500); assert.ok(at >= 40 && at < 1500); s = go(s, { type: 'dig' }); assert.equal(digSpot(s, 40, 1500), null); assert.throws(() => go(s, { type: 'dig' }), /tomorrow/);
  for (let i = 0; i < 900; i++) s = go(s, { type: 'sleep' }, { type: 'dig' }); assert.equal(Object.keys(s.found).length, Object.keys(finds).length);
});
test('strange values in the new parts of a save are cleaned', () => {
  const s = clean({ ...newGame(), xp: 40, talents: { pro: 9, evil: 3 }, shops: { goreng: 50, x: 1 }, tower: 999, cooked: 'x', found: { tiara: 2, __proto__: 1 } }); assert.deepEqual(s.talents, {}); assert.deepEqual(s.shops, { goreng: 3 }); assert.equal(s.tower, monsters.length); assert.deepEqual(s.cooked, {}); assert.deepEqual(s.found, { tiara: 2 });
  const old = newGame({ seed: 4 }); for (const k of ['talents', 'shops', 'cooked', 'found', 'tower', 'dug']) delete old[k]; for (const k of ['master', 'fights', 'planted', 'shopEarned']) delete old.stats[k]; assert.deepEqual(clean(old), newGame({ seed: 4 })); // a save from version 2
});
