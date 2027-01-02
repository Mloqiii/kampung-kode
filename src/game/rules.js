// The rules of the game. No screen, storage or clock here: act(state, action) returns a new state and
// what happened. A future server can run exactly the same code.
import { achievementGift, achievements, crops, dishes, emotes, events, finds, fish, foods, FORGET, friends, games, hats, hearts, homes, items, levelOf, monsters, outfits, quests, ranks, shops, SIZE, STEPS, talents, things, tidySpots, tiers, vehicles } from './content.js';
import { jobById, jobs, skills } from '../jobs/index.js';
import { mystery, suspects, THIEF } from '../jobs/mystery.js';
import { data } from '../jobs/data.js';
import { NEED, stories, storyOf } from '../jobs/stories.js';

export const VERSION = 1;
export const PRACTICE = 0.4;     // pay for a job you have done before
export const SHOWN_ANSWER = 0.25; // pay when the full answer was shown

export const MAX_TICKETS = 12;
export const TALE = 400; // for the last chapter of somebody's story
export const PLOTS = 4;

export function newGame({ name = 'Player', look = {}, seed = 1 } = {}) {
  return fillQuests({ version: VERSION, seed, name: String(name).trim().slice(0, 16) || 'Player', look: { skin: 1, hair: 0, shirt: 0, ...look },
    money: 20, xp: 0, rank: 0, energy: 80, fed: 0, day: 1, dayJobs: 0, done: {}, tries: {}, helped: {},
    homes: ['room'], home: 'room', vehicles: ['walk'], vehicle: 'walk', things: [], eaten: {}, badges: [],
    daily: null, streak: { count: 0, last: null }, combo: 0, tickets: 2, quests: [],
    hats: ['none'], hat: 'none', outfits: ['plain'], outfit: 'plain', emotes: [], garden: [], bag: {}, caught: {}, grown: {}, friends: {}, talked: {}, gave: {}, best: {},
    talents: {}, shops: {}, cooked: {}, found: {}, tower: 0, dug: 0, prizes: [], solved: [], guest: 0, lepak: null, spots: {}, // the last visit that was handled, and when you had your last shared teh tarik
    stats: { earned: 0, noHint: 0, hints: 0, comeback: 0, bestDay: 0, expert: 0, practice: 0, rainJobs: 0, bestStreak: 0, jobs: 0, harder: 0, daily: 0, bestCombo: 0, quests: 0, plays: 0, chats: 0, gifts: 0, sold: 0, pats: 0, casts: 0, master: 0, fights: 0, unhurt: 0, planted: 0, shopEarned: 0, homemade: 0, homeMeals: 0, teams: 0, raids: 0, cups: 0, treats: 0 } });
}
// Keeps three goals on the town board. A finished goal is replaced the next morning.
export function fillQuests(s) {
  s.quests = s.quests.filter(q => !q.done);
  for (let i = 0; s.quests.length < 3; i++) {
    const left = Object.keys(quests).filter(id => !s.quests.some(q => q.id === id)), id = left[mix(s.seed, s.day * 31 + i) % left.length];
    s.quests.push({ id, from: quests[id].of(s), done: false });
  }
  return s;
}

const mix = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 2654435761) ^ Math.imul(b + 1, 1597334677); h = Math.imul(h ^ h >>> 15, 2246822507); return (h ^ h >>> 13) >>> 0; };
export function eventOf(s) {
  if (s.day === 1) return 'normal';
  let r = mix(s.seed, s.day) % Object.values(events).reduce((a, e) => a + e.weight, 0);
  return Object.keys(events).find(k => (r -= events[k].weight) < 0);
}

