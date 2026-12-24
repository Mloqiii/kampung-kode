// The logo is drawn with code: a kampung house whose wall is a terminal screen.
const C = { roof: '#e0383e', roofDark: '#a81f3a', trim: '#ffc531', wood: '#f2a33a', woodDark: '#b8651f', screen: '#20204a', prompt: '#4be08a', post: '#7a4322', grass: '#1f9d6b', ink: '#20204a', white: '#ffffff' };
const FONT = {
  A: ['.#####.', '#######', '##...##', '##...##', '#######', '#######', '##...##', '##...##', '##...##'],
  D: ['#####..', '######.', '##..###', '##...##', '##...##', '##...##', '##..###', '######.', '#####..'],
  E: ['#######', '#######', '##.....', '######.', '######.', '##.....', '##.....', '#######', '#######'],
  G: ['.#####.', '#######', '##...##', '##.....', '##.####', '##.####', '##...##', '#######', '.#####.'],
  K: ['##...##', '##..###', '##.###.', '#####..', '####...', '#####..', '##.###.', '##..###', '##...##'],
  M: ['##...##', '###.###', '#######', '#######', '##.#.##', '##...##', '##...##', '##...##', '##...##'],
  N: ['##...##', '###..##', '####.##', '#######', '#######', '##.####', '##..###', '##...##', '##...##'],
  O: ['.#####.', '#######', '##...##', '##...##', '##...##', '##...##', '##...##', '#######', '.#####.'],
  P: ['######.', '#######', '##...##', '##...##', '#######', '######.', '##.....', '##.....', '##.....'],
  U: ['##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '#######', '.#####.'],
};

// Both return a list of [x, y, w, h, colour], so the same drawing can become canvas, SVG or PNG.
export function mark(ox = 0, oy = 0) {
  const out = [], r = (x, y, w, h, c) => out.push([x + ox, y + oy, w, h, c]);
  for (const s of [0, 1, 2]) { r(9 + s, s, 1, 1, C.trim); r(14 - s, s, 1, 1, C.trim); }
  for (let i = 0; i < 8; i++) r(10 - i, 3 + i, 4 + i * 2, 1, i % 3 === 2 ? C.roofDark : C.roof);
  r(2, 11, 20, 1, C.trim);
  r(4, 12, 16, 9, C.wood); r(4, 20, 16, 1, C.woodDark); r(5, 13, 14, 6, C.screen);
  r(7, 13, 1, 1, C.prompt); r(8, 14, 1, 1, C.prompt); r(9, 15, 1, 1, C.prompt); r(8, 16, 1, 1, C.prompt); r(7, 17, 1, 1, C.prompt);
  r(11, 17, 4, 1, C.prompt);
  for (const x of [5, 11, 17]) r(x, 21, 2, 2, C.post);
  r(1, 23, 22, 1, C.grass);
  return out;
}
export function word(text, ox, oy, face, shade) {
  const out = [];
  for (const [dx, dy, c] of [[1, 1, shade], [0, 1, shade], [1, 0, shade], [0, 0, face]]) [...text].forEach((ch, i) => FONT[ch]?.forEach((row, y) => {
    for (const m of row.matchAll(/#+/g)) out.push([ox + i * 8 + m.index + dx, oy + y + dy, m[0].length, 1, c]);
  }));
  return out;
}
export const full = { w: 86, h: 26, rects: [...mark(1, 1), ...word('KAMPUNG', 28, 3, C.roof, C.ink), ...word('KODE', 28, 14, C.trim, C.ink)] };
export const icon = { w: 24, h: 24, rects: mark() };
export const svg = ({ w, h, rects }, bg = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" role="img" aria-label="Kampung Kode">${bg}${rects.map(([x, y, a, b, c]) => `<path fill="${c}" d="M${x} ${y}h${a}v${b}h-${a}z"/>`).join('')}</svg>`;
