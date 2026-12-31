// Player pages are shown in a locked frame: no scripts, no network, only HTML and CSS.
export const wrap = code => `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"><style>body{font-family:sans-serif}</style>${code}`;
// Duel pages come from the server, so their goals are descriptions: { q: selector, is: text, list: texts, min, css: [property, value], attr: [name, value] }
export const testOf = ({ q, is, list, min = 1, css, attr }) => (d, look) => {
  const all = [...d.querySelectorAll(q)], text = e => e.textContent.trim().replace(/\s+/g, ' ').toLowerCase();
  if (list) return all.length === list.length && list.every((x, i) => text(all[i]) === x.toLowerCase());
  return all.filter(e => (is === undefined || text(e) === is.toLowerCase()) && (!css || look(e, css[0]) === css[1]) && (!attr || e.getAttribute(attr[0]) === attr[1])).length >= min;
};
export function webGoals(job, win) {
  const d = win.document, css = (q, prop) => { const e = typeof q === 'string' ? d.querySelector(q) : q; return e ? win.getComputedStyle(e).getPropertyValue(prop) : ''; };
  return job.goals.map(([, test]) => { try { return !!test(d, css); } catch { return false; } });
}
