// Runs player Python on real CPython (Pyodide). Every run gets its own empty namespace.
const HARNESS = `
import sys, io, json, traceback

def _limited(n=20000):
    class Out(io.StringIO):
        def write(self, s):
            if self.tell() + len(s) > n:
                raise RuntimeError("Too much printed. Is a loop running forever?")
            return super().write(s)
    return Out()

def _explain(e):
    if isinstance(e, SyntaxError):
        line = (e.text or "").rstrip()
        return f"{type(e).__name__} on line {e.lineno}: {e.msg}" + (f"\\n    {line.strip()}" if line else "")
    spot = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "your code"]
    where = f" on line {spot[-1].lineno}" if spot else ""
    return f"{type(e).__name__}{where}: {e}"

def _run(code, given, tests):
    ns = {"__name__": "__main__", "__builtins__": __builtins__}
    ns.update(json.loads(given))
    out, old, results, err = _limited(), sys.stdout, [], None
    sys.stdout = out
    try:
        try:
            exec(compile(code, "your code", "exec"), ns)
        except BaseException as e:
            err = _explain(e)
        printed = out.getvalue()
        if err is None:
            for expr, want in json.loads(tests):
                want = eval(want)
                try:
                    lines = expr.split("\\n")
                    if len(lines) > 1:
                        exec("\\n".join(lines[:-1]), ns)
                    got = eval(lines[-1], ns)
                    ok = got == want and isinstance(got, bool) == isinstance(want, bool)
                    if not ok and isinstance(got, float) and isinstance(want, (int, float)):
                        ok = abs(got - want) < 1e-6
                    results.append([expr, bool(ok), repr(got)[:300], repr(want)[:300]])
                except BaseException as e:
                    results.append([expr, False, _explain(e), repr(want)[:300]])
    finally:
        sys.stdout = old
    return json.dumps({"out": printed, "err": err, "results": results})
_run
`;
const harness = new WeakMap();
const call = (py, code, given, tests) => {
  if (!harness.has(py)) harness.set(py, py.runPython(HARNESS));
  return JSON.parse(harness.get(py)(code, JSON.stringify(given), JSON.stringify(tests)));
};
const tidy = s => s.replace(/[ \t]+$/gm, '').trim();

export function runPython(py, job, code) {
  const r = call(py, code, job.runs?.[0].given ?? {}, []);
  return { out: r.out, err: r.err };
}

export function checkPython(py, job, code) {
  let out = '';
  for (const [i, run] of (job.runs ?? []).entries()) {
    const r = call(py, code, run.given ?? {}, []);
    if (i === 0) out = r.out;
    if (r.err) return { ok: false, out, err: r.err };
    if (tidy(r.out) !== tidy(run.out)) {
      const seen = tidy(r.out);
      return { ok: false, out, why: i
        ? `Works for the first values, but when ${Object.entries(run.given).map(([k, v]) => `${k} = ${JSON.stringify(v)}`).join(' and ')} it should print:\n${run.out}\nYours printed:\n${seen || '(nothing)'}`
        : seen ? `It should print:\n${run.out}\nYours printed:\n${seen}` : 'Nothing was printed. Use print( ) to show your answer.' };
    }
  }
  if (job.tests) {
    const r = call(py, code, {}, job.tests);
    if (r.err) return { ok: false, out: r.out, err: r.err };
    const bad = r.results.find(x => !x[1]);
    if (bad) return { ok: false, out: r.out, passed: r.results.filter(x => x[1]).length, total: r.results.length, why: `${bad[0]}\nshould give ${bad[3]}\nbut gave ${bad[2]}` + (bad[2] === 'None' ? '\nDid the function forget to return?' : '') };
    return { ok: true, out: r.out, passed: r.results.length, total: r.results.length };
  }
  return { ok: true, out };
}
