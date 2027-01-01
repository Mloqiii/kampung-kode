// The weekly tournament: five questions in one language, the same for everybody, one try, ten minutes. Everybody has their own numbers and order.
import { build, idsFor, skills } from './bank/index.js';
export const ITEMS = [[0, 10], [0, 10], [0, 10], [2, 20], [1, 50]], LIMIT = 10 * 60e3, LATE = 3000; // [section of the question bank, points]; LATE: an answer may be on its way when time is up
export const PRIZES = [[400, 100, 'star'], [250, 70, null], [150, 50, null]];
export const skillOf = week => skills[Math.floor(Date.parse(week) / 6048e5) % skills.length];

export function draw(week, seed) { // picked once, when the first player of the week comes in
  const skill = skillOf(week), had = []; return ITEMS.map(([k]) => { const all = idsFor(k, skill).filter(x => !had.includes(x)), id = all[seed() % all.length]; had.push(id); return id; });
}
export const begin = (ids, seed, now) => ({ began: now, ended: null, qs: ids.map(id => ({ id, seed: seed() })) });
export const score = r => r.qs.reduce((a, q, i) => a + (q.ok ? ITEMS[i][1] : 0), 0);
export const timeOf = r => Math.min(LIMIT, (r.ended ?? r.began + LIMIT) - r.began);
export const close = (r, now) => { if (r.ended === null) r.ended = Math.min(now, r.began + LIMIT); };
export const isLate = (r, now) => r.ended === null && now >= r.began + LIMIT + LATE;
export function answer(r, n, a, now) { // the last one is code: try as often as you like
  const q = Number.isInteger(n) ? r.qs[n] : undefined; if (!q || q.ok !== undefined || r.ended !== null || isLate(r, now)) return null;
  const k = ITEMS[n][0], x = build(k, q.id, q.seed).check(a); if (k !== 1 || x.ok) { q.ok = x.ok; if (k !== 1) q.a = String(a).slice(0, 200); }
  if (r.qs.every(x => x.ok !== undefined)) close(r, now);
  return { ok: x.ok, why: k === 1 ? x.why : undefined, goals: x.goals };
}
export const view = (r, now) => ({ left: r.ended === null ? Math.max(0, r.began + LIMIT - now) : 0, over: r.ended !== null, score: score(r), ms: timeOf(r),
  items: r.qs.map((q, i) => { const k = ITEMS[i][0], b = build(k, q.id, q.seed); return { kind: k, points: ITEMS[i][1], ok: q.ok, a: q.a, ...(r.ended === null ? b.show : { q: b.show.q ?? b.show.title, code: b.show.code, right: b.right ?? b.solution, why: b.why }) }; }) });
