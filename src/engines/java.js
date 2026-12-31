// Real Java: javac and TeaVM turn the code into WebAssembly here, and callJava runs that program in a fresh worker.
// A small second file, Play__, starts the player's code. It gets its orders as text, so one program fits every set of values.
// Not \u0001: javac uses that sign itself when it joins text.
const SEP = '\u0006', kind = v => typeof v === 'string' ? 'String' : Number.isInteger(v) ? 'int' : typeof v === 'boolean' ? 'boolean' : 'double';
const typeOf = v => Array.isArray(v) ? (v.every(Number.isInteger) ? 'int' : kind(v.find(x => !Number.isInteger(x)))) + '[]' : kind(v);
const read = { String: 'S', int: 'Integer.parseInt(S)', double: 'Double.parseDouble(S)', boolean: 'S.equals("true")' };
const load1 = (type, i) => type.endsWith('[]') ? `{ String[] p = a[${i}].isEmpty() ? new String[0] : a[${i}].split("\\u0006", -1); ${type} v = new ${type.replace('[]', '[p.length]')}; for (int i = 0; i < p.length; i++) v[i] = ${read[type.slice(0, -2)].replace('S', 'p[i]')}; Main.NAME = v; }` : `Main.NAME = ${read[type].replace('S', `a[${i}]`)};`;
const quiet = s => s.replace(/"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\/.*|\/\*[\s\S]*?\*\//g, x => x.replace(/[^\n]/g, ' ')); // same length, but text and comments are blank
const cut = expr => { const at = quiet(expr).lastIndexOf(';') + 1; return [expr.slice(0, at), expr.slice(at).trim()]; };

const helper = `
  static String show(Object o) {
    if (o instanceof String s) return "\\"" + s + "\\""; if (o instanceof Character c) return "'" + c + "'";
    if (o instanceof int[] x) return java.util.Arrays.toString(x); if (o instanceof double[] x) return java.util.Arrays.toString(x); if (o instanceof boolean[] x) return java.util.Arrays.toString(x); if (o instanceof char[] x) return java.util.Arrays.toString(x);
    if (o instanceof Object[] x) return list(java.util.Arrays.asList(x)); if (o instanceof java.util.List<?> x) return list(x);
    if (o instanceof java.util.Map<?, ?> m) { java.util.List<String> l = new java.util.ArrayList<>(); for (Object k : m.keySet()) l.add(show(k) + "=" + show(m.get(k))); if (!(m instanceof java.util.SortedMap)) java.util.Collections.sort(l); return "{" + String.join(", ", l) + "}"; }
    return String.valueOf(o);
  }
  static String list(java.util.List<?> x) { java.util.List<String> l = new java.util.ArrayList<>(); for (Object o : x) l.add(show(o)); return "[" + String.join(", ", l) + "]"; }
  static String oops(Throwable t) { int line = 0; for (StackTraceElement e : t.getStackTrace()) if (line == 0 && "FILE.java".equals(e.getFileName())) line = e.getLineNumber(); return (line > 0 ? "Line " + line + ": " : "") + t.toString().replaceFirst("^java\\\\.(lang|util)\\\\.", ""); }
  static void tell(String s) { System.err.print("\\u0006" + s); }`;

export function javaFiles(code, given, tests) { // the two files that javac gets
  const q = quiet(code), names = Object.keys(given), main = /\bclass\s+Main\b[^{]*\{/.exec(q), file = /^\s*public\s+(?:(?:final|abstract)\s+)*(?:class|record|enum|interface)\s+(\w+)/m.exec(q)?.[1] ?? 'Main';
  if (names.length && !main) return { err: 'This job needs its public class Main { }. The values are ready inside it.' };
  const at = main && main.index + main[0].length, own = names.length ? `${code.slice(0, at)}${names.map(n => ` static ${typeOf(given[n])} ${n};`).join('')}${code.slice(at)}` : code; // on the same line, so line numbers stay right
  const start = /\bstatic\s+(?:final\s+)?void\s+main\s*\(\s*(\S)/.exec(q), lines = ['import java.util.*;', `class Play__${main ? ' extends Main' : ''} {`];
  for (const [i, [expr]] of tests.entries()) { const [before, ask] = cut(expr); lines.push(`  static Object t${i}() throws Throwable { ${before.replace(/\n/g, ' ')} return ${ask}; }`); } // one line each, so an error there can be traced to its test
  lines.push(helper.replace('FILE', file), `  public static void main(String[] a) {\n    try {\n      if (a[0].equals("run")) { ${names.map((n, i) => load1(typeOf(given[n]), i + 1).replace('NAME', n)).join(' ')} ${main && start ? `Main.main(${start[1] === ')' ? '' : 'new String[0]'});` : ''} }`,
    ...tests.map((_, i) => `      else if (a[0].equals("${i}")) tell("=" + show(t${i}()));`), '    } catch (Throwable t) { tell("!" + oops(t)); }\n  }\n}');
  return { file: `${file}.java`, own, play: lines.join('\n') };
}
// Some mistakes stop the WebAssembly itself, not Java, so they arrive in the browser's own words.
const TRAPS = [[/call stack|recursion/i, 'StackOverflowError: a method keeps calling itself and never stops.'], [/null/i, 'NullPointerException: this value is null, so there is nothing to use.'], [/bounds/i, 'ArrayIndexOutOfBoundsException: the array has no such place. The first is 0 and the last is length - 1.'], [/cast/i, 'ClassCastException: this value has another type.']];
async function trap(e, load, made, app) {
  const said = TRAPS.find(([re]) => re.test(e?.message))?.[1] ?? String(e?.message ?? e); let line;
  try { // shortcut: Safari does not tell the position, so there the message has no line number
    const at = [...String(e.stack).matchAll(/wasm-function\[\d+\]:0x([\da-f]+)/g)].slice(0, 40).map(m => parseInt(m[1], 16));
    if (at.length && made.names) line = (await load(made.names)).exports.createForModule(app.module).deobfuscate(at).find(f => f.file === made.file)?.line;
  } catch { /* then without a line */ }
  return `${line > 0 ? `Line ${line}: ` : ''}${said}`;
}
export async function compileJava({ load, wasm, sdk, classes }) {
  const c = (await load(wasm)).exports.createCompiler(); let bad = [], last = {};
  c.setSdk(sdk); c.setTeaVMClasslib(classes);
  c.onDiagnostic(d => { if (String(d.severity) === 'error') bad.push({ file: String(d.fileName ?? ''), line: d.lineNumber, text: String(d.message ?? '') }); });
  return (code, given, tests) => {
    const f = javaFiles(code, given, tests); if (f.err) return f;
    const key = f.own + SEP + f.play; if (last.key === key) return last.made; // a duel runs the same code on four sets of values
    bad = []; c.clearSourceFiles(); c.addSourceFile(f.file, f.own); c.addSourceFile('Play__.java', f.play);
    let wasm; try { wasm = c.compile() && c.generateWebAssembly({ outputName: 'app', mainClass: 'Play__', optimizationLevel: 'SIMPLE' }) && c.getWebAssemblyOutputFile('app.wasm'); } catch { /* explained below */ }
    const made = wasm ? { wasm: new Int8Array(wasm), file: f.file } : { err: explain(bad, tests) }; last = { key, made }; return made;
  };
}
function explain(bad, tests) {
  const own = bad.find(b => !b.file.endsWith('Play__.java')), b = own ?? bad[0]; if (!b) return 'Java could not build this.';
  const text = b.text.replace(/\bPlay__\b/g, 'Main').replace(/\bjava\.(?:lang|util)\.(?=[A-Z])/g, '').trim(); if (own) return `${b.line > 0 ? `Line ${b.line}: ` : ''}${text}`;
  const t = tests[b.line - 3]; return t ? `The job tries this, but Java cannot do it with your code:\n${t[0]}\n${text}` : text;
}
// `made` is what compileJava gave. The program is started once for the player's main and once for every test.
export const callJava = (load, made) => async (code, given, tests) => {
  if (made.err) return { out: '', err: made.err, results: [] };
  const go = async args => {
    let out = '', told = '', loud;
    const app = await load(made.wasm, { stackDeobfuscator: made.names ? { enabled: true, infoLocation: 'embedded', path: made.names } : undefined, installImports: i => { i.teavmConsole.putcharStdout = c => { if (out.length > 20000) { loud = true; throw new Error('stop'); } out += String.fromCharCode(c & 0xffff); }; i.teavmConsole.putcharStderr = c => { told += String.fromCharCode(c & 0xffff); }; } });
    let err; try { await new Promise((ok, no) => app.exports.main(args, e => e ? no(e) : ok())); } catch (e) { err = await trap(e, load, made, app); }
    const at = told.lastIndexOf(SEP), say = at < 0 ? '' : told.slice(at + 1);
    return { out: out + (at < 0 ? told : told.slice(0, at)), err: loud ? 'Too much printed. Is a loop running forever?' : say[0] === '!' ? say.slice(1) : err, got: say[0] === '=' ? say.slice(1) : undefined };
  };
  const first = await go(['run', ...Object.values(given).map(v => Array.isArray(v) ? v.join(SEP) : String(v))]), results = [];
  if (first.err) return { out: first.out, err: first.err, results };
  for (const [i, [expr, want]] of tests.entries()) { const r = await go([String(i)]); results.push([expr, r.got === want, r.err ?? r.got ?? '(nothing)', want]); }
  return { out: first.out, results };
};
