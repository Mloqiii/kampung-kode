// What a friend may see of your home. The game sends it, and both the server and the friend's game clean it again.
import { crops, fish, homes, levelOf, ranks, things, tidySpots } from './content.js';
import { face } from './together.js';

export const stickers = { // ready-made, so nobody can write something rude: [icon, text]
  bagus: ['star', 'Bagus!'], home: ['home', 'What a lovely home!'], sun: ['sun', 'Have a sunny day!'], makan: ['food', 'Come and eat with me!'],
  juara: ['cup', 'You are a champion!'], fast: ['bolt', 'You are so fast!'], fire: ['flame', 'Your code is on fire!'], play: ['arcade', 'Let’s play soon!'],
};
export const snap = s => ({ look: { ...s.look, hat: s.hat, outfit: s.outfit }, home: s.home, things: s.things, spots: s.spots, garden: s.garden.map(g => g && { id: g.id, grown: g.grown }), caught: Object.keys(s.caught), badges: s.badges.length, xp: s.xp, rank: s.rank, tower: s.tower });
export function tidyHome(m) {
  if (!m || typeof m !== 'object') return null;
  const num = (v, max) => Number.isInteger(v) && v >= 0 ? Math.min(max, v) : 0, list = (v, all) => [...new Set((Array.isArray(v) ? v : []).filter(x => typeof x === 'string' && Object.hasOwn(all, x)))], has = (all, v) => typeof v === 'string' && Object.hasOwn(all, v);
  return { look: face(m.look), home: has(homes, m.home) ? m.home : 'room', things: list(m.things, things), spots: tidySpots(m.spots), garden: (Array.isArray(m.garden) ? m.garden : []).slice(0, 8).map(g => has(crops, g?.id) ? { id: g.id, grown: num(g.grown, crops[g.id].grow) } : null), caught: list(m.caught, fish), badges: num(m.badges, 999), xp: num(m.xp, 1e9), rank: num(m.rank, ranks.length - 1), tower: num(m.tower, 99) };
}
// The drawings of a room expect a game, so make the small picture look like one.
export const asGame = h => ({ ...h, hat: h.look.hat, outfit: h.look.outfit, badges: { length: h.badges }, caught: Object.fromEntries(h.caught.map(f => [f, 1])), level: levelOf(h.xp) });