export const doneCount = (s, skill, tier) => jobs.filter(j => j.skill === skill && (!tier || j.tier === tier) && s.done[j.id]).length;
export const dataDone = (s, tier) => data.filter(j => (!tier || j.tier === tier) && s.done[j.id]).length;
export const isOpen = (s, job) => job.who ? heartsOf(s, job.who) >= NEED[job.part - 1] && (job.part === 1 || !!s.done[storyOf(job.who)[job.part - 2].id]) : job.chapter ? job.chapter === 1 || !!s.done[mystery[job.chapter - 2].id] : job.tier === 1 || (job.town ? dataDone(s, job.tier - 1) : doneCount(s, job.skill, job.tier - 1)) >= 2;
const perk = (s, k) => s.things.reduce((n, t) => n + (things[t].perk?.[k] ?? 0), 0);
const step = (s, t) => s.talents[t] ?? 0;
export const points = s => levelOf(s.xp) - 1 - Object.values(s.talents).reduce((a, b) => a + b, 0); // talent points left
export const energyCost = (s, job) => Math.max(1, tiers[job.tier].energy - perk(s, 'energy') - step(s, 'stamina'));
export const heartsFor = s => 3 + step(s, 'brave') + perk(s, 'heart');
export const ducksFor = s => 1 + perk(s, 'duck');
export const shopPay = (s, id, size = s.shops[id] ?? 0) => shops[id].earn * size * (events[eventOf(s)].biz ?? 1);
export const shopsPay = s => Object.keys(s.shops).reduce((a, id) => a + shopPay(s, id), 0);
export const canCook = (s, id) => Object.entries(dishes[id].needs).every(([i, k]) => (s.bag[i] ?? 0) >= k);
export const dishEnergy = (s, id) => dishes[id].energy + 5 * step(s, 'chef');
export const towerPay = (s, floor) => floor > s.tower ? 40 + floor * 35 : 12 + floor * 7; // the first win on a floor pays a lot more
export const digSpot = (s, from, to) => s.dug === s.day ? null : from + mix(s.seed + 5, s.day) % (to - from);
export const canEmote = (s, id) => Object.hasOwn(emotes, id) && (!!emotes[id].free || s.emotes.includes(id));
export const lookOf = s => ({ ...s.look, hat: s.hat, outfit: s.outfit });
export const plotsOf = s => PLOTS + perk(s, 'plots');
export const ticketsFor = s => 2 + perk(s, 'tickets');
export const sellPrice = (s, id) => Math.round(items[id].sell * (events[eventOf(s)].sell ?? 1) * (crops[id] ? 1 + 0.1 * step(s, 'green') : dishes[id] ? 1 + 0.1 * step(s, 'chef') + perk(s, 'wok') : 1));
export const heartsOf = (s, id) => hearts.filter(h => (s.friends[id] ?? 0) >= h).length;
export const canTalk = (s, id) => s.talked[id] !== s.stats.jobs; // once between jobs
export const TEH = 15; // energy from a shared teh tarik, once between jobs
export const treatPrice = (s, guests) => price(s, 'food', 'teh') * (guests + 1);
const sip = (s, news, from) => { if (s.lepak === s.stats.jobs) return; s.lepak = s.stats.jobs; s.energy = Math.min(Math.max(100, s.energy), s.energy + TEH); news.push({ type: 'sip', from }); };
export const canGive = (s, id) => s.gave[id] !== s.stats.jobs;
export const prizeFor = (s, game, score) => Math.round(Math.min(games[game].max, score * games[game].rate) * (1 + s.rank * 0.15 + perk(s, 'prize') + 0.1 * step(s, 'gamer')) * (events[eventOf(s)].prize ?? 1));
export const skillsAt = (s, each) => Object.keys(skills).filter(k => doneCount(s, k) >= each).length;
export const freeHints = s => 1 + perk(s, 'hints');
export const isDaily = (s, id) => s.daily?.job === id && !s.daily.done;

// What a job pays right now, with every reason listed so the player can see it.
export function payFor(s, job) {
  const lines = [], h = s.helped[job.id] ?? { hints: 0 };
  let pay = tiers[job.tier].pay;
  lines.push([`${tiers[job.tier].name} job`, pay]);
  const times = (label, k) => { const add = Math.round(pay * k) - pay; if (add) { lines.push([label, add]); pay += add; } };
  const daily = isDaily(s, job.id);
  if (s.done[job.id] && !daily) times('Practice job', PRACTICE);
  if (h.shown) times('Answer was shown', SHOWN_ANSWER);
  else times('Extra hints', 1 - 0.1 * Math.max(0, h.hints - freeHints(s)));
  if (daily) times('Job of the day', 2);
  const ev = events[eventOf(s)];
  if (ev.skill === job.skill || ev.skill === 'all') times(ev.name, 1.5);
  if (s.rank) times(`${ranks[s.rank].name} rank`, 1 + s.rank * 0.05);
  if (s.fed > 0) times('Well fed', 1.1);
  if (s.combo > 1) times('Hot streak', 1 + 0.05 * Math.min(5, s.combo - 1));
  const best = Object.keys(friends).filter(f => heartsOf(s, f) === 3).length;
  if (best) times('Best friends', 1 + 0.02 * best);
  if (step(s, 'pro')) times('Professional', 1 + 0.04 * step(s, 'pro'));
  return { pay, lines };
}

