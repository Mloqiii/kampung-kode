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
import { callTyped, compileTs } from './engines/ts.js';
import { callC } from './engines/c.js';
import { pieces, runRegex } from './engines/regex.js';
import { callJava, compileJava } from './engines/java.js';
import luaWasm from 'wasmoon/dist/glue.wasm?url';

let SQL, py, lua, c, ts, javac;
const teavm = () => import('@live-codes/java-wasm/dist/teavm/compiler.wasm-runtime.js'), bytes = async url => { const r = await fetch(url); if (!r.ok) throw new Error('Java could not be loaded. Check your connection and try again.'); return new Int8Array(await r.arrayBuffer()); };
const libs = import.meta.glob('/node_modules/typescript/lib/lib.{es5,decorators,decorators.legacy,es2015*,es2016*,es2017*,es2018*,es2019*}.d.ts', { query: '?raw', import: 'default' });
const ready = {
  terminal: async () => {},
  js: async () => callJs,
  lua: () => lua ??= import('wasmoon').then(m => callLua(new m.LuaFactory(new URL(luaWasm, self.location.href).href))).catch(e => { lua = null; throw e; }),
  c: () => c ??= import('JSCPP').then(m => callC(m.default ?? m)).catch(e => { c = null; throw e; }),
  regex: async () => {},
  tsc: () => ts ??= Promise.all([import('typescript'), ...Object.entries(libs).map(async ([k, get]) => [k.split('/').at(-1), await get()])]).then(([m, ...l]) => compileTs(m.default ?? m, Object.fromEntries(l))).catch(e => { ts = null; throw e; }),
  javac: base => javac ??= Promise.all([teavm(), bytes(base + 'java/compile-classlib-teavm.bin'), bytes(base + 'java/runtime-classlib-teavm.bin')]).then(([{ load }, sdk, classes]) => compileJava({ load, wasm: base + 'java/compiler.wasm', sdk, classes })).catch(e => { javac = null; throw WebAssembly.Exception && !/Compile|type/i.test(e?.name + e?.message) ? e : new Error('Java needs a newer browser. Please update this one, or try Chrome, Edge or Firefox.'); }),
  java: async base => { const { load } = await teavm(); return made => callJava(load, { ...made, names: base + 'java/compiler.wasm-deobfuscator.wasm' }); },
  sql: () => SQL ??= initSqlJs({ locateFile: () => wasm }),
  python: base => py ??= import('pyodide').then(m => m.loadPyodide({ indexURL: base + 'pyodide/', jsglobals: {} })).then(callPython).catch(e => { py = null; throw e; }),
};
const find = job => typeof job === 'string' ? jobById[job] : job; // a duel sends the whole job, the office only its id
const code = (call, { job, code, check, made }) => (check ? checkCode : runCode)(made ? callTyped(call, made) : call, find(job), code);
const kinds = {
  terminal(_, { machine, job, line, edit }) {
    if (edit) writeFile(machine, edit.path, edit.data);
    const res = line === undefined ? { out: '' } : run(machine, line);
    return { machine, res, goals: goalsDone(find(job), machine) };
  },
  sql(SQL, { job, code, check }) {
    if (check) return checkSql(SQL, find(job), sqlSets, code);
    const r = runSql(SQL, (find(job).sets ?? sqlSets)[0], code);
    r.db.close();
    return { table: r.result };
  },
  python: code, js: code, lua: code, c: code,
  tsc: (make, { job, code }) => make(code, find(job).runs?.[0].given ?? {}, find(job).tests ?? []),
  javac: (make, { job, code, check }) => make(code, find(job).runs?.[0].given ?? {}, check ? find(job).tests ?? [] : []),
  java: (call, data) => code(call(data.made), { ...data, made: undefined }),
  regex: (_, { job, code, check, lines }) => lines ? pieces(code, lines) : runRegex(find(job), code, check),
};
self.onmessage = async ({ data: { id, kind, data, base } }) => {
  try {
    const engine = await ready[kind](base);
    postMessage({ id, started: true });
    await new Promise(r => setTimeout(r)); // lets the message leave first, or endless code would block it and never be timed
    if (data) postMessage({ id, result: await kinds[kind](engine, data) });
    else { if (kind === 'javac') engine('public class Main { }', {}, []); postMessage({ id, result: null }); } // the first build is the slow one, so it happens while the player still reads
  } catch (e) { postMessage({ id, error: String(e?.message ?? e) }); }
};
