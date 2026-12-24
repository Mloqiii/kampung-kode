// Player code runs here, away from the page: it cannot freeze the game, and workers have no access to the save.
import initSqlJs from 'sql.js';
import wasm from 'sql.js/dist/sql-wasm.wasm?url';
import { goalsDone, jobById } from './jobs/index.js';
import { sqlSets } from './jobs/sql.js';
import { run, writeFile } from './engines/shell.js';
import { checkSql, runSql } from './engines/sql.js';
import { checkPython, runPython } from './engines/python.js';

let SQL, py;
const ready = {
  terminal: async () => {},
  sql: () => SQL ??= initSqlJs({ locateFile: () => wasm }),
  python: base => py ??= import('pyodide').then(m => m.loadPyodide({ indexURL: base + 'pyodide/', jsglobals: {} })).catch(e => { py = null; throw e; }),
};
const kinds = {
  terminal(_, { machine, job, line, edit }) {
    if (edit) writeFile(machine, edit.path, edit.data);
    const res = line === undefined ? { out: '' } : run(machine, line);
    return { machine, res, goals: goalsDone(jobById[job], machine) };
  },
  sql(SQL, { job, code, check }) {
    if (check) return checkSql(SQL, jobById[job], sqlSets, code);
    const r = runSql(SQL, sqlSets[0], code);
    r.db.close();
    return { table: r.result };
  },
  python: (py, { job, code, check }) => (check ? checkPython : runPython)(py, jobById[job], code),
};
self.onmessage = async ({ data: { id, kind, data, base } }) => {
  try {
    const engine = await ready[kind](base);
    postMessage({ id, started: true });
    await new Promise(r => setTimeout(r)); // lets the message leave first, or endless code would block it and never be timed
    if (data) postMessage({ id, result: kinds[kind](engine, data) });
    else postMessage({ id, result: null });
  } catch (e) { postMessage({ id, error: String(e?.message ?? e) }); }
};
