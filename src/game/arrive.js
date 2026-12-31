// Takes a saved game over from an old address. The page there opens this one with #move, and the two talk directly, so nothing passes through a server.
import { clean, KEY, load } from './save.js';

const parse = t => { try { return JSON.parse(t); } catch { return null; } };
export function unpack(data) { // what may be stored, or null when there is no real game in it
  const raw = parse(data?.save); if (!raw || typeof raw !== 'object') return null;
  let game; try { game = clean(raw); } catch { return null; } if (!game) return null;
  const out = { [KEY]: JSON.stringify(game) }, d = parse(data.duel), v = parse(data.volume);
  if (typeof d?.nick === 'string' && typeof d.secret === 'string') out[KEY + '-duel'] = JSON.stringify({ nick: d.nick, secret: d.secret });
  if (v && typeof v === 'object') out[KEY + '-volume'] = JSON.stringify(v);
  return out;
}
export function arrive(store, OLD = ['https://kampungkode.pages.dev', 'https://mloqiii.github.io']) {
  if (location.hash !== '#move') return; history.replaceState(null, '', location.pathname);
  const from = window.opener; if (!from) return;
  addEventListener('message', e => {
    if (!OLD.includes(e.origin) || e.source !== from) return; const got = unpack(e.data), here = load(store); if (!got) return;
    if (here && !confirm(`You already have a game here, as ${here.name}. Replace it with the game from the old address?`)) return;
    try { for (const [k, v] of Object.entries(got)) store.setItem(k, v); } catch { return; }
    from.postMessage('done', e.origin); location.reload();
  });
  for (const o of OLD) from.postMessage('ready', o); // only the page that really has this address gets it
}