export function price(s, kind, id) {
  const ev = events[eventOf(s)], p = { home: homes, vehicle: vehicles, thing: things, food: foods, hat: hats, outfit: outfits, emote: emotes, seed: crops, shop: shops }[kind][id].price;
  return Math.max(kind === 'food' ? 1 : 0, Math.round(p * (1 - 0.04 * step(s, 'bargain')) * (kind === 'food' ? ev.food ?? 1 : ['thing', 'hat', 'outfit', 'emote'].includes(kind) ? ev.things ?? 1 : 1)));
}
export const nextRank = s => ranks[s.rank + 1] ?? null;
const dayNumber = date => Math.round(Date.parse(date + 'T00:00:00Z') / 86400000);

const no = why => { throw new RuleError(why); };
export class RuleError extends Error {}
const has = (o, k) => Object.hasOwn(o, k);
const spend = (s, amount) => { if (s.money < amount) no(`You need RM${amount - s.money} more.`); s.money -= amount; };

const friend = id => has(friends, id) ? friends[id] : no('Nobody has that name');
function warmUp(s, id, points, news) {
  const before = heartsOf(s, id);
  s.friends[id] = (s.friends[id] ?? 0) + points * (events[eventOf(s)].heart ?? 1);
  for (let h = before + 1; h <= heartsOf(s, id); h++) {
    const gift = [0, 50, 120, 300][h], hat = h === 3 && Object.keys(hats).find(k => hats[k].from === id);
    s.money += gift; s.stats.earned += gift;
    if (hat && !s.hats.includes(hat)) s.hats.push(hat);
    news.push({ type: 'heart', id, hearts: h, gift, hat: hat ? hats[hat].name : null });
  }
}

