// Runs player SQL on a real SQLite database built fresh for every attempt.
const MAX = 2000;

export function runSql(SQL, seedSql, sql) {
  const db = new SQL.Database();
  try {
    db.run(seedSql);
    return { result: collect(db, sql), db };
  } catch (e) { db.close(); throw e; }
}
function collect(db, sql) {
  let last = null;
  for (const st of db.iterateStatements(sql)) {
    const rows = [];
    while (st.step()) { if (rows.length === MAX) throw new Error(`That gives more than ${MAX} rows. Is a JOIN missing its ON part?`); rows.push(st.get()); }
    if (st.getColumnNames().length) last = { cols: st.getColumnNames(), rows };
  }
  return last;
}

const norm = v => typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v instanceof Uint8Array ? `blob:${v}` : v;
const key = r => JSON.stringify(r.map(norm));

// Says what is different in words, without giving the answer. Returns null when the results match.
export function compare(got, want, ordered) {
  if (!got) return 'Your code ran, but it did not show any rows. Finish with a SELECT.';
  if (got.cols.length !== want.cols.length) return `The answer needs ${want.cols.length} column${want.cols.length > 1 ? 's' : ''} (${want.cols.join(', ')}). Yours has ${got.cols.length}.`;
  if (got.rows.length !== want.rows.length) return `Expected ${want.rows.length} row${want.rows.length === 1 ? '' : 's'}, but yours gives ${got.rows.length}. ${got.rows.length > want.rows.length ? 'Something extra is getting in.' : 'Something is being left out.'}`;
  const a = got.rows.map(key), b = want.rows.map(key);
  if (a.every((x, i) => x === b[i])) return null;
  const sa = [...a].sort(), sb = [...b].sort();
  if (sa.every((x, i) => x === sb[i])) return ordered ? 'The right rows, but in the wrong order. Check your ORDER BY.' : null;
  const cols = rows => rows.map(r => JSON.stringify(r.map(norm).map(v => JSON.stringify(v)).sort())).sort().join();
  if (cols(got.rows) === cols(want.rows)) return `The right values, but the columns should go in this order: ${want.cols.join(', ')}.`;
  const bad = want.cols.filter((_, i) => got.rows.map(r => JSON.stringify(norm(r[i]))).sort().join() !== want.rows.map(r => JSON.stringify(norm(r[i]))).sort().join());
  return `The right number of rows, but some values are different${bad.length ? `. Look at: ${bad.join(', ')}` : ''}.`;
}

// `sets` holds the data the player sees first, then hidden data that catches typed-in answers.
export function checkSql(SQL, job, sets, sql) {
  let shown = null;
  for (const [i, seed] of (job.sets ?? sets).entries()) {
    const mine = runSql(SQL, seed, sql);
    try {
      const theirs = runSql(SQL, seed, job.solution);
      try {
        const got = job.verify ? collect(mine.db, job.verify) : mine.result, want = job.verify ? collect(theirs.db, job.verify) : theirs.result;
        if (i === 0) shown = got;
        const why = job.verify && got && key([got.rows.map(key).join()]) === key([collectSeed(SQL, seed, job.verify)]) ? 'Nothing in the table has changed yet.' : compare(got, want, job.ordered);
        if (why) return { ok: false, table: shown, why: i ? 'This matches today\'s data, but not when the data changes. Let the query work it out instead of typing the values in.' : why };
      } finally { theirs.db.close(); }
    } finally { mine.db.close(); }
  }
  return { ok: true, table: shown };
}
function collectSeed(SQL, seed, verify) { const x = runSql(SQL, seed, verify); x.db.close(); return x.result.rows.map(key).join(); }
