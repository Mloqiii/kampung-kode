// Keeps the game in the browser. A save that cannot be read is put aside, never thrown away.
import { foods, homes, ranks, things, vehicles, achievements } from './content.js';
import { jobById } from '../jobs/index.js';
import { newGame, VERSION } from './rules.js';

export const KEY = 'kampung-kode-save';

// Accepts only what the game understands, so a damaged or edited file cannot break it.
export function clean(raw) {
  if (!raw || typeof raw !== 'object' || raw.version !== VERSION) throw new Error('This is not a Kampung Kode save file.');
  const num = (v, d, max = 1e9) => Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : d;
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const list = (v, all, start = []) => [...new Set([...start, ...(Array.isArray(v) ? v : []).filter(x => typeof x === 'string' && Object.hasOwn(all, x))])];
  const counts = (v, all) => Object.fromEntries(Object.entries(obj(v)).filter(([k, n]) => Object.hasOwn(all, k) && num(n, 0) > 0).map(([k, n]) => [k, num(n, 0)]));
  const date = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) ? v : null;
  const look = obj(raw.look), s = newGame({ name: typeof raw.name === 'string' ? raw.name : undefined, seed: num(raw.seed, 1, 0xffffffff),
    look: { skin: num(look.skin, 1, 3), hair: num(look.hair, 0, 4), shirt: num(look.shirt, 0, 5) } });
  Object.assign(s, { money: num(raw.money, 0), xp: num(raw.xp, 0), rank: num(raw.rank, 0, ranks.length - 1), energy: num(raw.energy, 80, 140), fed: num(raw.fed, 0, 9), day: Math.max(1, num(raw.day, 1)), dayJobs: num(raw.dayJobs, 0),
    done: counts(raw.done, jobById), tries: counts(raw.tries, jobById), eaten: counts(raw.eaten, foods),
    helped: Object.fromEntries(Object.entries(obj(raw.helped)).filter(([k]) => Object.hasOwn(jobById, k)).map(([k, v]) => [k, { hints: num(v?.hints, 0, 3), ...(v?.shown === true && { shown: true }) }])),
    homes: list(raw.homes, homes, ['room']), vehicles: list(raw.vehicles, vehicles, ['walk']), things: list(raw.things, things),
    badges: list(raw.badges, Object.fromEntries(achievements.map(a => [a.id, 1]))) });
  s.home = s.homes.includes(raw.home) ? raw.home : 'room';
  s.vehicle = s.vehicles.includes(raw.vehicle) ? raw.vehicle : 'walk';
  if (date(raw.daily?.date) && Object.hasOwn(jobById, raw.daily.job)) s.daily = { date: raw.daily.date, job: raw.daily.job, done: raw.daily.done === true };
  s.streak = { count: num(raw.streak?.count, 0), last: date(raw.streak?.last) };
  for (const k of Object.keys(s.stats)) s.stats[k] = num(raw.stats?.[k], 0);
  return s;
}

export function load(store) {
  const text = store.getItem(KEY);
  if (text === null) return null;
  try { return clean(JSON.parse(text)); } catch { store.setItem(KEY + '-broken', text); return null; }
}
export function save(store, state) { try { store.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; } }
