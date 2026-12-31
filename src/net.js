// Talks to the game's server: short questions over fetch, and one live line for a room or a town.
const HOME = import.meta.env.VITE_DUEL ?? '';
export const isOpen = !!HOME;

export async function call(path, body) {
  let r; try { r = await fetch(HOME + path, body ? { method: 'POST', body: JSON.stringify(body) } : {}); } catch { throw new Error('The server cannot be reached. Check your internet connection. If that is fine, playing with friends is closed for now, so try again later.'); }
  const data = await r.json().catch(() => null);
  if (!r.ok || !data) throw Object.assign(new Error(data?.error ?? 'Playing with friends is closed for now. Try again later.'), { status: r.status });
  return data;
}

const TRIES = 20, WAIT = 1500, PING = 10000; // half a minute of trying, as long as the server waits
export function live(path, hello, { heard, lost, over }) {
  let ws, done = false, tries = 0, beat, alive = true;
  const drop = (mine, code) => { // the line is gone, so do not wait until the browser is sure
    if (done || mine !== ws) return; clearInterval(beat); ws = null; mine.close();
    if (code === 4000) { done = true; return over('You opened this in another window.'); }
    if (++tries > TRIES) { done = true; return over('The connection was lost for too long.'); }
    lost(); setTimeout(() => { if (!done) open(); }, WAIT);
  };
  const open = () => {
    ws = new WebSocket(`${HOME.replace(/^http/, 'ws')}${path}`); const mine = ws;
    ws.onopen = () => { ws.send(JSON.stringify({ t: 'hello', ...hello() })); alive = true; clearInterval(beat); beat = setInterval(() => { if (!alive) return drop(mine); alive = false; if (mine.readyState === 1) mine.send('ping'); }, PING); };
    ws.onmessage = e => { alive = true; if (e.data === 'pong' || done || mine !== ws) return; const m = JSON.parse(e.data); if (m.t === 'no') { done = true; clearInterval(beat); return over(m.why); } tries = 0; heard(m); };
    ws.onclose = e => drop(mine, e.code);
  };
  const off = () => ws && drop(ws); addEventListener('offline', off);
  open();
  return { send: m => { if (ws?.readyState !== 1) return false; ws.send(JSON.stringify(m)); return true; }, close() { removeEventListener('offline', off); if (done) return; done = true; clearInterval(beat); ws?.close(1000); } };
}
