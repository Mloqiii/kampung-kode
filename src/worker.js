// Player code runs here, away from the page: it cannot freeze the game, and workers have no access to the save.
import initSqlJs from 'sql.js';
import wasm from 'sql.js/dist/sql-wasm.wasm?url';
import { goalsDone, jobById } from './jobs/index.js';
import { sqlSets } from './jobs/sql.js';
import { run, writeFile } from './engines/shell.js';
import { checkSql, runSql } from './engines/sql.js';
import { checkCode, runCode } from './engines/check.js';
import { callPython } from './engines/python.js';
import { callJs } from './engines/js.js';
import { callLua } from './engines/lua.js';
import luaWasm from 'wasmoon/dist/glue.wasm?url';

let SQL, py, lua;
const ready = {
  terminal: async () => {},
  js: async () => callJs,
  lua: () => lua ??= import('wasmoon').then(m => callLua(new m.LuaFactory(new URL(luaWasm, self.location.href).href))).catch(e => { lua = null; throw e; }),
  sql: () => SQL ??= initSqlJs({ locateFile: () => wasm }),
  python: base => py ??= import('pyodide').then(m => m.loadPyodide({ indexURL: base + 'pyodide/', jsglobals: {} })).then(callPython).catch(e => { py = null; throw e; }),
};
const code = (call, { job, code, check }) => (check ? checkCode : runCode)(call, jobById[job], code);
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
  python: code, js: code, lua: code,
};
self.onmessage = async ({ data: { id, kind, data, base } }) => {
  try {
    const engine = await ready[kind](base);
    postMessage({ id, started: true });
    await new Promise(r => setTimeout(r)); // lets the message leave first, or endless code would block it and never be timed
    if (data) postMessage({ id, result: await kinds[kind](engine, data) });
    else postMessage({ id, result: null });
  } catch (e) { postMessage({ id, error: String(e?.message ?? e) }); }
};