const actions = {
  // `date` is the player's local calendar date, YYYY-MM-DD
  visit(s, { date }, news) {
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || (s.daily && s.daily.date >= date)) return; // also ignores a clock set back
    const open = jobs.filter(j => isOpen(s, j)), fresh = Object.keys(skills).map(k => open.find(j => j.skill === k && !s.done[j.id])).filter(Boolean), pool = fresh.length ? fresh : open;
    s.daily = { date, job: pool[mix(s.seed, dayNumber(date)) % pool.length].id, done: false };
    news.push({ type: 'daily', job: s.daily.job });
  },
  hint(s, { job }) {
    if (!has(jobById, job)) no('No such job');
    const h = s.helped[job] ??= { hints: 0 };
    if (h.hints < 3) { h.hints++; s.stats.hints++; }
  },
  showAnswer(s, { job }) {
    if (!has(jobById, job)) no('No such job');
    if ((s.helped[job]?.hints ?? 0) < 3) no('Read the three hints first.');
    s.helped[job].shown = true;
  },
  failTry(s, { job }) { if (has(jobById, job)) s.tries[job] = (s.tries[job] ?? 0) + 1; },
  // The caller has already checked the work. A multiplayer server must run that check itself.
  finishJob(s, { job: id }, news) {
    const job = has(jobById, id) ? jobById[id] : no('No such job');
    if (!isOpen(s, job)) no('This job is still locked.');
    const cost = energyCost(s, job);
    if (s.energy < cost) no('You are too tired. Eat something or sleep first.');
    const { pay, lines } = payFor(s, job), again = !!s.done[id], daily = isDaily(s, id), h = s.helped[id], st = s.stats;
    const xp = Math.round(tiers[job.tier].xp * (again && !daily ? 0.2 : 1) * (events[eventOf(s)].xp ?? 1));
    s.energy -= cost; s.money += pay; s.xp += xp; s.dayJobs++; st.jobs++;
    if (job.tier > 1) st.harder++;
    s.combo = h?.shown ? 0 : s.combo + 1; st.bestCombo = Math.max(st.bestCombo, s.combo);
    s.tickets = Math.max(s.tickets, Math.min(MAX_TICKETS, s.tickets + ticketsFor(s)));
    for (const p of s.garden) if (p && p.grown < crops[p.id].grow) p.grown++;
    if (s.fed) s.fed--;
    st.earned += pay; st.bestDay = Math.max(st.bestDay, s.dayJobs);
    if (again) st.practice++; else if (!h) st.noHint++;
    if (!again && (s.tries[id] ?? 0) >= 4) st.comeback++;
    if (job.tier >= 4) st.expert++;
    if (job.tier === 5) st.master++;
    if (eventOf(s) === 'rain') st.rainJobs++;
    s.done[id] = (s.done[id] ?? 0) + 1;
    delete s.tries[id]; delete s.helped[id];
    news.push({ type: 'paid', job: id, pay, lines, xp });
    const extra = shopsPay(s); if (extra) { s.money += extra; st.earned += extra; st.shopEarned += extra; news.push({ type: 'shops', pay: extra }); }
    if (daily) {
      s.daily.done = true; st.daily++;
      const today = dayNumber(s.daily.date), missed = s.streak.last ? today - dayNumber(s.streak.last) - 1 : 0;
      s.streak = { count: Math.max(1, s.streak.count - missed + 1), last: s.daily.date }; // a missed day costs one step, not everything
      st.bestStreak = Math.max(st.bestStreak, s.streak.count);
      const gift = Math.min(s.streak.count, 7) * 10;
      s.money += gift; st.earned += gift;
      news.push({ type: 'streak', count: s.streak.count, gift });
    }
    if (!again && job.who) {
      const last = job.part === storyOf(job.who).length; if (last) { s.money += TALE; st.earned += TALE; }
      news.push({ type: 'tale', who: job.who, end: last ? stories[job.who].end : null, gift: last ? TALE : 0 }); warmUp(s, job.who, 3, news);
    }
    if (!again && !job.who && !job.chapter && !job.town) {
      const opened = jobs.filter(j => j.skill === job.skill && j.tier === job.tier + 1);
      if (doneCount(s, job.skill, job.tier) === 2 && opened.length) news.push({ type: 'unlocked', skill: skills[job.skill], tier: tiers[job.tier + 1].name });
    }
    for (let r; (r = nextRank(s)) && s.xp >= r.xp && skillsAt(s, r.each) >= (r.skills ?? 4);) {
      s.rank++;
      const bonus = s.rank * 100;
      s.money += bonus; st.earned += bonus;
      news.push({ type: 'promoted', name: r.name, bonus });
    }
  },
  eat(s, { id }, news) {
    if (!has(foods, id)) no('Not on the menu');
    const f = foods[id];
    if (f.only && f.only !== eventOf(s)) no('This is not in season today.');
    spend(s, price(s, 'food', id));
    s.energy = Math.min(Math.max(100, s.energy), s.energy + f.energy);
    s.fed = Math.max(s.fed, f.fed);
    s.eaten[id] = (s.eaten[id] ?? 0) + 1;
    news.push({ type: 'ate', name: f.name });
  },
  buy(s, { kind, id }, news) {
    const [all, own] = { home: [homes, 'homes'], vehicle: [vehicles, 'vehicles'], thing: [things, 'things'], hat: [hats, 'hats'], outfit: [outfits, 'outfits'], emote: [emotes, 'emotes'] }[kind] ?? no('Unknown shop');
    if (!has(all, id)) no('Not for sale');
    if (all[id].free || s[own].includes(id)) no('You already own this.');
    if (all[id].from) no('This is a present from a friend.');
    if (all[id].crew) no(`You cannot buy this. ${all[id].crew}.`);
    if (all[id].solve) no('You get this for solving the case at Pondok Polis.');
    if (all[id].won) no('You can only win this in the colosseum.');
    spend(s, price(s, kind, id));
    s[own].push(id);
    if (kind !== 'thing' && kind !== 'emote') s[kind] = id;
    news.push({ type: 'bought', kind, id, name: all[id].name });
  },
  use(s, { kind, id }) { if (!['home', 'vehicle', 'hat', 'outfit'].includes(kind) || !s[kind + 's'].includes(id)) no('You do not own this.'); s[kind] = id; },
  sleep(s, _, news) {
    s.day++; s.dayJobs = 0;
    s.energy = Math.max(s.energy, homes[s.home].sleep) + perk(s, 'sleep');
    s.energy = Math.min(s.energy, homes[s.home].sleep + perk(s, 'sleep'));
    fillQuests(s);
    news.push({ type: 'morning', day: s.day, event: eventOf(s) });
  },
  plant(s, { plot, id }) {
    if (!has(crops, id)) no('Not a seed');
    if (!Number.isInteger(plot) || plot < 0 || plot >= plotsOf(s)) no('There is no garden bed there.');
    while (s.garden.length <= plot) s.garden.push(null);
    if (s.garden[plot]) no('Something is growing here already.');
    spend(s, price(s, 'seed', id)); s.garden[plot] = { id, grown: 0 }; s.stats.planted++;
  },
  harvest(s, { plot }, news) {
    const p = s.garden[plot];
    if (!p || p.grown < crops[p.id].grow) no('This is not ready yet.');
    s.garden[plot] = null; s.bag[p.id] = (s.bag[p.id] ?? 0) + 1;
    const first = !s.grown[p.id]; s.grown[p.id] = (s.grown[p.id] ?? 0) + 1;
    news.push({ type: 'harvest', id: p.id, name: crops[p.id].name, first });
  },
  // quality: 0 slow, 1 good, 2 perfect. Luck comes from the seed and the number of casts.
  fish(s, { quality }, news) {
    if (s.tickets < 1) no('You have no tickets. Finish a job to get more.');
    s.tickets--;
    const q = [0, 1, 2].includes(quality) ? quality : 0, luck = 1 + 0.6 * perk(s, 'rod') + 0.25 * step(s, 'angler'), odds = [[90, 10, 0, 0, 0], [52, 36, 10, 2, 0], [22, 42, 26, 8, 2]][q].map((w, r) => r > 1 ? w * luck : w);
    const list = Object.entries(fish).map(([id, f]) => [id, odds[f.rare] / Object.values(fish).filter(x => x.rare === f.rare).length]);
    let r = mix(s.seed + 77, s.stats.casts++) / 2 ** 32 * list.reduce((a, x) => a + x[1], 0);
    const id = (list.find(x => (r -= x[1]) < 0) ?? list[1])[0], first = !s.caught[id];
    s.caught[id] = (s.caught[id] ?? 0) + 1; s.bag[id] = (s.bag[id] ?? 0) + 1;
    news.push({ type: 'caught', id, name: fish[id].name, first });
  },
  sell(s, { id, all }, news) {
    if (!has(items, id) || !s.bag[id]) no('You do not have this.');
    const k = all ? s.bag[id] : 1, pay = k * sellPrice(s, id);
    s.bag[id] -= k; if (!s.bag[id]) delete s.bag[id];
    s.money += pay; s.stats.earned += pay; s.stats.sold += pay;
    news.push({ type: 'sold', name: items[id].name, count: k, pay });
  },
  // The screen counts the points. A multiplayer server must not trust this number.
  play(s, { game, score }, news) {
    if (!has(games, game)) no('No such game');
    score = Math.max(0, Math.min(9999, Math.floor(score) || 0));
    const record = score > (s.best[game] ?? 0), prize = s.tickets > 0 ? prizeFor(s, game, score) : 0;
    if (record) s.best[game] = score;
    if (prize) { s.tickets--; s.money += prize; s.stats.earned += prize; s.stats.plays++; }
    news.push({ type: 'played', game, score, prize, record });
  },
  chat(s, { id }, news) {
    friend(id);
    if (!canTalk(s, id)) no('You just talked. Finish a job, then say hello again.');
    s.talked[id] = s.stats.jobs; s.stats.chats++; warmUp(s, id, 1, news);
  },
  gift(s, { id, item }, news) {
    const f = friend(id);
    if (!has(items, item) || !s.bag[item]) no('You do not have this.');
    if (!canGive(s, id)) no('One gift at a time. Finish a job first.');
    s.bag[item]--; if (!s.bag[item]) delete s.bag[item];
    s.gave[id] = s.stats.jobs; s.stats.gifts++;
    const made = has(dishes, item), loved = made || f.likes.includes(item); if (made) s.stats.homemade++;
    news.push({ type: 'gave', id, name: items[item].name, loved }); warmUp(s, id, (loved ? 4 : 2) + step(s, 'kind'), news);
  },
  pat(s) { if (!s.things.some(t => things[t].where === 'pet')) no('You have no pets yet.'); s.stats.pats++; },
  learn(s, { id }) {
    if (!has(talents, id)) no('No such talent');
    if (step(s, id) >= STEPS) no('You already know all of this.');
    if (points(s) < 1) no('You have no talent points. Every new level gives you one.');
    s.talents[id] = step(s, id) + 1;
  },
  forget(s) { if (!Object.keys(s.talents).length) no('There is nothing to change yet.'); spend(s, FORGET); s.talents = {}; },
  cook(s, { id }, news) {
    if (!has(dishes, id)) no('Nobody knows that recipe');
    if (!canCook(s, id)) no('Something is missing for this dish.');
    for (const [i, k] of Object.entries(dishes[id].needs)) if (!(s.bag[i] -= k)) delete s.bag[i];
    s.bag[id] = (s.bag[id] ?? 0) + 1; const first = !s.cooked[id]; s.cooked[id] = (s.cooked[id] ?? 0) + 1;
    news.push({ type: 'cooked', id, name: dishes[id].name, first });
  },
  eatDish(s, { id }, news) {
    if (!has(dishes, id) || !s.bag[id]) no('You do not have this.');
    if (!--s.bag[id]) delete s.bag[id];
    s.energy = Math.min(Math.max(100, homes[s.home].sleep, s.energy), s.energy + dishEnergy(s, id)); s.fed = Math.max(s.fed, 5); s.stats.homeMeals++;
    news.push({ type: 'ate', name: dishes[id].name });
  },
  invest(s, { id }, news) {
    if (!has(shops, id)) no('Not for sale');
    if ((s.shops[id] ?? 0) >= SIZE) no('This cannot grow any more.');
    spend(s, price(s, 'shop', id)); s.shops[id] = (s.shops[id] ?? 0) + 1;
    news.push({ type: 'invested', id, name: shops[id].name, size: s.shops[id] });
  },
  accuse(s, { who }, news) {
    if (!has(suspects, who)) no('Nobody has that name');
    if (!mystery.every(j => s.done[j.id])) no('You need every clue first.');
    if (s.solved.includes('wau')) no('This case is closed.');
    if (who !== THIEF) no(suspects[who].why);
    s.solved.push('wau'); s.money += 500; s.stats.earned += 500; s.xp += 60; if (!s.hats.includes('detective')) s.hats.push('detective');
    news.push({ type: 'solved', money: 500, xp: 60 });
  },
  // The screen checks the answers. A multiplayer server must run the fight itself.
  tower(s, { floor, unhurt }, news) {
    if (!Number.isInteger(floor) || floor < 1 || floor > monsters.length || floor > s.tower + 1) no('You have not reached that floor yet.');
    const first = floor > s.tower; let pay = 0, xp = 0;
    if (first) { s.tower = floor; pay = towerPay({ ...s, tower: floor - 1 }, floor); xp = floor * 6; } else if (s.tickets > 0) { s.tickets--; pay = towerPay(s, floor); }
    s.money += pay; s.stats.earned += pay; s.xp += xp; s.stats.fights++; if (unhurt === true) s.stats.unhurt++;
    news.push({ type: 'beat', floor, first, pay, xp });
  },
  // The server decides who won and what the prize is. The id makes sure that a prize is paid once.
  duelPrize(s, { prize: p }, news) {
    if (!Number.isInteger(p?.id) || ![p.money, p.xp].every(n => Number.isInteger(n) && n >= 0 && n <= 500)) no('This prize cannot be read.');
    if (s.prizes.includes(p.id)) return;
    s.prizes = [...s.prizes, p.id].slice(-200); s.money += p.money; s.stats.earned += p.money; s.xp += p.xp; let name = null;
    for (const [all, own] of [[hats, 'hats'], [outfits, 'outfits'], [things, 'things'], [emotes, 'emotes']]) if (typeof p.item === 'string' && has(all, p.item) && (all[p.item].won || all[p.item].crew)) { name = all[p.item].name; if (!s[own].includes(p.item)) s[own].push(p.item); }
    if (p.kind === 'team') s.stats.teams++; if (p.kind === 'raid' && p.won) s.stats.raids++; if (p.kind === 'cup') s.stats.cups++;
    news.push({ type: 'duelPrize', money: p.money, xp: p.xp, item: name && p.item, name });
  },
  // Furniture goes where you like it. `back` puts everything in its first place again.
  place(s, { id, x, y }) {
    if (id !== 'bed' && id !== 'desk' && !s.things.includes(id)) no('You do not have this.');
    const spot = tidySpots({ [id]: [x, y] }); if (!spot[id]) no('It does not fit there.'); Object.assign(s.spots, spot);
  },
  back(s) { s.spots = {}; },
  // Teh tarik for everybody at the lepak table. The host pays, and their friends get `treated`.
  treat(s, { guests }, news) {
    if (!Number.isInteger(guests) || guests < 1 || guests > 7) no('Nobody is at the table with you.');
    spend(s, treatPrice(s, guests)); s.stats.treats++; news.push({ type: 'treat', guests }); sip(s, news);
  },
  treated(s, { from }, news) { sip(s, news, String(from ?? '').slice(0, 14)); },
  // A friend was at your home. The notes come from the server in order, so a number that was seen before is old.
  visited(s, { note: n }, news) {
    if (!Number.isInteger(n?.id) || n.id <= s.guest) return; s.guest = n.id; const from = String(n.guest ?? '').slice(0, 14);
    if (n.kind === 'sticker') news.push({ type: 'sticker', from });
    if (n.kind !== 'water') return; const thirsty = s.garden.filter(p => p && p.grown < crops[p.id].grow), p = thirsty.find(x => x.id === n.what) ?? thirsty[0];
    if (p) p.grown++; news.push({ type: 'watered', from, name: p ? crops[p.id].name : null });
  },
  dig(s, _, news) {
    if (s.dug === s.day) no('Nothing more to find today. Look again tomorrow.');
    s.dug = s.day; const odds = perk(s, 'dig') ? [30, 40, 20, 8, 2] : [58, 29, 9, 3, 1], list = Object.entries(finds).map(([id, f]) => [id, odds[f.rare] / Object.values(finds).filter(x => x.rare === f.rare).length]);
    let r = mix(s.seed + 41, s.day) / 2 ** 32 * 100; const id = (list.find(x => (r -= x[1]) < 0) ?? list[0])[0], first = !s.found[id];
    s.found[id] = (s.found[id] ?? 0) + 1; s.bag[id] = (s.bag[id] ?? 0) + 1;
    news.push({ type: 'dug', id, name: finds[id].name, first });
  },
  restyle(s, { name, look }) { const f = newGame({ name, look }); s.name = f.name; s.look = f.look; },
};

export function act(state, action) {
  if (!has(actions, action.type)) throw new RuleError('Unknown action');
  const s = structuredClone(state), news = [];
  actions[action.type](s, action, news);
  for (const q of s.quests) if (!q.done && quests[q.id].of(s) - q.from >= quests[q.id].n) {
    q.done = true; s.stats.quests++; s.money += quests[q.id].pay; s.stats.earned += quests[q.id].pay; s.tickets = Math.max(s.tickets, Math.min(MAX_TICKETS, s.tickets + 1));
    news.push({ type: 'quest', text: quests[q.id].text, gift: quests[q.id].pay });
  }
  const level = levelOf(s.xp);
  if (level > levelOf(state.xp)) { s.energy = Math.max(s.energy, homes[s.home].sleep); news.push({ type: 'level', level }); } // a new level also wakes you up
  for (const a of achievements) if (!s.badges.includes(a.id) && a.test(s)) {
    s.badges.push(a.id); s.money += achievementGift; s.stats.earned += achievementGift;
    news.push({ type: 'badge', name: a.name, text: a.text, gift: achievementGift });
  }
  return { state: s, news };
}
