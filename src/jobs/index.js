import sql from './sql.js';
import python from './python.js';
import git from './git.js';
import linux from './linux.js';
import js from './js.js';
import web from './web.js';
import lua from './lua.js';
import ts from './ts.js';
import c from './c.js';
import java from './java.js';
import regex from './regex.js';
import master from './master.js';
import bugs from './bugs.js';
import { mystery } from './mystery.js';
import { data } from './data.js';
import { storyJobs } from './stories.js';
import { makeMachine } from '../engines/shell.js';

export const skills = { sql: 'SQL', git: 'Git', linux: 'Linux', python: 'Python', js: 'JavaScript', web: 'HTML & CSS', lua: 'Lua', ts: 'TypeScript', c: 'C', regex: 'Regex', java: 'Java' };
export const jobs = Object.entries({ sql, git, linux, python, js, web, lua, ts, c, regex, java }).flatMap(([skill, list]) => [...list, ...bugs[skill], ...(master[skill] ?? [])].map(j => ({ skill, ...j })));
export const jobById = Object.fromEntries([...jobs, ...mystery, ...data, ...storyJobs].map(j => [j.id, j])); // the mystery, the data jobs and the personal stories have their own places, so they are not in `jobs`

export const newMachine = job => makeMachine(structuredClone(job.machine));
export const goalsDone = (job, m) => job.goals.map(([, test]) => { try { return !!test(m); } catch { return false; } }); // e.g. the repository was deleted
