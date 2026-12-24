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
Object.assign(art, {
  itik: [two(['..YYY...', '.YEYY...', 'OYYYY..Y', '..YYYYYY', '..YYyyY.', '...YYY..', '...O.O..'], ['..YYY...', '.YEYY...', 'OYYYY..Y', '..YYYYYY', '..YYyyY.', '...YYY..', '....OO..']), { Y: P.yellow, y: P.yellowD, E: P.ink, O: P.orange }],
  kancil: [two(['.b..b.......', '..bbb.......', '.bEbb.....b.', 'kbbbbbbbbbb.', '..wbbbbbbbb.', '...bbwbwbbb.', '...bwwwwbb..', '...b.b..b.b.', '...b.b..b.b.', '...k.k..k.k.'], ['.b..b.......', '..bbb.......', '.bEbb.....b.', 'kbbbbbbbbbb.', '..wbbbbbbbb.', '...bbwbwbbb.', '...bwwwwbb..', '....bb..bb..', '...b.b.b..b.', '...k.k.k..k.']), { b: '#b8713a', w: '#fbe3c0', E: P.ink, k: P.woodD }],
  gajah: [two(['....gggg..........', '...gggGGg.........', '..gEggGGGgggggg...', '..gggggGGggggggg..', '.gggggggggggggggg.', '.gw.ggggggggggggg.', '.g..gggggggggggggg', '.g..gggggggggggg.g', 'gg..gggg....gggg.g', 'g...ggg.....ggg...', '....ggg.....ggg...', '....kkk.....kkk...'], ['....gggg..........', '...gggGGg.........', '..gEggGGGgggggg...', '..gggggGGggggggg..', '.gggggggggggggggg.', '.gw.ggggggggggggg.', '.g..gggggggggggggg', '.g..gggggggggggg.g', '.gg..ggg...gggg..g', '..g...ggg.ggg.....', '......ggg.ggg.....', '......kkk.kkk.....']), { g: '#8fa0b8', G: '#c9a5b8', E: P.ink, w: P.white, k: P.greyD }],
});
export const petNames = ['cat', ...Object.keys(art)];
export function pet(c, id, x, y, frame = 0, flip = true) {
  if (id === 'cat') return cat(c, x, y, frame, flip);
  const [rows, pal] = art[id], g = rows[frame]; grid(c, g, pal, x - (g[0].length >> 1), y - g.length - (id === 'bird' ? 26 : 0), flip);
}
