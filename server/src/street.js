// One shared town. It keeps nothing about the players: who is here is written on the open connections, so it can sleep while nobody moves.
import { DurableObject } from 'cloudflare:workers';
import { emotes } from '../../src/game/content.js';
import { calls, MOST, tidy } from '../../src/game/together.js';

const KEEP = 24 * 3600e3, BIG = 2048, GONE = 150e3, FAST = 25; // an empty town closes after a day; a silent connection counts as gone; messages in one second
const ROUND = 5000; // ms between two rounds of teh tarik

export class Street extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.count = new Map(); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); ctx.blockConcurrencyWhile(async () => { this.code = await ctx.storage.get('code') ?? null; }); }
  async open(code) { if (this.code) return false; await this.ctx.storage.put('code', code); await this.ctx.storage.setAlarm(Date.now() + KEEP); this.code = code; return true; }
  async fetch() { const [client, server] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(server); server.serializeAttachment({ since: Date.now() }); return new Response(null, { status: 101, webSocket: client }); }

  here() { return this.ctx.getWebSockets().map(ws => [ws, ws.deserializeAttachment()]).filter(([, p]) => p?.id); }
  tell(m, but) { const text = JSON.stringify(m); for (const [ws] of this.here()) if (ws !== but) try { ws.send(text); } catch { /* closing */ } }
  busy(ws) { const now = Date.now(), c = this.count.get(ws); if (!c || now - c.at > 1000) { this.count.set(ws, { at: now, n: 1 }); return false; } return ++c.n > FAST; }
  sweep() { for (const [ws, p] of this.here()) if (Date.now() - Math.max(p.since, this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0) > GONE) this.lost(ws); }

  async webSocketMessage(ws, text) {
    if (typeof text !== 'string' || text.length > BIG) return ws.close(1009, 'Too big');
    if (this.busy(ws)) return ws.close(1008, 'Too fast');
    let m; try { m = JSON.parse(text); } catch { return; }
    if (!m || typeof m !== 'object') return; const p = ws.deserializeAttachment() ?? {}, now = Date.now(); if (p.old) return;
    if (!p.id) {
      if (m.t !== 'hello') return ws.close(1008, 'Say hello first');
      const no = why => { ws.send(JSON.stringify({ t: 'no', why })); ws.close(1008, 'Not possible'); };
      const who = await this.env.TOWN.getByName('town').who(m.nick, m.secret); if (!who) return no('Your nickname and secret code do not match.');
      if (!this.code) return no('This town does not exist, or nobody was there for a day. Check the code with your friend.');
      this.sweep(); const others = this.here().filter(([o, q]) => { if (q.id !== who.id || o === ws) return o !== ws; this.lost(o, 4000); return false; });
      if (others.length >= MOST) return no(`This town is full. ${MOST} players fit in one town.`);
      const me = { id: who.id, name: who.nick, ...tidy(m), at: now, since: now }; ws.serializeAttachment(me);
      ws.send(JSON.stringify({ t: 'here', code: this.code, me: me.id, people: others.map(([, q]) => this.show(q)) })); return this.tell({ t: 'came', who: this.show(me) }, ws);
    }
    if (m.t === 'go') { const next = { ...p, ...tidy({ ...p, ...m }), at: now, since: now }; ws.serializeAttachment(next); this.tell({ t: 'go', who: this.show(next) }, ws); }
    else if (m.t === 'call' && Number.isInteger(m.n) && calls[m.n]) this.tell({ t: 'call', id: p.id, n: m.n }, ws);
    else if (m.t === 'emote' && typeof m.e === 'string' && Object.hasOwn(emotes, m.e)) this.tell({ t: 'emote', id: p.id, e: m.e }, ws); // shortcut: nobody checks who bought it, do that when emotes are worth something
    else if (m.t === 'treat' && p.sit && now - (p.round ?? 0) > ROUND) { ws.serializeAttachment({ ...p, round: now }); const text = JSON.stringify({ t: 'treat', id: p.id }); for (const [o, q] of this.here()) if (o !== ws && q.sit) try { o.send(text); } catch { /* closing */ } }
    else if (m.t === 'duel' && (m.code === null || /^[A-Z2-9]{5}$/.test(m.code))) this.tell({ t: 'duel', id: p.id, code: m.code, on: m.on === true, kind: ['team', 'raid'].includes(m.kind) ? m.kind : 'duel' }, ws);
  }
  show({ id, name, x, dir, left, ride, look, sit, at }) { return { id, name, x, dir, left, ride, look, sit, ago: Date.now() - at }; }
  lost(ws, code = 1000) { const p = ws.deserializeAttachment() ?? {}; this.count.delete(ws); ws.serializeAttachment({ old: true }); try { ws.close(code, 'Bye'); } catch { /* closed already */ } if (p.id) this.tell({ t: 'left', id: p.id }); }
  webSocketClose(ws) { this.lost(ws); }
  webSocketError(ws) { this.lost(ws); }
  async alarm() { this.sweep(); if (this.here().length) return this.ctx.storage.setAlarm(Date.now() + KEEP); this.code = null; await this.ctx.storage.deleteAll(); }
}
