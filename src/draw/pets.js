// Pets, seen from the side and facing left, like Oyen. x is the middle, y is the ground.
import { P, cat, grid } from './sprites.js';
const two = (a, b) => [a, b];
const art = {
  chicken: [two(['..R.......', '.RWW....W.', 'YWEW...WW.', '..WWWWWWW.', '.RWWWgWWW.', '..WWWWWW..', '...WWWW...', '...Y..Y...', '..YY.YY...'], ['..R.......', '.RWW....W.', 'YWEW...WW.', '..WWWWWWW.', '.RWWWgWWW.', '..WWWWWW..', '...WWWW...', '....YY....', '...YYY....']), { R: P.red, W: P.white, E: P.ink, Y: P.yellowD, g: P.greyL }],
  rabbit: [two(['..W.W.....', '..W.W.....', '..PWP.....', '.WWWW.....', '.WEWWWWWW.', 'pWWWWWWWWW', '..WWWWWWWg', '..WW..WWW.'], ['..W.W.....', '..PWP.....', '.WWWW.....', '.WEWWWWWW.', 'pWWWWWWWWW', '..WWWWWWWg', '.WW....WWW', '..........']), { W: P.white, P: P.pink, p: P.pink, E: P.ink, g: P.greyL }],
  turtle: [two(['.....GGGG...', '...GGdGGdG..', '.LLGdGGdGGG.', 'LELGGGdGGdG.', 'LLLbbbbbbbbL', '...LL...LL..'], ['.....GGGG...', '...GGdGGdG..', '.LLGdGGdGGG.', 'LELGGGdGGdG.', 'LLLbbbbbbbbL', '....LL.LL...']), { G: P.green, d: P.greenD, L: P.leaf, E: P.ink, b: P.yellow }],
  bird: [two(['.KKK....KK..', 'YEKKK..KK...', '..KKKKKKKK..', '...KKWKKKKK.', '....KKKK....'], ['.KKK........', 'YEKKK.......', '..KKKKKKKK..', '...KKWWKKKK.', '....KWWK....']), { K: '#33335e', E: P.white, Y: P.yellow, W: P.white }],
  goat: [two(['..gg..........', '.g.WW.........', '..WWWW......W.', '.WEWWWWWWWWWW.', 'WWWWWWWWWWWWW.', '.WWWWWWoWWWWW.', '..g.WWooWWWWW.', '....WWWWWWWW..', '....W.W..W.W..', '....g.g..g.g..'], ['..gg..........', '.g.WW.........', '..WWWW......W.', '.WEWWWWWWWWWW.', 'WWWWWWWWWWWWW.', '.WWWWWWoWWWWW.', '..g.WWooWWWWW.', '....WWWWWWWW..', '.....WW...WW..', '.....gg...gg..']), { W: '#f4ead8', g: P.greyD, E: P.ink, o: P.wood }],
};
export const petNames = ['cat', ...Object.keys(art)];
export function pet(c, id, x, y, frame = 0, flip = true) {
  if (id === 'cat') return cat(c, x, y, frame, flip);
  const [rows, pal] = art[id], g = rows[frame]; grid(c, g, pal, x - (g[0].length >> 1), y - g.length - (id === 'bird' ? 26 : 0), flip);
}
