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
export const callPython = py => async (code, given, tests) => {
  if (!harness.has(py)) harness.set(py, py.runPython(HARNESS));
  return JSON.parse(harness.get(py)(code, JSON.stringify(given), JSON.stringify(tests)));
};
