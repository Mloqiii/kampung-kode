// Ten problems that work in Python, JavaScript, TypeScript, Lua, C and Java. `values` makes new input for every check, and `answer` works out what must be printed.
// In C there is no easy way to ask a list for its length, so every list comes with n.
const sum = a => a.reduce((x, y) => x + y, 0);
const c = body => `#include <stdio.h>\nint main() {\n${body.split('\n').map(l => '  ' + l).join('\n')}\n  return 0;\n}`;
const java = body => `public class Main {\n    public static void main(String[] args) {\n${body.split('\n').map(l => '        ' + l).join('\n')}\n    }\n}`;
const ts = js => js; // the types of the ready values are known, so the same code is fine

export const problems = [
  { id: 'discount', title: 'The big spender', client: 'Mak Cik Rosnah',
    brief: 'Add up everything in prices. If the total is more than limit, take off (subtract) the discount. Print the final amount: just the number.',
    values: r => { const prices = r.ints(r.int(3, 6), 4, 30), t = sum(prices); return { prices, n: prices.length, limit: t + r.pick([-9, -3, 0, 5]), discount: r.int(3, 9) }; },
    answer: v => { const t = sum(v.prices); return t > v.limit ? t - v.discount : t; },
    python: 'total = sum(prices)\nif total > limit:\n    total -= discount\nprint(total)',
    js: 'let total = 0;\nfor (const p of prices) total += p;\nif (total > limit) total -= discount;\nconsole.log(total);',
    lua: 'local total = 0\nfor _, p in ipairs(prices) do total = total + p end\nif total > limit then total = total - discount end\nprint(total)',
    c: 'int total = 0;\nfor (int i = 0; i < n; i++) { total = total + prices[i]; }\nif (total > limit) { total = total - discount; }\nprintf("%d\\n", total);',
    java: 'int total = 0;\nfor (int p : prices) total += p;\nif (total > limit) total -= discount;\nSystem.out.println(total);' },
  { id: 'hotdays', title: 'Too hot for the goat', client: 'Arun',
    brief: 'temps has one temperature for each day. My goat stays inside when it is hotter than limit. Print how many days that is.',
    values: r => { const temps = r.ints(r.int(5, 9), 26, 38); return { temps, n: temps.length, limit: r.pick(temps) }; },
    answer: v => v.temps.filter(t => t > v.limit).length,
    python: 'print(len([t for t in temps if t > limit]))', js: 'console.log(temps.filter(t => t > limit).length);',
    lua: 'local days = 0\nfor _, t in ipairs(temps) do if t > limit then days = days + 1 end end\nprint(days)',
    c: 'int days = 0;\nfor (int i = 0; i < n; i++) { if (temps[i] > limit) { days++; } }\nprintf("%d\\n", days);',
    java: 'int days = 0;\nfor (int t : temps) if (t > limit) days++;\nSystem.out.println(days);' },
  { id: 'spread', title: 'Cheapest and dearest', client: 'Uncle Lim',
    brief: 'prices holds what different shops ask for the same bicycle. Print the difference between the highest and the lowest price.',
    values: r => { const prices = r.apart(r.int(4, 7), 80, 260); return { prices, n: prices.length }; }, answer: v => Math.max(...v.prices) - Math.min(...v.prices),
    python: 'print(max(prices) - min(prices))', js: 'console.log(Math.max(...prices) - Math.min(...prices));',
    lua: 'local lo, hi = prices[1], prices[1]\nfor _, p in ipairs(prices) do\n  if p < lo then lo = p end\n  if p > hi then hi = p end\nend\nprint(hi - lo)',
    c: 'int lo = prices[0];\nint hi = prices[0];\nfor (int i = 0; i < n; i++) { if (prices[i] < lo) { lo = prices[i]; } if (prices[i] > hi) { hi = prices[i]; } }\nprintf("%d\\n", hi - lo);',
    java: 'int lo = prices[0], hi = prices[0];\nfor (int p : prices) { lo = Math.min(lo, p); hi = Math.max(hi, p); }\nSystem.out.println(hi - lo);' },
  { id: 'even', title: 'Even tables only', client: 'Mei',
    brief: 'tables is a list of table numbers. Add up only the even numbers and print the sum. If there are none, print 0.',
    values: r => { const tables = r.ints(r.int(4, 8), 1, 40); return { tables, n: tables.length }; }, answer: v => sum(v.tables.filter(x => x % 2 === 0)),
    python: 'print(sum(t for t in tables if t % 2 == 0))', js: 'let s = 0;\nfor (const t of tables) if (t % 2 === 0) s += t;\nconsole.log(s);',
    lua: 'local s = 0\nfor _, t in ipairs(tables) do if t % 2 == 0 then s = s + t end end\nprint(s)',
    c: 'int s = 0;\nfor (int i = 0; i < n; i++) { if (tables[i] % 2 == 0) { s = s + tables[i]; } }\nprintf("%d\\n", s);',
    java: 'int s = 0;\nfor (int t : tables) if (t % 2 == 0) s += t;\nSystem.out.println(s);' },
  { id: 'bestday', title: 'The best day', client: 'Kak Priya',
    brief: 'sales has one number for each day. Print which day sold the most. Count like a person: the first day is 1, not 0. No two days are the same.',
    values: r => { const sales = r.apart(r.int(4, 7), 10, 99); return { sales, n: sales.length }; }, answer: v => v.sales.indexOf(Math.max(...v.sales)) + 1,
    python: 'print(sales.index(max(sales)) + 1)', js: 'console.log(sales.indexOf(Math.max(...sales)) + 1);',
    lua: 'local best = 1\nfor i, s in ipairs(sales) do if s > sales[best] then best = i end end\nprint(best)',
    c: 'int best = 0;\nfor (int i = 0; i < n; i++) { if (sales[i] > sales[best]) { best = i; } }\nprintf("%d\\n", best + 1);',
    java: 'int best = 0;\nfor (int i = 0; i < sales.length; i++) if (sales[i] > sales[best]) best = i;\nSystem.out.println(best + 1);' },
  { id: 'saving', title: 'Saving for a scooter', client: 'Adam the gamer',
    brief: 'I have start ringgit. Every day I save daily more. Print how many days it takes until I have at least target.',
    values: r => { const start = r.int(0, 40), daily = r.int(3, 12); return { start, daily, target: start + daily * r.int(4, 15) - r.int(0, daily - 1) }; }, answer: v => Math.ceil((v.target - v.start) / v.daily),
    python: 'days = 0\nwhile start < target:\n    start += daily\n    days += 1\nprint(days)', js: 'let money = start, days = 0;\nwhile (money < target) { money += daily; days++; }\nconsole.log(days);',
    lua: 'local days = 0\nwhile start < target do\n  start = start + daily\n  days = days + 1\nend\nprint(days)',
    c: 'int days = 0;\nwhile (start < target) { start = start + daily; days++; }\nprintf("%d\\n", days);',
    java: 'int days = 0;\nwhile (start < target) { start += daily; days++; }\nSystem.out.println(days);' },
  { id: 'change', title: 'Notes for change', client: 'Mak Cik Rosnah',
    brief: 'Give amount ringgit back with as few notes as you can. You have RM10, RM5 and RM1 notes. Print how many notes you use: one number.',
    values: r => ({ amount: r.int(11, 98) }), answer: v => Math.floor(v.amount / 10) + Math.floor(v.amount % 10 / 5) + v.amount % 5,
    python: 'print(amount // 10 + amount % 10 // 5 + amount % 5)', js: 'console.log(Math.floor(amount / 10) + Math.floor(amount % 10 / 5) + amount % 5);',
    lua: 'print(amount // 10 + amount % 10 // 5 + amount % 5)', c: 'printf("%d\\n", amount / 10 + amount % 10 / 5 + amount % 5);',
    java: 'System.out.println(amount / 10 + amount % 10 / 5 + amount % 5);' },
  { id: 'drinks', title: 'Free drinks', client: 'Jo',
    brief: 'Print one line for every customer from 1 to people. Every customer whose number can be divided by step gets the word Free. For everybody else, print the number.',
    values: r => ({ people: r.int(7, 14), step: r.int(2, 5) }), answer: v => Array.from({ length: v.people }, (_, i) => (i + 1) % v.step ? i + 1 : 'Free').join('\n'),
    python: "for i in range(1, people + 1):\n    print('Free' if i % step == 0 else i)", js: "for (let i = 1; i <= people; i++) console.log(i % step === 0 ? 'Free' : i);",
    lua: "for i = 1, people do\n  if i % step == 0 then print('Free') else print(i) end\nend",
    c: 'for (int i = 1; i <= people; i++) { if (i % step == 0) { printf("Free\\n"); } else { printf("%d\\n", i); } }',
    java: 'for (int i = 1; i <= people; i++) System.out.println(i % step == 0 ? "Free" : i);' },
  { id: 'digits', title: 'The lucky number', client: 'Pak Mat the durian seller',
    brief: 'Add up the digits of ticket and print the sum. For 407 that is 4 + 0 + 7, so 11.',
    values: r => ({ ticket: r.int(1000, 98999) }), answer: v => sum([...String(v.ticket)].map(Number)),
    python: 'print(sum(int(d) for d in str(ticket)))', js: 'let left = ticket, s = 0;\nwhile (left > 0) { s += left % 10; left = Math.floor(left / 10); }\nconsole.log(s);',
    lua: 'local s = 0\nwhile ticket > 0 do\n  s = s + ticket % 10\n  ticket = ticket // 10\nend\nprint(s)',
    c: 'int s = 0;\nwhile (ticket > 0) { s = s + ticket % 10; ticket = ticket / 10; }\nprintf("%d\\n", s);',
    java: 'int s = 0;\nwhile (ticket > 0) { s += ticket % 10; ticket /= 10; }\nSystem.out.println(s);' },
  { id: 'streak', title: 'The winning streak', client: 'Hana',
    brief: 'points has the score of every game. A game is won with more than goal points. Print the longest run of wins in a row.',
    values: r => { const points = r.ints(r.int(7, 10), 1, 20); return { points, n: points.length, goal: r.int(6, 11) }; },
    answer: v => { let best = 0, now = 0; for (const p of v.points) { now = p > v.goal ? now + 1 : 0; best = Math.max(best, now); } return best; },
    python: 'best = now = 0\nfor p in points:\n    now = now + 1 if p > goal else 0\n    best = max(best, now)\nprint(best)',
    js: 'let best = 0, now = 0;\nfor (const p of points) { now = p > goal ? now + 1 : 0; best = Math.max(best, now); }\nconsole.log(best);',
    lua: 'local best, now = 0, 0\nfor _, p in ipairs(points) do\n  if p > goal then now = now + 1 else now = 0 end\n  if now > best then best = now end\nend\nprint(best)',
    c: 'int best = 0;\nint now = 0;\nfor (int i = 0; i < n; i++) { if (points[i] > goal) { now++; } else { now = 0; } if (now > best) { best = now; } }\nprintf("%d\\n", best);',
    java: 'int best = 0, now = 0;\nfor (int p : points) { now = p > goal ? now + 1 : 0; best = Math.max(best, now); }\nSystem.out.println(best);' },
];
export const languages = ['python', 'js', 'ts', 'lua', 'c', 'java'];
const note = { python: '#', js: '//', ts: '//', lua: '--' };
const tidy = s => String(s).replace(/[ \t]+$/gm, '').trim();

