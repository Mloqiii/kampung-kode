// A boss raid: everybody gets their own questions, and every good answer hits the same monster. Mistakes cost a heart of the whole team.
import { build, idsFor } from './bank/index.js';
import { busy, canStart, enter, faceOf, here, late, nextGone, playerOf, remove } from './crew.js';

export const BOSSES = ['pasta', 'crab', 'bat', 'screen'], HP = 8, TIME = 5 * 60e3, INTRO = 5000, TEAM = 6000; // health for each player; two good answers within TEAM ms hit together
export const QUIZ = 0, PUZZLE = 2;

function next(s, p, seed) { // a question this player did not have in this fight
  const section = s.shield ? PUZZLE : QUIZ, all = [...new Set((p.known.length ? p.known : ['sql', 'git', 'linux']).flatMap(k => idsFor(section, k)))], left = all.filter(id => !p.had.includes(id)), from = left.length ? left : all, id = from[seed() % from.length];
  p.had.push(id); p.q = { id, section, seed: seed(), n: p.n = p.n + 1 };
}
const finish = (s, won) => { Object.assign(s, { phase: 'over', won, until: null, shield: null }); for (const p of s.players) Object.assign(p, { ready: false, q: null }); };
const tell = (s, p, what, n = 0) => { s.event = { n: (s.event?.n ?? 0) + 1, who: p.name, what, hit: n }; };

export const raid = {
  join: (s, who) => enter(s, who, false),
  leave(s, id) { remove(s, id); if (!busy(s)) return; if (!s.players.length) return finish(s, false); s.hp = Math.max(1, s.hp - HP / 2); if (s.shield) s.shield = Math.min(s.shield, s.players.length); }, // the monster is a little smaller for a smaller team
  gone(s, id, now) { const p = playerOf(s, id); if (p) Object.assign(p, { here: false, goneAt: now, ready: false }); },
  act(s, id, m, now, seed) {
    const p = playerOf(s, id);
    if (m.t === 'ready' && !busy(s)) {
      p.ready = m.on === true; if (!canStart(s)) return true;
      s.players = here(s); const n = s.players.length, others = BOSSES.filter(b => b !== s.boss);
      Object.assign(s, { phase: 'intro', round: s.round + 1, boss: others[seed() % others.length], hp: n * HP, full: n * HP, hearts: 2 + n * 2, most: 2 + n * 2, shield: null, broke: false, won: null, last: null, event: null, until: now + INTRO });
      for (const x of s.players) Object.assign(x, { q: null, n: 0, had: [], hits: 0, right: 0, ready: false });
    } else if (m.t === 'next' && s.phase === 'fight' && !p.q) next(s, p, seed);
    else if (m.t === 'answer' && s.phase === 'fight' && p.q && m.n === p.q.n && now < s.until) {
      const { section, id: q, seed: k } = p.q, b = build(section, q, k), { ok } = b.check(m.a); p.q = null;
      const reply = { ok, right: b.right, why: b.why };
      if (!ok) { if (section === QUIZ) { s.hearts--; tell(s, p, 'ouch'); if (s.hearts <= 0) finish(s, false); } else tell(s, p, 'miss'); return reply; }
      p.right++;
      if (s.shield) { if (section === PUZZLE) { s.shield--; tell(s, p, s.shield ? 'crack' : 'break'); if (!s.shield) s.shield = null; } else tell(s, p, 'bounce'); return reply; }
      const together = s.last && s.last.id !== id && now - s.last.at < TEAM, hit = (section === PUZZLE ? 2 : 1) + (together ? 1 : 0); s.last = { id, at: now };
      p.hits += Math.min(hit, s.hp); s.hp -= hit; tell(s, p, together ? 'together' : 'hit', hit); if (s.hp <= 0) { s.hp = 0; finish(s, true); return reply; }
      if (!s.broke && s.hp <= s.full / 2) { s.broke = true; s.shield = s.players.length; s.event.shield = true; } // one puzzle for each player
      return reply;
    } else return false;
    return true;
  },
  tick(s, now, seed) {
    if (!busy(s)) return;
    for (const p of late(s, now)) raid.leave(s, p.id);
    if (!busy(s) || now < s.until) return;
    if (s.phase === 'intro') { Object.assign(s, { phase: 'fight', until: now + TIME }); for (const p of s.players) next(s, p, seed); } else finish(s, false);
  },
  wakeAt: s => busy(s) ? Math.min(s.until, nextGone(s)) : Infinity,
  view(s, id, now) {
    const me = playerOf(s, id), q = me?.q && s.phase === 'fight' ? build(me.q.section, me.q.id, me.q.seed).show : null;
    return { boss: s.boss, hp: s.hp, full: s.full, hearts: s.hearts, most: s.most, shield: s.shield, won: s.won, event: s.event, left: s.until && Math.max(0, s.until - now), players: s.players.map(p => ({ ...faceOf(s, p, id), hits: p.hits ?? 0, right: p.right ?? 0, busy: !!p.q })), q: q && { ...q, n: me.q.n, puzzle: me.q.section === PUZZLE } };
  },
  prizes: s => s.players.map(p => ({ id: p.id, won: s.won ? 1 : 0, money: p.right ? s.won ? 120 : 30 : 0, xp: p.right ? s.won ? 60 : 15 : 0 })), // somebody who did nothing gets nothing
};
