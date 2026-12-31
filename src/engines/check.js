// Shared by every language that prints or returns values. `call(code, given, tests)` runs the code once
// and gives { out, err, results: [[expression, passed, got, wanted]] }.
const tidy = s => s.replace(/[ \t]+$/gm, '').trim();
const PRINT = { js: 'console.log( )', ts: 'console.log( )', c: 'printf( )', java: 'System.out.println( )' };

export async function runCode(call, job, code) {
  const r = await call(code, job.runs?.[0].given ?? {}, []);
  return { out: r.out, err: r.err };
}

export async function checkCode(call, job, code) {
  let out = '';
  for (const [i, run] of (job.runs ?? []).entries()) {
    const r = await call(code, run.given ?? {}, []);
    if (i === 0) out = r.out;
    if (r.err) return { ok: false, out, err: r.err };
    if (tidy(r.out) !== tidy(run.out)) {
      const seen = tidy(r.out);
      return { ok: false, out, why: i
        ? `Works for the first values, but when ${Object.entries(run.given).map(([k, v]) => `${k} = ${JSON.stringify(v)}`).join(' and ')} it should print:\n${run.out}\nYours printed:\n${seen || '(nothing)'}`
        : seen ? `It should print:\n${run.out}\nYours printed:\n${seen}` : `Nothing was printed. Use ${PRINT[job.skill] ?? 'print( )'} to show your answer.` };
    }
  }
  if (!job.tests) return { ok: true, out };
  const r = await call(code, {}, job.tests);
  if (r.err) return { ok: false, out: r.out, err: r.err };
  const bad = r.results.find(x => !x[1]), passed = r.results.filter(x => x[1]).length, total = r.results.length;
  if (bad) return { ok: false, out: r.out, passed, total, why: `${bad[0]}\nshould give ${bad[3]}\nbut gave ${bad[2]}` + (/^(None|undefined|nil)$/.test(bad[2]) ? '\nDid the function forget to return?' : '') };
  return { ok: true, out: r.out, passed, total };
}
