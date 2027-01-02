// Keeps the game in the browser. A save that cannot be read is put aside, never thrown away.
import { achievements, crops, dishes, emotes, finds, fish, foods, friends, games, hats, homes, items, levelOf, monsters, outfits, quests, ranks, shops, SIZE, STEPS, talents, things, tidySpots, vehicles } from './content.js';
import { jobById } from '../jobs/index.js';
import { fillQuests, MAX_TICKETS, newGame, plotsOf, VERSION } from './rules.js';

export const KEY = 'kampung-kode-save'; // the game's first name. Changing it would lose every saved game

// Accepts only what the game understands, so a damaged or edited file cannot break it.
export function clean(raw) {
  if (!raw || typeof raw !== 'object' || raw.version !== VERSION) throw new Error('This is not a Wau Code save file.');
  const num = (v, d, max = 1e9) => Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : d;
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const list = (v, all, start = []) => [...new Set([...start, ...(Array.isArray(v) ? v : []).filter(x => typeof x === 'string' && Object.hasOwn(all, x))])];
  const counts = (v, all) => Object.fromEntries(Object.entries(obj(v)).filter(([k, n]) => Object.hasOwn(all, k) && num(n, 0) > 0).map(([k, n]) => [k, num(n, 0)]));
  const marks = v => Object.fromEntries(Object.entries(obj(v)).filter(([k, n]) => Object.hasOwn(friends, k) && Number.isFinite(n)).map(([k, n]) => [k, num(n, 0)]));
  const date = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) ? v : null;
  const look = obj(raw.look), s = newGame({ name: typeof raw.name === 'string' ? raw.name : undefined, seed: num(raw.seed, 1, 0xffffffff),
    look: { skin: num(look.skin, 1, 3), hair: num(look.hair, 0, 4), shirt: num(look.shirt, 0, 5) } });
  Object.assign(s, { money: num(raw.money, 0), xp: num(raw.xp, 0), rank: num(raw.rank, 0, ranks.length - 1), energy: num(raw.energy, 80, 250), fed: num(raw.fed, 0, 9), day: Math.max(1, num(raw.day, 1)), dayJobs: num(raw.dayJobs, 0),
    done: counts(raw.done, jobById), tries: counts(raw.tries, jobById), eaten: counts(raw.eaten, foods),
    helped: Object.fromEntries(Object.entries(obj(raw.helped)).filter(([k]) => Object.hasOwn(jobById, k)).map(([k, v]) => [k, { hints: num(v?.hints, 0, 3), ...(v?.shown === true && { shown: true }) }])),
    homes: list(raw.homes, homes, ['room']), vehicles: list(raw.vehicles, vehicles, ['walk']), things: list(raw.things, things),
    hats: list(raw.hats, hats, ['none']), outfits: list(raw.outfits, outfits, ['plain']), solved: list(raw.solved, { wau: 1 }), emotes: list(raw.emotes, emotes), combo: num(raw.combo, 0), tickets: num(raw.tickets, 5, MAX_TICKETS), // saves from the first version start with 5 tickets
    bag: counts(raw.bag, items), caught: counts(raw.caught, fish), grown: counts(raw.grown, crops), friends: counts(raw.friends, friends), best: counts(raw.best, games),
    cooked: counts(raw.cooked, dishes), found: counts(raw.found, finds), prizes: (Array.isArray(raw.prizes) ? raw.prizes : []).filter(Number.isInteger).slice(-200), tower: num(raw.tower, 0, monsters.length), dug: num(raw.dug, 0), guest: num(raw.guest, 0), spots: tidySpots(raw.spots), lepak: Number.isFinite(raw.lepak) ? num(raw.lepak, 0) : null,
    shops: Object.fromEntries(Object.entries(counts(raw.shops, shops)).map(([k, v]) => [k, Math.min(SIZE, v)])), talents: Object.fromEntries(Object.entries(counts(raw.talents, talents)).map(([k, v]) => [k, Math.min(STEPS, v)])),
    talked: marks(raw.talked), gave: marks(raw.gave),
    badges: list(raw.badges, Object.fromEntries(achievements.map(a => [a.id, 1]))) });
  if (Object.values(s.talents).reduce((a, b) => a + b, 0) > levelOf(s.xp) - 1) s.talents = {}; // more talent points than this level can have
  s.home = s.homes.includes(raw.home) ? raw.home : 'room';
  s.vehicle = s.vehicles.includes(raw.vehicle) ? raw.vehicle : 'walk';
  if (date(raw.daily?.date) && Object.hasOwn(jobById, raw.daily.job)) s.daily = { date: raw.daily.date, job: raw.daily.job, done: raw.daily.done === true };
  s.streak = { count: num(raw.streak?.count, 0), last: date(raw.streak?.last) };
  for (const [one, many] of [['hat', 'hats'], ['outfit', 'outfits']]) if (s[many].includes(raw[one])) s[one] = raw[one];
  for (const k of Object.keys(s.stats)) s.stats[k] = num(raw.stats?.[k], 0);
  if (raw.stats?.jobs === undefined) s.stats.jobs = Object.values(s.done).reduce((a, b) => a + b, 0); // a save from before this was counted
  s.garden = (Array.isArray(raw.garden) ? raw.garden : []).slice(0, plotsOf(s)).map(p => p && Object.hasOwn(crops, p.id) ? { id: p.id, grown: num(p.grown, 0, crops[p.id].grow) } : null);
  const seen = new Set();
  s.quests = (Array.isArray(raw.quests) ? raw.quests : []).filter(q => q && Object.hasOwn(quests, q.id) && !seen.has(q.id) && seen.add(q.id)).slice(0, 3).map(q => ({ id: q.id, from: Math.min(num(q.from, 0), quests[q.id].of(s)), done: q.done === true }));
  if (!s.quests.length) fillQuests(s);
  return s;
}

export function load(store) {
  const text = store.getItem(KEY);
  if (text === null) return null;
  try { return clean(JSON.parse(text)); } catch { store.setItem(KEY + '-broken', text); return null; }
}
export function save(store, state) { try { store.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; } }
