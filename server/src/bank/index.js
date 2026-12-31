// All duel questions. A question is stored as an id and a seed, and is made again from those two whenever it is needed.
import { choice, choices } from './choices.js';
import { coding, languages, problems } from './coding.js';
import { database, queries } from './database.js';
import { dice } from './dice.js';
import { logic, logical } from './logic.js';
import { page, pages } from './pages.js';
import { pattern, patterns } from './patterns.js';
import { git, linux, terminal } from './terminal.js';

export const skills = ['sql', 'git', 'linux', 'python', 'js', 'web', 'lua', 'ts', 'c', 'regex', 'java'];
const tasks = { sql: queries, git, linux, web: pages, regex: patterns, ...Object.fromEntries(languages.map(l => [l, Object.fromEntries(problems.map(p => [p.id, p]))])) };
export const idsFor = (section, skill) => section === 1 ? Object.keys(tasks[skill]).map(id => `${skill}.${id}`)
  : Object.entries(section === 0 ? choices : logic).filter(([, q]) => [skill, 'mix'].includes(section === 0 ? q[0] : q.skill)).map(([id]) => id);

// `show` may be sent to the player. The rest stays on the server until the duel is over.
export function build(section, id, seed) {
  const r = dice(seed);
  if (section === 0) return choice(id, r);
  if (section === 2) return logical(id, r);
  const [skill, task] = id.split('.'), make = { sql: database, web: page, regex: pattern }[skill];
  return make ? make(task, r) : languages.includes(skill) ? coding(skill, task, r) : terminal(skill, task, r);
}
