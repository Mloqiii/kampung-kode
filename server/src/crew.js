// What the team project and the boss raid have in common: a room where two to four friends work together. No network or storage here.
export const MOST = 4, GRACE = 30000; // ms to come back after a lost connection
export const newCrew = (kind, code) => ({ kind, code, phase: 'lobby', round: 0, players: [], until: null });
export const playerOf = (s, id) => s.players.find(p => p.id === id);
export const here = s => s.players.filter(p => p.here);
export const busy = s => s.phase !== 'lobby' && s.phase !== 'over';

export function enter(s, { id, name, look, known }, late) { // `late`: may somebody come in when it has started? Says why not, or null.
  let p = playerOf(s, id);
  if (!p) {
    if (busy(s) && !late) return 'They have already started. Ask for the code of the next round.';
    if (!busy(s)) s.players = here(s); if (s.players.length >= MOST) return 'This room is full. Four friends can play together.';
    s.players.push(p = { id, name, ready: false });
  }
  Object.assign(p, { here: true, goneAt: null, look, known }); return null;
}
export const remove = (s, id) => { s.players = s.players.filter(p => p.id !== id); };
export const canStart = s => !busy(s) && here(s).length > 1 && here(s).every(p => p.ready);
export const late = (s, now) => s.players.filter(p => !p.here && now >= p.goneAt + GRACE);
export const nextGone = s => { const t = s.players.filter(p => !p.here).map(p => p.goneAt + GRACE); return t.length ? Math.min(...t) : Infinity; };
export const faceOf = (s, p, id) => ({ name: p.name, look: p.look, here: p.here, ready: p.ready, mine: p.id === id });
