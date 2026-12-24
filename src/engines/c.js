// Runs player C with JSCPP, an interpreter for a small, safe part of C. Structs and malloc are not in it.
const quiet = s => s.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\/.*|\/\*[\s\S]*?\*\//g, x => x.replace(/[^\n]/g, ' ')); // same length, but text and comments are blank
const mainAt = code => /\bint\s+main\s*\(/.exec(quiet(code));
function tidyMain(code) { // C lets main skip its return, JSCPP does not
  const m = mainAt(code); if (!m) return `${code}\nint main() { return 0; }`;
  const q = quiet(code); let i = q.indexOf('{', m.index), deep = 0; if (i < 0) return code;
  for (; i < q.length; i++) { if (q[i] === '{') deep++; if (q[i] === '}' && !--deep) return `${code.slice(0, i)} return 0; ${code.slice(i)}`; }
  return code;
}
const declare = given => Object.entries(given).map(([k, v]) => typeof v === 'string' ? `char ${k}[] = ${JSON.stringify(v)};` : Array.isArray(v) ? `int ${k}[] = {${v.join(', ')}};` : `${Number.isInteger(v) ? 'int' : 'double'} ${k} = ${v};`).join(' ');
const WORDS = [[/you must return a value/, 'This function never returns its answer.'], [/cannot find library: (.+)/, 'This little C has no library called $1.'], [/variable (printf|puts|putchar|scanf) does not exist/, '$1 needs #include <stdio.h> at the top.'], [/variable (str\w+) does not exist/, '$1 needs #include <string.h> at the top.'], [/variable (\w+) does not exist/, 'Nothing here is called $1.'], [/type struct .+ is not defined/, 'This little C does not know struct.']];
function explain(e, lines, extra = 1) { // `extra` lines were put above the player's code
  const m = String(e?.message ?? e), at = /line (\d+) \(column|^\s*(\d+):\d+ /.exec(m), line = at && Math.min(lines, Math.max(1, +(at[1] ?? at[2]) - extra)), where = line ? `Line ${line}: ` : '';
  if (/Parsing Failure/.test(m)) return `${where || 'Error: '}the C compiler cannot read this. Is a ; or a bracket missing here, or on the line before?`;
  for (const [re, to] of WORDS) { const x = re.exec(m); if (x) return where + to.replace('$1', x[1] ?? ''); }
  return where + m.replace(/^\s*(\d+:\d+|<position unavailable>) /, '');
}
export const callC = C => async (code, given, tests) => {
  let out = ''; const write = s => { out += s; if (out.length > 20000) throw new Error('Too much printed. Is a loop running forever?'); }, plain = code.replace(/\(\s*void\s*\)/g, m => '()' + ' '.repeat(m.length - 2));
  const go = src => C.run(src, '', { stdio: { write } }), lines = code.split('\n').length, top = declare(given);
  try { go(`${top}\n${tidyMain(plain)}`); } catch (e) { return { out, err: explain(e, lines), results: [] }; }
  const first = out, results = [];
  if (tests.length) { // the same functions again, with a main that shows what each test gives
    const m = mainAt(plain), rest = m ? `${plain.slice(0, m.index)}int player_main(${tidyMain(plain).slice(m.index + m[0].length)}` : plain;
    for (const [expr, want, form = '%d'] of tests) {
      const before = expr.includes(';') ? expr.slice(0, expr.lastIndexOf(';') + 1) : '', ask = expr.slice(before.length).trim(); out = '';
      try { go(`#include <stdio.h>\n${top}\n${rest}\nint main() { ${before} printf("${form}", ${ask}); return 0; }`); results.push([expr, out === want, out || '(nothing)', want]); } catch (e) { results.push([expr, false, explain(e, lines, 2), want]); }
    }
  }
  return { out: first, results };
};
