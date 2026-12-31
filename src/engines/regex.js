// Regex jobs: the player writes one pattern, and it must find the right pieces of every line.
export function readPattern(code) {
  const t = code.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('# '))[0] ?? ''; if (!t) throw new Error('Type a pattern first.');
  const m = /^\/(.+)\/([a-z]*)$/.exec(t); if (m && /[^gimsu]/.test(m[2])) throw new Error('After the last / you can use i, which means: big or small letters are both fine.');
  try { return new RegExp(m ? m[1] : t, [...new Set('g' + (m?.[2] ?? ''))].join('')); } catch (e) { throw new Error(e.message.replace(/^Invalid regular expression: /, 'This pattern cannot be read: ')); }
}
// With ( ) in a job that asks for groups, only the pieces inside the brackets count.
const found = (re, line, groups) => [...line.matchAll(re)].flatMap(m => groups ? m.slice(1) : m[0] === '' ? [] : [m[0]]);
export const pieces = (code, lines) => { const re = readPattern(code); return lines.map(l => found(re, l)); };
const say = a => a.length ? a.map(x => x ?? '(nothing)').join('  |  ') : 'nothing';
export function runRegex(job, code, check) {
  const re = readPattern(code), rows = job.lines.map(([line, want]) => { const got = found(re, line, job.groups), ok = say(got) === say(want); return [ok ? '✓' : '✗', line, say(got), say(want)]; });
  const table = { cols: ['', 'Line', 'You found', 'Wanted'], rows };
  if (!check) return { table };
  const bad = rows.filter(r => r[0] === '✗').length; if (bad) return { ok: false, table, why: `${rows.length - bad} of ${rows.length} lines are right. Look at the lines with ✗.` };
  const miss = job.hidden.find(([line, want]) => say(found(re, line, job.groups)) !== say(want));
  return miss ? { ok: false, table, why: `This works here, but not for a new line:\n${miss[0]}\nWanted: ${say(miss[1])}\nYou found: ${say(found(re, miss[0], job.groups))}` } : { ok: true, table };
}
