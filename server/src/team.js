// A team project: eight parts, and everybody takes one at a time. The code of a part is checked in the browser of the player who wrote it.
// shortcut: the server believes the browser that a part is right. The prizes are small, and a friend would notice. Check it here if prizes ever become valuable.
import { projects } from '../../src/jobs/projects.js';
import { busy, canStart, enter, faceOf, here, late, nextGone, playerOf, remove } from './crew.js';

export const LONG = 8000; // letters in one part
const list = s => projects[s.project].parts;
export const isReady = (s, part) => part.step === 1 || list(s).every(p => p.step > 1 || s.parts[p.id].done);
const free = (s, id) => { for (const x of Object.values(s.parts ?? {})) if (x.by === id && !x.done) x.by = null; };

export const team = {
  join: (s, who) => enter(s, who, true), // somebody may still come and help
  leave(s, id) { free(s, id); remove(s, id); if (busy(s) && !s.players.length) s.phase = 'lobby'; },
  gone(s, id, now) { const p = playerOf(s, id); if (p) Object.assign(p, { here: false, goneAt: now, ready: false }); },
  act(s, id, m, now) {
    const p = playerOf(s, id), part = busy(s) && typeof m.part === 'string' && Object.hasOwn(s.parts, m.part) ? s.parts[m.part] : null;
    if (m.t === 'pick' && !busy(s) && typeof m.project === 'string' && Object.hasOwn(projects, m.project)) { s.project = m.project; if (s.phase === 'over') s.phase = 'lobby'; for (const x of s.players) x.ready = false; }
    else if (m.t === 'ready' && s.phase === 'lobby' && s.project) { p.ready = m.on === true; if (canStart(s)) Object.assign(s, { phase: 'build', round: s.round + 1, began: now, players: here(s), parts: Object.fromEntries(list(s).map(x => [x.id, { by: null, done: null, draft: '' }])) }); }
    else if (m.t === 'take' && part && !part.by && !part.done && isReady(s, list(s).find(x => x.id === m.part))) { free(s, id); part.by = id; }
    else if (m.t === 'drop' && busy(s)) { if (typeof m.text === 'string') for (const x of Object.values(s.parts)) if (x.by === id && !x.done) x.draft = m.text.slice(0, LONG); free(s, id); }
    else if (m.t === 'done' && part?.by === id && !part.done && typeof m.text === 'string' && m.text.trim() && m.text.length <= LONG) {
      part.done = { name: p.name, text: m.text }; part.draft = '';
      if (Object.values(s.parts).every(x => x.done)) { Object.assign(s, { phase: 'over', took: now - s.began }); for (const x of s.players) x.ready = false; }
    } else return false;
    return true;
  },
  tick(s, now) { for (const p of late(s, now)) free(s, p.id); },
  wakeAt(s) { const t = nextGone({ players: s.players.filter(p => busy(s) && Object.values(s.parts).some(x => x.by === p.id && !x.done)) }); return t; },
  view: (s, id) => ({ project: s.project ?? null, took: s.took, players: s.players.map(p => ({ ...faceOf(s, p, id), part: busy(s) ? list(s).find(x => s.parts[x.id].by === p.id && !s.parts[x.id].done)?.id ?? null : null, done: s.parts ? Object.values(s.parts).filter(x => x.done && x.by === p.id).length : 0 })),
    parts: s.parts && s.phase !== 'lobby' ? list(s).map(({ id: x, step }) => { const { by, done, draft } = s.parts[x]; return { id: x, step, open: isReady(s, list(s).find(q => q.id === x)), by: by && !done ? playerOf(s, by)?.name ?? null : null, mine: by === id && !done, who: done?.name, text: done?.text, draft: done ? undefined : draft }; }) : null }),
  prizes: s => s.players.map(p => [p.id, Object.values(s.parts).filter(x => x.by === p.id).length]).filter(x => x[1]).map(([id, n]) => ({ id, won: 1, money: Math.min(500, 100 + n * 50), xp: 30 + n * 15 })),
};
