// Player pages are shown in a locked frame: no scripts, no network, only HTML and CSS.
export const wrap = code => `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"><style>body{font-family:sans-serif}</style>${code}`;
export function webGoals(job, win) {
  const d = win.document, css = (q, prop) => { const e = typeof q === 'string' ? d.querySelector(q) : q; return e ? win.getComputedStyle(e).getPropertyValue(prop) : ''; };
  return job.goals.map(([, test]) => { try { return !!test(d, css); } catch { return false; } });
}