export function coding(skill, id, r) {
  const p = problems.find(x => x.id === id), use = v => { if (skill !== 'c') { const { n: _, ...rest } = v; return rest; } return v; }, all = Array.from({ length: 4 }, () => use(p.values(r))), want = all.map(p.answer), ready = Object.keys(all[0]).join(', ');
  return {
    show: { title: p.title, client: p.client, brief: p.brief + (skill === 'c' && 'n' in all[0] ? ' The list has n numbers.' : ''), start: skill === 'c' ? `#include <stdio.h>\nint main() {\n  // ready for you: ${ready}\n  \n  return 0;\n}` : skill === 'java' ? java(`// ready for you: ${ready}\n`) : `${note[skill]} ready for you: ${ready}\n`, given: all, out: String(want[0]) },
    solution: skill === 'c' ? c(p.c) : skill === 'java' ? java(p.java) : skill === 'ts' ? ts(p.js) : p[skill],
    check(a) {
      if (!Array.isArray(a) || a.length !== all.length) return { ok: false };
      const bad = want.findIndex((w, i) => tidy(a[i]) !== tidy(w)); if (bad < 0) return { ok: true };
      return { ok: false, why: bad ? `It works for the first values, but not for ${Object.entries(all[bad]).map(([k, v]) => `${k} = ${JSON.stringify(v)}`).join(' and ')}. Yours printed: ${tidy(a[bad]).slice(0, 200) || '(nothing)'}` : `It should print:\n${want[0]}\nYours printed:\n${tidy(a[0]).slice(0, 200) || '(nothing)'}` };
    },
  };
}
