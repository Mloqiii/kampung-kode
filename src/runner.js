// Talks to the workers. Anything that takes too long is stopped by closing its worker.
const fresh = kind => kind === 'js' || kind === 'java'; // player programs could leave a mess behind, so every run gets its own worker
const LIMIT = 5000, START = 90000; // Python is a big download on a slow line
const pool = {};
const MAKERS = { ts: 'tsc', java: 'javac' };
let next = 0;

export async function ask(kind, data) {
  const maker = MAKERS[kind]; if (!maker) return send(kind, data);
  const made = await send(maker, data); // TypeScript and Java: check the types here, then run what came out
  return data ? send(kind === 'ts' ? 'js' : kind, { ...data, made }) : null;
}
function send(kind, data) {
  const id = ++next, p = fresh(kind) ? open(kind) : pool[kind] ??= open(kind);
  return new Promise((ok, fail) => { p.wait.set(id, { ok, fail, timer: setTimeout(() => p.stop('The practice computer took too long to start. Check your connection and try again.'), START) }); p.worker.postMessage({ id, kind, data, base: new URL('./', document.baseURI).href }); });
}
function open(kind) {
  const p = { worker: new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }), wait: new Map() };
  const stop = p.stop = why => { p.worker.terminate(); if (pool[kind] === p) delete pool[kind]; for (const w of p.wait.values()) { clearTimeout(w.timer); w.fail(new Error(why)); } };
  p.worker.onmessage = ({ data: m }) => {
    const w = p.wait.get(m.id);
    if (!w) return;
    if (m.started && Object.values(MAKERS).includes(kind)) return; // building is our work, not the player's loop, and a phone may need much longer for it
    if (m.started) { clearTimeout(w.timer); w.timer = setTimeout(() => stop('That ran for more than 5 seconds, so it was stopped. Is there a loop that never ends?'), LIMIT); return; }
    clearTimeout(w.timer); p.wait.delete(m.id);
    if (fresh(kind)) p.worker.terminate();
    if (m.error !== undefined) w.fail(new Error(m.error)); else w.ok(m.result);
  };
  p.worker.onerror = e => { e.preventDefault(); stop('The practice computer could not start. Check your connection and try again.'); };
  return p;
}
