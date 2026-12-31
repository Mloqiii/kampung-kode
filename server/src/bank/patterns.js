// Regex scenarios. The wanted pieces come from our own pattern, on lines that are new for every player.
import { names, towns } from './dice.js';
const two = n => String(n).padStart(2, '0'), letters = (r, n) => Array.from({ length: n }, () => r.pick([...'ABCDEFGHJKLMNPQRSTVWXY'])).join('');

export const patterns = {
  times: { title: 'When do we meet?', client: 'Mei', brief: 'Find every time, like 09:30 or 18:05. A time has two digits, a colon and two digits.', solution: '\\b\\d{2}:\\d{2}\\b',
    line: r => r.pick([`Meet at ${two(r.int(8, 21))}:${two(r.int(0, 59))} please`, `Open ${two(r.int(6, 10))}:00 to ${r.int(18, 22)}:30`, `Table ${r.int(1, 9)}: ${r.int(2, 9)} people`, `Ratio ${r.int(1, 9)}:${r.int(1, 9)} for the syrup`]) },
  prices: { title: 'All the prices', client: 'Mak Cik Rosnah', brief: 'Find every price that starts with RM, like RM5 or RM12.50. Take the sen too when they are there.', solution: 'RM\\d+(?:\\.\\d{2})?',
    line: r => r.pick([`Laksa RM${r.int(5, 12)}.${two(r.int(1, 99))} today`, `RM${r.int(2, 9)} for one, RM${r.int(10, 40)} for five`, `Call ${r.int(100, 999)} for a table`, `The RM sign and ${r.int(2, 90)} chairs`]) },
  plates: { title: 'Car plates', client: 'Uncle Lim', brief: 'Find every car plate: 3 big letters, a space, and then 1 to 4 digits, like VBA 1234.', solution: '\\b[A-Z]{3} \\d{1,4}\\b',
    line: r => r.pick([`${letters(r, 3)} ${r.int(1, 9999)} is parked outside`, `Wash ${letters(r, 3)} ${r.int(10, 999)} and ${letters(r, 3)} ${r.int(1000, 9999)}`, `Room ${letters(r, 1)} ${r.int(1, 99)} is free`, `Engine ${letters(r, 2)} ${r.int(1, 99)}`]) },
  tags: { title: 'What is trending?', client: 'Adam the gamer', brief: 'Find every hashtag: a # and then letters, digits or _. Take the # too.', solution: '#\\w+',
    line: r => r.pick([`Lunch in #${r.pick(towns)} was great`, `#game${r.int(1, 99)} with #${r.pick(names).split(' ')[0]}`, `I am # ${r.int(1, 9)} in the queue`, `Nothing new in ${r.pick(towns)}`]) },
  dates: { title: 'Dates in the diary', client: 'Kak Priya', brief: 'Find every date like 2026-08-31: 4 digits, 2 digits and 2 digits, with a - between them.', solution: '\\b\\d{4}-\\d{2}-\\d{2}\\b',
    line: r => r.pick([`Paid on ${r.int(2020, 2029)}-${two(r.int(1, 12))}-${two(r.int(1, 28))}`, `From ${r.int(2020, 2024)}-0${r.int(1, 9)}-1${r.int(0, 9)} to 2025-${r.int(10, 12)}-2${r.int(0, 8)}`, `Call 05-${r.int(200, 299)}-${r.int(1000, 9999)}`, `Seat ${r.int(10, 99)}-${r.int(10, 99)}`]) },
  mails: { title: 'Letters for everybody', client: 'Jo', brief: 'Find every email address that ends with .my, like mei@kedai.my. The name before the @ has letters, digits or dots.', solution: '[\\w.]+@\\w+\\.my\\b',
    line: r => { const n = r.pick(names).split(' ')[0].toLowerCase(); return r.pick([`Write to ${n}@kedai.my now`, `${n}.${r.int(1, 99)}@pasar.my or ${n}@tasik.my`, `${n}@shop.com is old`, `${n} is @ the ${r.pick(towns)} market`]); } },
};
export const found = (re, line) => [...line.matchAll(re)].filter(m => m[0]).map(m => m[0]);
export function pattern(id, r) {
  const p = patterns[id], re = new RegExp(p.solution, 'g'), set = n => r.until(() => Array.from({ length: n }, () => p.line(r)), a => new Set(a).size === n && a.some(l => found(re, l).length) && a.some(l => !found(re, l).length)), lines = [...set(4), ...set(5)], want = lines.map(l => found(re, l));
  return {
    show: { title: p.title, client: p.client, brief: p.brief, start: '', lines: lines.slice(0, 4).map((l, i) => [l, want[i]]), more: lines.slice(4) }, solution: p.solution,
    check(a) {
      if (!Array.isArray(a) || a.length !== lines.length) return { ok: false };
      const bad = want.findIndex((w, i) => JSON.stringify(a[i]) !== JSON.stringify(w)); if (bad < 0) return { ok: true };
      return { ok: false, why: bad < 4 ? 'Not every line is right yet. Look at the lines with ✗.' : `This works here, but not for a new line:\n${lines[bad]}` };
    },
  };
}
