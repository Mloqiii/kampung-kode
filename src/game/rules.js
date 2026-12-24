// The rules of the game. No screen, storage or clock here: act(state, action) returns a new state and
// what happened. A future server can run exactly the same code.
import { achievementGift, achievements, events, foods, homes, ranks, things, tiers, vehicles } from './content.js';
import { jobById, jobs, skills } from '../jobs/index.js';

export const VERSION = 1;
export const PRACTICE = 0.4;     // pay for a job you have done before
export const SHOWN_ANSWER = 0.25; // pay when the full answer was shown

export function newGame({ name = 'Player', look = {}, seed = 1 } = {}) {
  return { version: VERSION, seed, name: String(name).trim().slice(0, 16) || 'Player', look: { skin: 1, hair: 0, shirt: 0, ...look },
    money: 20, xp: 0, rank: 0, energy: 80, fed: 0, day: 1, dayJobs: 0, done: {}, tries: {}, helped: {},
    homes: ['room'], home: 'room', vehicles: ['walk'], vehicle: 'walk', things: [], eaten: {}, badges: [],
    daily: null, streak: { count: 0, last: null },
    stats: { earned: 0, noHint: 0, hints: 0, comeback: 0, bestDay: 0, expert: 0, practice: 0, rainJobs: 0, bestStreak: 0 } };
}

const mix = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 2654435761) ^ Math.imul(b + 1, 1597334677); h = Math.imul(h ^ h >>> 15, 2246822507); return (h ^ h >>> 13) >>> 0; };
export function eventOf(s) {
  if (s.day === 1) return 'normal';
  let r = mix(s.seed, s.day) % Object.values(events).reduce((a, e) => a + e.weight, 0);
  return Object.keys(events).find(k => (r -= events[k].weight) < 0);
}

export const doneCount = (s, skill, tier) => jobs.filter(j => j.skill === skill && (!tier || j.tier === tier) && s.done[j.id]).length;
export const isOpen = (s, job) => job.tier === 1 || doneCount(s, job.skill, job.tier - 1) >= 2;
const perk = (s, k) => s.things.reduce((n, t) => n + (things[t].perk?.[k] ?? 0), 0);
export const energyCost = (s, job) => Math.max(1, tiers[job.tier].energy - perk(s, 'energy'));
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
  return { pay, lines };
}

export function price(s, kind, id) {
  const ev = events[eventOf(s)], p = { home: homes, vehicle: vehicles, thing: things, food: foods }[kind][id].price;
  return Math.max(kind === 'food' ? 1 : 0, Math.round(p * (kind === 'food' ? ev.food ?? 1 : kind === 'thing' ? ev.things ?? 1 : 1)));
}
export const nextRank = s => ranks[s.rank + 1] ?? null;
const dayNumber = date => Math.round(Date.parse(date + 'T00:00:00Z') / 86400000);

const no = why => { throw new RuleError(why); };
export class RuleError extends Error {}
const has = (o, k) => Object.hasOwn(o, k);
const spend = (s, amount) => { if (s.money < amount) no(`You need RM${amount - s.money} more.`); s.money -= amount; };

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
    const xp = again && !daily ? Math.round(tiers[job.tier].xp * 0.2) : tiers[job.tier].xp;
    s.energy -= cost; s.money += pay; s.xp += xp; s.dayJobs++;
    if (s.fed) s.fed--;
    st.earned += pay; st.bestDay = Math.max(st.bestDay, s.dayJobs);
    if (again) st.practice++; else if (!h) st.noHint++;
    if (!again && (s.tries[id] ?? 0) >= 4) st.comeback++;
    if (job.tier === 4) st.expert++;
    if (eventOf(s) === 'rain') st.rainJobs++;
    s.done[id] = (s.done[id] ?? 0) + 1;
    delete s.tries[id]; delete s.helped[id];
    news.push({ type: 'paid', job: id, pay, lines, xp });
    if (daily) {
      s.daily.done = true;
      const today = dayNumber(s.daily.date), missed = s.streak.last ? today - dayNumber(s.streak.last) - 1 : 0;
      s.streak = { count: Math.max(1, s.streak.count - missed + 1), last: s.daily.date }; // a missed day costs one step, not everything
      st.bestStreak = Math.max(st.bestStreak, s.streak.count);
      const gift = Math.min(s.streak.count, 7) * 10;
      s.money += gift; st.earned += gift;
      news.push({ type: 'streak', count: s.streak.count, gift });
    }
    if (!again) {
      const opened = jobs.filter(j => j.skill === job.skill && j.tier === job.tier + 1);
      if (doneCount(s, job.skill, job.tier) === 2 && opened.length) news.push({ type: 'unlocked', skill: skills[job.skill], tier: tiers[job.tier + 1].name });
    }
    for (let r; (r = nextRank(s)) && s.xp >= r.xp && Object.keys(skills).every(k => doneCount(s, k) >= r.each);) {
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
    const [all, own] = { home: [homes, 'homes'], vehicle: [vehicles, 'vehicles'], thing: [things, 'things'] }[kind] ?? no('Unknown shop');
    if (!has(all, id)) no('Not for sale');
    if (s[own].includes(id)) no('You already own this.');
    spend(s, price(s, kind, id));
    s[own].push(id);
    if (kind !== 'thing') s[kind] = id;
    news.push({ type: 'bought', kind, id, name: all[id].name });
  },
  use(s, { kind, id }) { if (!['home', 'vehicle'].includes(kind) || !s[kind + 's'].includes(id)) no('You do not own this.'); s[kind] = id; },
  sleep(s, _, news) {
    s.day++; s.dayJobs = 0;
    s.energy = Math.max(s.energy, homes[s.home].sleep) + perk(s, 'sleep');
    s.energy = Math.min(s.energy, homes[s.home].sleep + perk(s, 'sleep'));
    news.push({ type: 'morning', day: s.day, event: eventOf(s) });
  },
  restyle(s, { name, look }) { const f = newGame({ name, look }); s.name = f.name; s.look = f.look; },
};

export function act(state, action) {
  if (!has(actions, action.type)) throw new RuleError('Unknown action');
  const s = structuredClone(state), news = [];
  actions[action.type](s, action, news);
  for (const a of achievements) if (!s.badges.includes(a.id) && a.test(s)) {
    s.badges.push(a.id); s.money += achievementGift; s.stats.earned += achievementGift;
    news.push({ type: 'badge', name: a.name, text: a.text, gift: achievementGift });
  }
  return { state: s, news };
}
