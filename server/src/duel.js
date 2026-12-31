// The rules of one duel. No network or storage here: every function changes the plain object `s`, so the rules are easy to test.
import { build } from './bank/index.js';

export const SECTIONS = [{ name: 'Multiple choice', count: 5, points: 10, seconds: 120 }, { name: 'Scenario', count: 1, points: 60, seconds: 300 }, { name: 'Logic', count: 3, points: 20, seconds: 180 }];
export const MOST = 3, READ = 5000, GRACE = 30000; // time to read what comes next, and to come back after a lost connection

export const newDuel = code => ({ code, phase: 'lobby', section: 0, until: null, began: null, skill: null, round: 0, players: [], result: null });
export const playerOf = (s, id) => s.players.find(p => p.id === id);
const busy = s => s.phase === 'intro' || s.phase === 'play';

const here = s => s.players.filter(p => p.here), fighters = s => s.players.filter(p => !p.out); // `out`: left this duel while the others play on

export function join(s, { id, name, look, known }) { // says why somebody cannot play; then they may watch
  let p = playerOf(s, id);
  if (busy(s) && (!p || p.out)) return 'This duel has already started.';
  if (!p) { s.players = here(s); if (s.players.length === MOST) return 'This room is full.'; if (s.players.length < 2) s.phase = 'lobby'; s.players.push(p = { id, name, ready: false }); } // somebody new may take an empty place
  Object.assign(p, { here: true, goneAt: null }); if (!busy(s)) Object.assign(p, { look, known });
  return null;
}
export const shared = s => { const [a, ...more] = here(s); return more.length ? a.known.filter(k => more.every(p => p.known.includes(k))) : []; };
export const canStart = s => !busy(s) && here(s).every(p => p.ready) && shared(s).length > 0; // two or three players, and everybody who is here
export const hasPlace = s => !busy(s) && here(s).length < MOST;

// `ids` has the question ids of the three sections. All players get the same questions, with their own numbers and order.
export function start(s, skill, ids, seed, now) {
  s.round++; s.skill = skill; s.result = null; s.players = here(s);
  for (const p of s.players) Object.assign(p, { ready: false, out: false, score: 0, ms: 0, ended: false, gaveUp: false, qs: ids.map(l => l.map(id => ({ id, seed: seed() }))) });
  intro(s, 0, now);
}
function intro(s, section, now) { Object.assign(s, { phase: 'intro', section, until: now + READ }); for (const p of s.players) Object.assign(p, { ended: p.out, gaveUp: false }); }
const ranked = s => [...s.players].sort((a, b) => a.out - b.out || b.score - a.score || a.ms - b.ms); // more points first, and then the faster player
function finish(s, winner, why) { Object.assign(s, { phase: 'over', until: null, result: { winner, why, table: ranked(s).map(({ id, name, score, ms, out }) => ({ id, name, score, ms, out })) } }); for (const p of s.players) p.ready = false; }
function nextSection(s, now) {
  for (const p of s.players) if (!p.ended || p.gaveUp) p.ms += SECTIONS[s.section].seconds * 1000;
  if (s.section < 2) return intro(s, s.section + 1, now);
  const [a, b] = ranked(s);
  if (a.score !== b.score || b.out) finish(s, a.id, 'points'); else if (a.ms !== b.ms) finish(s, a.id, 'time'); else finish(s, null, 'draw');
}
function drop(s, gone, now) { // these players are out; the others play on when there are still two
  for (const p of gone) Object.assign(p, { out: true, ended: true, gaveUp: false, ready: false });
  const rest = fighters(s); if (rest.length < 2) finish(s, rest[0]?.id ?? null, 'left'); else if (s.phase === 'play' && rest.every(p => p.ended)) nextSection(s, now);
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
export function leave(s, id, now) {
  const p = playerOf(s, id); if (!p || (busy(s) && p.out)) return;
  Object.assign(p, { here: false, ready: false }); if (busy(s)) drop(s, [p], now); else if (s.phase === 'lobby') s.players = s.players.filter(x => x !== p);
}
export function gone(s, id, now) { const p = playerOf(s, id); if (p) Object.assign(p, { here: false, goneAt: now, ready: false }); }

export function tick(s, now) { // called when time is up
  if (!busy(s)) return;
  const all = fighters(s), late = all.filter(p => !p.here && now >= p.goneAt + GRACE);
  if (late.length === all.length) return finish(s, null, 'empty');
  if (late.length && all.some(p => p.here)) { drop(s, late, now); return tick(s, now); }
  if (now < s.until) return;
  if (s.phase === 'intro') Object.assign(s, { phase: 'play', began: now, until: now + SECTIONS[s.section].seconds * 1000 }); else nextSection(s, now);
}
export function wakeAt(s) {
  if (!busy(s)) return null; const all = fighters(s), away = all.filter(p => !p.here).map(p => p.goneAt + GRACE);
  return Math.min(s.until, !away.length ? Infinity : away.length === all.length ? Math.max(...away) : Math.min(...away)); // with nobody left, the last one decides
}

export function view(s, id, now) { // everything one player may see; without an id, everything a friend who watches may see
  const me = playerOf(s, id), face = p => ({ name: p.name, look: p.look, here: p.here, ready: p.ready, out: !!p.out, score: p.score, ended: p.ended, done: p.qs?.[s.section]?.filter(q => q.ok !== undefined).length ?? 0 });
  const v = { code: s.code, phase: s.phase, round: s.round, section: s.section, left: s.until && Math.max(0, s.until - now), skill: s.skill, shared: shared(s), place: hasPlace(s), watching: !me, me: me ? face(me) : null, foes: s.players.filter(p => p !== me).map(face) };
  if (s.phase === 'play' && me) v.items = me.qs[s.section].map(q => ({ ...build(s.section, q.id, q.seed).show, ok: q.ok, a: q.a }));
  if (s.phase === 'over') {
    const { winner, why, table } = s.result, own = !!me?.qs, qs = (own ? me : s.players.find(p => p.qs))?.qs; // who did not play sees the questions, but nobody's answers
    v.result = { why, won: winner === null ? null : winner === id, table: table.map(({ id: x, ...p }) => ({ ...p, mine: x === id })) };
    v.review = qs?.map((l, k) => l.map(q => { const b = build(k, q.id, q.seed); return { q: b.show.q ?? b.show.title, code: b.show.code, ok: own ? q.ok === true : undefined, a: own ? q.a : undefined, right: b.right ?? b.solution, why: b.why }; }));
  }
  return v;
}
