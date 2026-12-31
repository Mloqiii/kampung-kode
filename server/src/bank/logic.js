// Section 3. The numbers are new every time, so one entry gives many questions. `a` is what must be typed.
// [skill or 'mix', id, r => ({ q, code?, a, why, sql? })]
import { food, names, towns } from './dice.js';
const sum = a => a.reduce((x, y) => x + y, 0), first = n => n.split(' ')[0];
const loop = { // the same small program in every language: [n, step, start] => code
  java: (n, k, s) => `public class Main {\n  public static void main(String[] args) {\n    int x = ${s};\n    for (int i = 1; i <= ${n}; i++) {\n      if (i % 2 == 0) x += ${k};\n    }\n    System.out.println(x);\n  }\n}`,
  python: (n, k, s) => `x = ${s}\nfor i in range(1, ${n + 1}):\n    if i % 2 == 0:\n        x += ${k}\nprint(x)`,
  js: (n, k, s) => `let x = ${s};\nfor (let i = 1; i <= ${n}; i++) {\n  if (i % 2 === 0) x += ${k};\n}\nconsole.log(x);`,
  ts: (n, k, s) => `let x: number = ${s};\nfor (let i = 1; i <= ${n}; i++) {\n  if (i % 2 === 0) x += ${k};\n}\nconsole.log(x);`,
  lua: (n, k, s) => `local x = ${s}\nfor i = 1, ${n} do\n  if i % 2 == 0 then x = x + ${k} end\nend\nprint(x)`,
  c: (n, k, s) => `#include <stdio.h>\nint main() {\n  int x = ${s};\n  for (int i = 1; i <= ${n}; i++) {\n    if (i % 2 == 0) x = x + ${k};\n  }\n  printf("%d", x);\n  return 0;\n}`,
};
const until = {
  java: (a, b) => `public class Main {\n  public static void main(String[] args) {\n    int x = ${a}, n = 0;\n    while (x > ${b}) {\n      x = x / 2;\n      n++;\n    }\n    System.out.println(n);\n  }\n}`,
  python: (a, b) => `x = ${a}\nn = 0\nwhile x > ${b}:\n    x = x // 2\n    n += 1\nprint(n)`,
  js: (a, b) => `let x = ${a}, n = 0;\nwhile (x > ${b}) {\n  x = Math.floor(x / 2);\n  n++;\n}\nconsole.log(n);`,
  ts: (a, b) => `let x = ${a}, n = 0;\nwhile (x > ${b}) {\n  x = Math.floor(x / 2);\n  n++;\n}\nconsole.log(n);`,
  lua: (a, b) => `local x, n = ${a}, 0\nwhile x > ${b} do\n  x = x // 2\n  n = n + 1\nend\nprint(n)`,
  c: (a, b) => `#include <stdio.h>\nint main() {\n  int x = ${a};\n  int n = 0;\n  while (x > ${b}) {\n    x = x / 2;\n    n++;\n  }\n  printf("%d", n);\n  return 0;\n}`,
};
const pick = {
  java: (l, k) => `public class Main {\n  public static void main(String[] args) {\n    int[] a = {${l.join(', ')}};\n    System.out.println(a[${k}] + a.length);\n  }\n}`,
  python: (l, k) => `a = [${l.join(', ')}]\nprint(a[${k}] + len(a))`, js: (l, k) => `const a = [${l.join(', ')}];\nconsole.log(a[${k}] + a.length);`, ts: (l, k) => `const a: number[] = [${l.join(', ')}];\nconsole.log(a[${k}] + a.length);`,
  lua: (l, k) => `local a = {${l.join(', ')}}\nprint(a[${k}] + #a)`, c: (l, k) => `#include <stdio.h>\nint main() {\n  int a[] = {${l.join(', ')}};\n  printf("%d", a[${k}] + ${l.length});\n  return 0;\n}`,
};
const code = Object.keys(loop).flatMap(s => [
  [s, 'loop', r => { const n = r.int(5, 11), k = r.int(2, 6), x = r.int(0, 9); return { q: 'What does this print?', code: loop[s](n, k, x), a: x + k * Math.floor(n / 2), why: `Only even numbers count, and there are ${Math.floor(n / 2)} of them.` }; }],
  [s, 'half', r => { const a = r.int(40, 200), b = r.int(1, 6); let x = a, n = 0; while (x > b) { x = Math.floor(x / 2); n++; } return { q: 'What does this print?', code: until[s](a, b), a: n, why: `x is cut in half ${n} times before it is no longer above ${b}.` }; }],
  [s, 'index', r => { const l = r.apart(r.int(4, 6), 2, 30), k = r.int(1, 3), at = s === 'lua' ? k - 1 : k; return { q: 'What does this print?', code: pick[s](l, k), a: l[at] + l.length, why: s === 'lua' ? 'Lua starts counting at 1.' : 'The first place in a list has number 0.' }; }],
]);
const rows = (r, n) => r.some(names, n).map(x => [first(x), r.pick(towns.slice(0, 3)), r.int(18, 60)]);
const show = l => `name | town | age\n${l.map(x => x.join(' | ')).join('\n')}`, sql = (l, q) => ({ code: `${show(l)}\n\n${q}`, sql: [`CREATE TABLE people (name TEXT, town TEXT, age INTEGER); INSERT INTO people VALUES ${l.map(x => `('${x[0]}','${x[1]}',${x[2]})`).join(',')};`, q] });
const tables = [
  ['sql', 'where', r => { const l = rows(r, 6), k = r.int(25, 45); return { q: 'The table people is shown first. What number does the query give?', ...sql(l, `SELECT COUNT(*) FROM people WHERE age > ${k};`), a: l.filter(x => x[2] > k).length, why: `It counts the rows with an age above ${k}. ${k} itself does not count.` }; }],
  ['sql', 'sorted', r => { const l = r.until(() => rows(r, 5), x => new Set(x.map(y => y[2])).size === 5), k = r.int(1, 3), s = [...l].sort((a, b) => b[2] - a[2]); return { q: 'The table people is shown first. Which name does the query give?', ...sql(l, `SELECT name FROM people ORDER BY age DESC LIMIT 1 OFFSET ${k};`), a: s[k][0], why: `OFFSET ${k} skips the ${k} oldest.` }; }],
  ['sql', 'groups', r => { const l = rows(r, 7), n = t => l.filter(x => x[1] === t).length, k = 2; return { q: 'The table people is shown first. How many rows does the query give?', ...sql(l, `SELECT town FROM people GROUP BY town HAVING COUNT(*) >= ${k};`), rows: true, a: [...new Set(l.map(x => x[1]))].filter(t => n(t) >= k).length, why: 'One row for every town with two or more people.' }; }],
];
const git = [
  ['git', 'commits', r => { const a = r.int(2, 5), b = r.int(1, 4), n = r.int(1, a - 1); return { q: `main has ${a} commits. You make a branch from main and commit ${b} time${b > 1 ? 's' : ''} there. Then you run git reset --hard HEAD~${Math.min(n, b)} on the branch. How many commits does git log show on the branch now?`, a: a + b - Math.min(n, b), why: 'A branch starts with every commit of main. HEAD~n goes n commits back.' }; }],
  ['git', 'files', r => { const all = r.int(5, 9), add = r.int(2, 4), back = r.int(1, add - 1); return { q: `You changed ${all} files that Git knows. You git add ${add} of them. Then you run git restore --staged on ${back} of those. How many files go into the next git commit?`, a: add - back, why: 'Only staged files are committed.' }; }],
  ['git', 'behind', r => { const a = r.int(1, 6), b = r.int(1, 6); return { q: `Your branch has ${a} commit${a > 1 ? 's' : ''} that the server does not have. The server has ${b} that you do not have. You run git pull, and it makes a merge commit. How many commits will git push send now?`, a: a + 1, why: 'Your own commits, and the new merge commit.' }; }],
];
const linux = [
  ['linux', 'pipe', r => { const l = r.mix([...r.some(towns, 4), ...r.some(towns, 3)]); return { q: 'towns.txt is shown first. What does the command print?', code: `${l.join('\n')}\n\n$ sort towns.txt | uniq | wc -l`, run: ['towns.txt', l, 'sort towns.txt | uniq | wc -l'], a: new Set(l).size, why: 'uniq drops repeated lines, wc -l counts what is left.' }; }],
  ['linux', 'head', r => { const l = r.some(food, 6), k = r.int(3, 5); return { q: 'food.txt is shown first. What does the command print?', code: `${l.join('\n')}\n\n$ head -n ${k} food.txt | tail -n 1`, run: ['food.txt', l, `head -n ${k} food.txt | tail -n 1`], a: l[k - 1], why: `The last one of the first ${k} lines is line ${k}.` }; }],
  ['linux', 'mode', r => { const m = r.some([6, 7, 5, 4, 0], 3), bits = x => (x & 4 ? 'r' : '-') + (x & 2 ? 'w' : '-') + (x & 1 ? 'x' : '-'); return { q: `ls -l shows -${m.map(bits).join('')} for a file. Which three digits would you give to chmod to get the same?`, a: m.join(''), why: 'r is 4, w is 2 and x is 1. Add them up for owner, group and others.' }; }],
];
const regex = [
  ['regex', 'count', r => { const w = Array.from({ length: 5 }, () => r.pick(['a', 'b', 'c', '']) + r.int(1, 999)), t = w.join(' '); return { q: `How many matches does \\b\\d{2,3}\\b find in this text?`, code: t, re: ['\\b\\d{2,3}\\b', t], a: (t.match(/\b\d{2,3}\b/g) ?? []).length, why: '\\b needs an edge before the first digit, so a letter there stops it.' }; }],
  ['regex', 'greedy', r => { const [x, y] = r.some(['teh', 'kopi', 'milo', 'laksa', 'satay'], 2), t = `<${x}><${y}>`; return { q: 'What does the pattern <.+?> find first in this text? Type exactly that piece.', code: t, a: `<${x}>`, first: ['<.+?>', t], why: 'The ? after + makes it take as little as it can.' }; }],
  ['regex', 'swap', r => { const [a, b] = r.apart(2, 10, 99); return { q: 'The pattern is (\\d+)-(\\d+). What is in group 2?', code: `Table ${a}-${b}`, a: b, why: 'Groups are counted by their opening bracket.' }; }],
];
const web = [
  ['web', 'box', r => { const w = 10 * r.int(10, 30), p = r.int(5, 20), b = r.int(1, 5); return { q: 'How many pixels wide is the box on the screen, with its border? (box-sizing is content-box.)', code: `div {\n  width: ${w}px;\n  padding: ${p}px;\n  border: ${b}px solid black;\n}`, a: w + 2 * (p + b), why: 'The padding and the border are added on both sides.' }; }],
  ['web', 'rank', r => { const c = r.some(['red', 'blue', 'green', 'gold'], 3); return { q: 'The page has <p id="a" class="b">Hello</p>. Which colour is the text?', code: `${r.mix([`#a { color: ${c[0]}; }`, `.b { color: ${c[1]}; }`, `p { color: ${c[2]}; }`]).join('\n')}`, a: c[0], why: 'An id beats a class, and a class beats a tag, in any order.' }; }],
  ['web', 'rem', r => { const f = r.pick([10, 16, 20]), k = r.pick([1.5, 2, 2.5, 3]); return { q: 'How big is the h1 text, in px?', code: `html { font-size: ${f}px; }\nmain { font-size: ${f + 4}px; }\nmain h1 { font-size: ${k}rem; }`, a: f * k, why: 'rem always looks at the html tag, not at the parent.' }; }],
];
const mix = [
  ['mix', 'row', r => { const s = r.int(1, 9), k = r.int(2, 9), l = [0, 1, 2, 3, 4].map(i => s + k * i); return { q: `Which number comes next?\n${l.join(', ')}, …`, a: s + k * 5, why: `Add ${k} every time.` }; }],
  ['mix', 'grow', r => { const s = r.int(1, 12), k = r.int(1, 4), l = [s]; for (let i = 1; i < 6; i++) l.push(l.at(-1) + k * i); return { q: `Which number comes next?\n${l.slice(0, 5).join(', ')}, …`, a: l[5], why: `The steps grow: ${k}, ${2 * k}, ${3 * k} and so on.` }; }],
  ['mix', 'fib', r => { const l = r.ints(2, 1, 7); while (l.length < 7) l.push(l.at(-1) + l.at(-2)); return { q: `Which number comes next?\n${l.slice(0, 6).join(', ')}, …`, a: l[6], why: 'Every number is the sum of the two before it.' }; }],
  ['mix', 'double', r => { const s = r.int(2, 9), k = r.int(1, 5), l = [s]; while (l.length < 6) l.push(l.at(-1) * 2 - k); return { q: `Which number comes next?\n${l.slice(0, 5).join(', ')}, …`, a: l[5], why: `Double it, then take away ${k}.` }; }],
  ['mix', 'line', r => { const n = r.some(names, 4).map(first); return { q: `${n[1]} stands right behind ${n[0]}. ${n[2]} stands right behind ${n[1]}. ${n[3]} stands right in front of ${n[0]}. Who is first in the line?`, a: n[3], why: `The line is ${[n[3], n[0], n[1], n[2]].join(', ')}.` }; }],
  ['mix', 'older', r => { const n = r.some(names, 4).map(first), s = r.mix([`${n[0]} is older than ${n[1]}.`, `${n[1]} is older than ${n[2]}.`, `${n[2]} is older than ${n[3]}.`]), low = r.pick([0, 1]); return { q: `${s.join(' ')} Who is the ${low ? 'youngest' : 'second oldest'}?`, a: low ? n[3] : n[1], why: `From old to young: ${n.join(', ')}.` }; }],
  ['mix', 'clock', r => { const h = r.int(8, 12), m = 5 * r.int(0, 11), k = 5 * r.int(8, 30), t = h * 60 + m + k, two = x => String(x).padStart(2, '0'); return { q: `The bus leaves at ${two(h)}:${two(m)} and the ride takes ${k} minutes. When does it arrive? Type it like 09:05.`, a: `${two(Math.floor(t / 60))}:${two(t % 60)}`, why: `${k} minutes is ${Math.floor(k / 60)} h ${k % 60} min.` }; }],
  ['mix', 'binary', r => { const n = r.int(5, 31); return { q: `What is the binary number ${n.toString(2)} in normal numbers?`, a: n, why: 'From the right, the places are worth 1, 2, 4, 8 and 16.' }; }],
  ['mix', 'truth', r => { const v = r.ints(3, 0, 1).map(Boolean), a = (v[0] || v[1]) && !v[2]; return { q: `A is ${v[0]}, B is ${v[1]} and C is ${v[2]}. What is (A or B) and not C? Type true or false.`, a: String(a), why: 'Brackets first, then not, then and.' }; }],
  ['mix', 'shake', r => { const n = r.int(4, 9); return { q: `${n} friends meet at the kopitiam. Everybody shakes hands with everybody else once. How many handshakes are there?`, a: n * (n - 1) / 2, why: `${n} × ${n - 1}, divided by 2 because a handshake needs two people.` }; }],
  ['mix', 'sock', r => { const c = r.some(['red', 'blue', 'green', 'white', 'black'], r.int(3, 5)); return { q: `A dark drawer has many ${c.slice(0, -1).join(', ')} and ${c.at(-1)} socks. How many must you take to be sure of two with the same colour?`, a: c.length + 1, why: `After ${c.length} socks they could all be different. One more makes a pair.` }; }],
  ['mix', 'work', r => { const p = r.int(2, 5), d = r.int(2, 6), k = r.pick([2, 3]); return { q: `${p} cooks need ${d * k} hours to make the food for a wedding. How many hours do ${p * k} cooks need, if everybody works equally fast?`, a: d, why: `${k} times as many cooks need ${k} times less time.` }; }],
  ['mix', 'discount', r => { const p = 20 * r.int(2, 10), a = r.pick([10, 20, 50]), b = r.pick([5, 10]); return { q: `A shirt costs RM${p}. First you get ${a}% off, and then RM${b} off. How many ringgit do you pay?`, a: p * (100 - a) / 100 - b, why: `RM${p} minus ${a}% is RM${p * (100 - a) / 100}.` }; }],
  ['mix', 'sum', r => { const a = r.apart(3, 1, 9), n = [a[0] + a[1], a[1] + a[2], a[0] + a[2]]; return { q: `A + B = ${n[0]}\nB + C = ${n[1]}\nA + C = ${n[2]}\nWhat is A + B + C?`, a: sum(a), why: 'Add all three lines and divide by 2.' }; }],
];
export const logic = Object.fromEntries([...code, ...tables, ...git, ...linux, ...regex, ...web, ...mix].map(([s, id, make]) => [`${s}.${id}`, { skill: s, make }]));
const tidy = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ').replace(/^["'“”]|["'“”.]$/g, '');
export function logical(id, r) { const x = logic[id].make(r); return { show: { q: x.q, code: x.code }, raw: x, right: String(x.a), why: x.why, check: a => ({ ok: (typeof a === 'string' || typeof a === 'number') && tidy(a) === tidy(x.a) }) }; }
