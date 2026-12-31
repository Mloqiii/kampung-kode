// The rules of one duel. No network or storage here: every function changes the plain object `s`, so the rules are easy to test.
import { build } from './bank/index.js';

export const SECTIONS = [{ name: 'Multiple choice', count: 5, points: 10, seconds: 120 }, { name: 'Scenario', count: 1, points: 60, seconds: 300 }, { name: 'Logic', count: 3, points: 20, seconds: 180 }];
export const READ = 5000, GRACE = 30000; // time to read what comes next, and to come back after a lost connection

export const newDuel = code => ({ code, phase: 'lobby', section: 0, until: null, began: null, skill: null, round: 0, players: [], result: null });
export const playerOf = (s, id) => s.players.find(p => p.id === id);
const busy = s => s.phase === 'intro' || s.phase === 'play';

export function join(s, { id, name, look, known }) {
  let p = playerOf(s, id);
  if (!p && !busy(s) && s.players.some(x => !x.here)) { s.players = s.players.filter(x => x.here); s.phase = 'lobby'; } // somebody new may take an empty place
  if (!p) { if (s.players.length === 2) return 'This room is full.'; if (busy(s)) return 'This duel has already started.'; s.players.push(p = { id, name, ready: false }); }
  Object.assign(p, { here: true, goneAt: null }); if (!busy(s)) Object.assign(p, { look, known });
  return null;
}
export const shared = s => s.players.length === 2 ? s.players[0].known.filter(k => s.players[1].known.includes(k)) : [];
export const canStart = s => !busy(s) && s.players.length === 2 && s.players.every(p => p.ready && p.here) && shared(s).length > 0;

// `ids` has the question ids of the three sections. Both players get the same questions, with their own numbers and order.
export function start(s, skill, ids, seed, now) {
  s.round++; s.skill = skill; s.result = null;
  for (const p of s.players) Object.assign(p, { ready: false, score: 0, ms: 0, ended: false, gaveUp: false, qs: ids.map(l => l.map(id => ({ id, seed: seed() }))) });
  intro(s, 0, now);
}
function intro(s, section, now) { Object.assign(s, { phase: 'intro', section, until: now + READ }); for (const p of s.players) Object.assign(p, { ended: false, gaveUp: false }); }
function finish(s, winner, why) { Object.assign(s, { phase: 'over', until: null, result: { winner, why } }); for (const p of s.players) p.ready = false; }
function nextSection(s, now) {
  for (const p of s.players) if (!p.ended || p.gaveUp) p.ms += SECTIONS[s.section].seconds * 1000;
  if (s.section < 2) return intro(s, s.section + 1, now);
  const [a, b] = s.players; // more points wins, and then the faster player
  if (a.score !== b.score) finish(s, a.score > b.score ? a.id : b.id, 'points'); else if (a.ms !== b.ms) finish(s, a.ms < b.ms ? a.id : b.id, 'time'); else finish(s, null, 'draw');
}
function end(s, p, now, gaveUp = false) { if (p.ended) return; p.ended = true; p.gaveUp = gaveUp; if (!gaveUp) p.ms += now - s.began; if (s.players.every(x => x.ended)) nextSection(s, now); }

// Returns what the player may know about this answer, or null when it does not count.
export function answer(s, id, section, n, a, now) {
  const p = playerOf(s, id), q = Number.isInteger(n) ? p?.qs?.[section]?.[n] : undefined;
  if (s.phase !== 'play' || section !== s.section || now >= s.until || !q || p.ended || q.ok !== undefined) return null;
  const r = build(section, q.id, q.seed).check(a), code = section === 1;
  if (!code || r.ok) { q.ok = r.ok; if (r.ok) p.score += SECTIONS[section].points; if (!code) q.a = String(a).slice(0, 200); }
  if (p.qs[section].every(x => x.ok !== undefined)) end(s, p, now);
  return { ok: r.ok, why: code ? r.why : undefined, goals: r.goals };
}
export function giveUp(s, id, now) { const p = playerOf(s, id); if (s.phase === 'play' && p && now < s.until) end(s, p, now, true); } // stop with this section; it counts as the full time
export function leave(s, id) { const other = s.players.find(p => p.id !== id); if (busy(s)) finish(s, other?.id ?? null, 'left'); s.players = busy(s) || s.phase === 'over' ? s.players : s.players.filter(p => p.id !== id); const p = playerOf(s, id); if (p) Object.assign(p, { here: false, ready: false }); }
export function gone(s, id, now) { const p = playerOf(s, id); if (p) Object.assign(p, { here: false, goneAt: now, ready: false }); }

export function tick(s, now) { // called when time is up
  if (!busy(s)) return;
  const away = s.players.filter(p => !p.here && now >= p.goneAt + GRACE);
  if (away.length === 2) return finish(s, null, 'empty');
  if (away.length === 1 && s.players.every(p => p === away[0] || p.here)) return finish(s, s.players.find(p => p !== away[0]).id, 'left');
  if (now < s.until) return;
  if (s.phase === 'intro') Object.assign(s, { phase: 'play', began: now, until: now + SECTIONS[s.section].seconds * 1000 }); else nextSection(s, now);
}
export function wakeAt(s) { const away = s.players.filter(p => !p.here).map(p => p.goneAt + GRACE); return busy(s) ? Math.min(s.until, away.length ? Math.max(...away) : Infinity) : null; } // with both gone, the later one decides

export function view(s, id, now) { // everything one player may see
  const me = playerOf(s, id), foe = s.players.find(p => p.id !== id), face = p => p && { name: p.name, look: p.look, here: p.here, ready: p.ready, score: p.score ?? 0, ended: p.ended, done: p.qs?.[s.section]?.filter(q => q.ok !== undefined).length ?? 0 };
  const v = { code: s.code, phase: s.phase, round: s.round, section: s.section, left: s.until && Math.max(0, s.until - now), skill: s.skill, shared: shared(s), me: face(me), foe: face(foe) ?? null };
  if (s.phase === 'play') v.items = me.qs[s.section].map(q => ({ ...build(s.section, q.id, q.seed).show, ok: q.ok, a: q.a }));
  if (s.phase === 'over') {
    v.result = { why: s.result.why, won: s.result.winner === null ? null : s.result.winner === id, ms: [me.ms, foe?.ms] };
    v.review = me.qs?.map((l, k) => l.map(q => { const b = build(k, q.id, q.seed); return { q: b.show.q ?? b.show.title, code: b.show.code, ok: q.ok === true, a: q.a, right: b.right ?? b.solution, why: b.why }; }));
  }
  return v;
}
