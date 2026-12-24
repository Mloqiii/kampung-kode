// Real TypeScript: checks the types, then turns the code into JavaScript. Running it is js.js's work.
// `libs` holds TypeScript's own description files as { 'lib.es5.d.ts': text }.
export const REFUSE = '!error'; // a test with this answer must be refused by the type checker
const typeOf = v => Array.isArray(v) ? (v.length ? `${typeOf(v[0])}[]` : 'any[]') : v && typeof v === 'object' ? 'any' : typeof v;
const BASE = { target: 6, module: 0, strict: true, noEmitOnError: false, lib: ['lib.es2019.d.ts'], types: [] }; // ES2015 output, plain script

export function compileTs(ts, libs) {
  const files = new Map(), parse = (name, text) => ts.createSourceFile(name, text, 99, true);
  const lib = name => { const n = name.split('/').at(-1); if (!files.has(n) && libs[n] !== undefined) files.set(n, parse(n, libs[n])); return files.get(n); };
  function check(code, given, extra = '') {
    const env = `declare var console: { log(...x: any[]): void };\ndeclare function setTimeout(f: () => void, ms?: number): number;\n${Object.entries(given).map(([k, v]) => `declare const ${k}: ${typeOf(v)};`).join('\n')}`;
    const src = { 'code.ts': parse('code.ts', `${code}\n${extra}`), 'env.d.ts': parse('env.d.ts', env) }; let js = '';
    const host = { getSourceFile: n => src[n] ?? lib(n), getDefaultLibFileName: () => 'lib.es2019.d.ts', getDefaultLibLocation: () => '', writeFile: (n, t) => { if (n.endsWith('.js')) js = t; }, getCurrentDirectory: () => '', getCanonicalFileName: n => n, useCaseSensitiveFileNames: () => true, getNewLine: () => '\n', fileExists: n => n in src || !!lib(n), readFile: () => undefined };
    const p = ts.createProgram(['code.ts', 'env.d.ts'], BASE, host), bad = [...p.getSyntacticDiagnostics(src['code.ts']), ...p.getSemanticDiagnostics(src['code.ts'])][0];
    if (!bad) p.emit(src['code.ts']);
    return { js, why: bad && `Type check, line ${src['code.ts'].getLineAndCharacterOfPosition(bad.start).line + 1}: ${ts.flattenDiagnosticMessageText(bad.messageText, '\n')}` };
  }
  return (code, given, tests) => {
    const { js, why } = check(code, given); if (why) return { err: why };
    return { js, refused: Object.fromEntries(tests.filter(t => t[1] === REFUSE).map(([x]) => [x, !!check(code, given, `;{ ${x} }`).why])) };
  };
}
// Runs what compileTs made. `call` is callJs, so types that must be refused are answered from the list.
export const callTyped = (call, made) => async (code, given, tests) => {
  if (made.err) return { out: '', err: made.err, results: [] };
  const r = await call(made.js, given, tests.filter(t => t[1] !== REFUSE));
  for (const [x, w] of tests) if (w === REFUSE) r.results.push([x, made.refused[x], 'no complaint at all', 'a type error']);
  return r;
};
