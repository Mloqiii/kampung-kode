// Walking in one town with friends. The game and the server both use these rules.
// Only starts, turns and stops are sent. In between, everybody works out where a friend is.
import { hats, outfits, vehicles } from './content.js';

export const WIDTH = 2250, EDGE = 12, SPEED = 78, MOST = 8;
export const calls = ['Hi!', 'Follow me!', 'Let’s duel!', 'Good job!', 'Haha!', 'Bye!']; // ready-made, so nobody can write something rude
export const cheers = ['Good job!', 'You can do it!', 'So close!', 'Wow!']; // from friends who watch a duel

const num = (v, max) => Number.isInteger(v) && v >= 0 && v <= max ? v : 0, own = (all, v, d) => typeof v === 'string' && Object.hasOwn(all, v) ? v : d;
export const inside = x => Math.max(EDGE, Math.min(WIDTH - EDGE, x));
export const face = l => ({ skin: num(l?.skin, 3), hair: num(l?.hair, 4), shirt: num(l?.shirt, 5), hat: own(hats, l?.hat, 'none'), outfit: own(outfits, l?.outfit, 'plain') });
// Whatever another computer says becomes something that can be drawn.
export const tidy = m => ({ x: Number.isFinite(m.x) ? Math.round(inside(m.x)) : 160, dir: Math.sign(m.dir) || 0, left: m.left === true, ride: own(vehicles, m.ride, 'walk'), look: face(m.look) });
export const where = (p, ms) => inside(p.x + p.dir * SPEED * vehicles[p.ride].speed * Math.max(0, ms) / 1000);
