// Runs player JavaScript. In the game this happens in a worker that is thrown away after every run.
const show = v => typeof v === 'string' ? JSON.stringify(v) : Array.isArray(v) ? `[${v.map(show).join(', ')}]` : v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype ? `{ ${Object.entries(v).map(([k, x]) => `${k}: ${show(x)}`).join(', ')} }` : typeof v === 'function' ? 'a function' : String(v);
function same(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a === b || Math.abs(a - b) < 1e-6 || (a !== a && b !== b);
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return a === b;
  const k = Object.keys(a);
  return Array.isArray(a) === Array.isArray(b) && k.length === Object.keys(b).length && k.every(x => Object.hasOwn(b, x) && same(a[x], b[x]));
}
function explain(e, code) {
  if (!(e instanceof Error)) return `Uncaught: ${show(e)}`;
  const line = +(/(?:anonymous>|Function):(\d+)/.exec(e.stack ?? '')?.[1] ?? 0) - 2; // new Function adds two lines on top
  return `${e.name}${!(e instanceof SyntaxError) && line > 0 && line <= code.split('\n').length ? ` on line ${line}` : ''}: ${e.message}`;
}
export async function callJs(code, given, tests) {
  let out = '';
  const log = (...a) => { out += a.map(x => typeof x === 'string' ? x : show(x)).join(' ') + '\n'; if (out.length > 20000) throw new Error('Too much printed. Is a loop running forever?'); };
  const console = { log, info: log, warn: log, error: log }, results = [];
  let look;
  try { look = new Function('console', ...Object.keys(given), `${code}\n;return s => eval(s);`)(console, ...Object.values(given)); }
  catch (e) { return { out, err: explain(e, code), results }; }
  for (const [expr, wanted] of tests) {
    const want = new Function(`return (${wanted})`)();
    try { const got = await look(expr); results.push([expr, same(got, want), show(got).slice(0, 300), show(want)]); }
    catch (e) { results.push([expr, false, explain(e, code), show(want)]); }
  }
  return { out, results };
}
