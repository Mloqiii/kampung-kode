// The front door. The game page talks to these addresses and to one live room.
import { letters, Town } from './town.js';
import { Room } from './room.js';
import { Street } from './street.js';
import { Hut } from './hut.js';
export { Hut, Room, Street, Town };

const allowed = (env, origin) => env.ORIGINS.split(' ').includes(origin);
async function answer(req, env) {
  const url = new URL(req.url), origin = req.headers.get('Origin') ?? '', town = env.TOWN.getByName('town');
  if (!allowed(env, origin)) return new Response('Wau Code server', { status: url.pathname === '/' ? 200 : 403 });
  const reply = (data, status = 200) => Response.json(data, { status, headers: { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin', 'Cache-Control': 'no-store' } });
  const [, kind, live] = /^\/(room|town|hut)\/([A-Z2-9]{5})$/.exec(url.pathname) ?? [];
  if (live) return req.headers.get('Upgrade') === 'websocket' ? ({ room: env.ROOM, town: env.STREET, hut: env.HUT })[kind].getByName(live).fetch(req) : reply({ error: 'This address is for live rooms.' }, 426);
  if (req.method === 'GET' && url.pathname === '/board') return reply(await town.board());
  if (req.method !== 'POST') return reply({ error: 'Not found' }, 404);
  if (+(req.headers.get('Content-Length') ?? 0) > (url.pathname === '/cup' ? 65536 : 4096)) return reply({ error: 'Too big' }, 413);
  let b; try { b = JSON.parse(await req.text()); } catch { b = null; } if (!b || typeof b !== 'object') return reply({ error: 'Not understood' }, 400);
  if (url.pathname === '/join') { const r = await town.signUp(b.nick); return reply(r, r.error ? 409 : 200); }
  const no = () => reply({ error: 'Your nickname and secret code do not match.' }, 401);
  if (url.pathname === '/me') { const r = await town.me(b.nick, b.secret); return r ? reply(r) : no(); }
  if (url.pathname === '/cup') { const r = await town.cup(b.nick, b.secret, b); return r ? reply(r) : no(); }
  if (url.pathname === '/take') { const r = await town.take(b.nick, b.secret, b.ids); return r ? reply(r) : no(); }
  if (['/pals', '/visit'].includes(url.pathname)) { const r = await town[url.pathname.slice(1)](b.nick, b.secret, b); return r ? reply(r, r.error ? 409 : 200) : no(); }
  const place = { '/open': env.ROOM, '/town': env.STREET, '/hut': env.HUT }[url.pathname];
  if (place) { if (!await town.who(b.nick, b.secret)) return no(); for (let i = 0; i < 5; i++) { const code = letters(5); if (await place.getByName(code).open(code, b.kind)) return reply({ code }); } return reply({ error: 'Try again.' }, 503); }
  return reply({ error: 'Not found' }, 404);
}
export default {
  async fetch(req, env) {
    try { return await answer(req, env); } catch (e) { // on the free plan everything stops for the day when a limit is reached
      console.error(e); const origin = req.headers.get('Origin') ?? '', full = /exceeded|limit|free tier/i.test(e.message);
      return Response.json({ error: full ? 'Playing with friends is closed for today. It opens again at 8 in the morning, Malaysian time.' : 'Something went wrong on the server. Try again in a moment.' }, { status: 503, headers: allowed(env, origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {} });
    }
  },
};
