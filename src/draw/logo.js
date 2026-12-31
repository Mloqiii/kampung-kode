// The logo is drawn with code: a wau bulan, the Malaysian moon kite, with a command prompt painted on its wing.
const C = { r: '#e0383e', y: '#ffc531', o: '#f2a33a', g: '#1f9d6b', ink: '#20204a' };
const FONT = {
  A: ['.#####.', '#######', '##...##', '##...##', '#######', '#######', '##...##', '##...##', '##...##'],
  C: ['.#####.', '#######', '##...##', '##.....', '##.....', '##.....', '##...##', '#######', '.#####.'],
  D: ['#####..', '######.', '##..###', '##...##', '##...##', '##...##', '##..###', '######.', '#####..'],
  E: ['#######', '#######', '##.....', '######.', '######.', '##.....', '##.....', '#######', '#######'],
  O: ['.#####.', '#######', '##...##', '##...##', '##...##', '##...##', '##...##', '#######', '.#####.'],
  U: ['##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '#######', '.#####.'],
  W: ['##...##', '##...##', '##...##', '##...##', '##.#.##', '#######', '#######', '###.###', '##...##'],
};
// The left half of the kite. The right half is its mirror image.
const KITE = [
  '...........y',
  '.......yyyyy',
  '......y....o',
  '........yyyy',
  'y....yyyrrrr',
  'yyyyyrrrrrrr',
  'yrrgrrrrrrrr',
  '.yrrgrrrrrrr',
  '.yrrrgrrrrrr',
  '..yrrgrrrrrr',
  '...yrrrrrrrr',
  '....yyrrrrrr',
  '......yyyrrr',
  '.........yyo',
  '...........o',
  '..y........o',
  '..yy......oo',
  '..yry....yrr',
  '..yrryyyyrrr',
  '...yrrrrrrrr',
  '...yyrrgrrgr',
  '.....yyrrrrr',
  '.......yyyyy',
  '............',
];

// Both return a list of [x, y, w, h, colour], so the same drawing can become canvas, SVG or PNG.
export function mark(ox = 0, oy = 0) {
  const out = [], r = (x, y, w, c) => out.push([x + ox, y + oy, w, 1, c]);
  KITE.forEach((half, y) => { for (const m of (half + [...half].reverse().join('')).matchAll(/([a-z])\1*/g)) r(m.index, y, m[0].length, C[m[1]]); });
  for (const [x, y, w] of [[7, 6, 2], [8, 7, 2], [9, 8, 2], [8, 9, 2], [7, 10, 2], [13, 10, 4]]) r(x, y, w, C.y);
  return out;
}
export function word(text, ox, oy, face, shade) {
  const out = [];
  for (const [dx, dy, c] of [[1, 1, shade], [0, 1, shade], [1, 0, shade], [0, 0, face]]) [...text].forEach((ch, i) => FONT[ch]?.forEach((row, y) => {
    for (const m of row.matchAll(/#+/g)) out.push([ox + i * 8 + m.index + dx, oy + y + dy, m[0].length, 1, c]);
  }));
  return out;
}
export const full = { w: 62, h: 26, rects: [...mark(1, 1), ...word('WAU', 28, 3, C.r, C.ink), ...word('CODE', 28, 14, C.y, C.ink)] };
export const icon = { w: 24, h: 24, rects: mark() };
export const svg = ({ w, h, rects }, bg = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" role="img" aria-label="Wau Code">${bg}${rects.map(([x, y, a, b, c]) => `<path fill="${c}" d="M${x} ${y}h${a}v${b}h-${a}z"/>`).join('')}</svg>`;
