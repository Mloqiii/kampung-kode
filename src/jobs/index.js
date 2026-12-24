import sql from './sql.js';
import python from './python.js';
import git from './git.js';
import linux from './linux.js';
import js from './js.js';
import web from './web.js';
import lua from './lua.js';
import { makeMachine } from '../engines/shell.js';

export const skills = { sql: 'SQL', git: 'Git', linux: 'Linux', python: 'Python', js: 'JavaScript', web: 'HTML & CSS', lua: 'Lua' };
export const jobs = Object.entries({ sql, git, linux, python, js, web, lua }).flatMap(([skill, list]) => list.map(j => ({ skill, ...j })));
export const jobById = Object.fromEntries(jobs.map(j => [j.id, j]));

export const newMachine = job => makeMachine(structuredClone(job.machine));
export const goalsDone = (job, m) => job.goals.map(([, test]) => { try { return !!test(m); } catch { return false; } }); // e.g. the repository was deleted
