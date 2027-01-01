// One live room for a team project or a boss raid. It works like the room of a duel, but everybody is on the same side.
import { DurableObject } from 'cloudflare:workers';
import { busy, newCrew, playerOf } from './crew.js';
import { LONG, team } from './team.js';
import { raid } from './raid.js';
import { skills } from './bank/index.js';
import { face, helps } from '../../src/game/together.js';

const CLOSE = 20 * 60e3, LONGEST = 6 * 3600e3, BIG = 64 * 1024, FAST = 12; // an unused room closes; a project may take hours while somebody is there; messages in one second
const kinds = { team, raid }, seed = () => crypto.getRandomValues(new Uint32Array(1))[0];

export class Hut extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.count = new Map(); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); ctx.blockConcurrencyWhile(async () => { this.s = await ctx.storage.get('crew') ?? null; this.key = await ctx.storage.get('key'); }); }
  get rules() { return kinds[this.s.kind]; }
  get town() { return this.env.TOWN.getByName('town'); }
  async open(code, kind) { if (this.s || !Object.hasOwn(kinds, kind)) return false; this.s = newCrew(kind, code); this.key = crypto.randomUUID(); await this.ctx.storage.put('key', this.key); await this.save(); return true; }
  async fetch() { const [client, server] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(server); return new Response(null, { status: 101, webSocket: client }); }
  fast(ws) { const now = Date.now(), c = this.count.get(ws); if (!c || now - c.at > 1000) { this.count.set(ws, { at: now, n: 1 }); return false; } return ++c.n > FAST; }

  async webSocketMessage(ws, text) {
    if (typeof text !== 'string' || text.length > BIG) return ws.close(1009, 'Too big');
    if (this.fast(ws)) return ws.close(1008, 'Too fast');
    let m; try { m = JSON.parse(text); } catch { return; } if (!m || typeof m !== 'object') return;
    const { id, old } = ws.deserializeAttachment() ?? {}; if (old || (id && !this.s)) return; const say = x => ws.send(JSON.stringify(x)), now = Date.now(), no = why => { say({ t: 'no', why }); ws.close(1008, 'Not possible'); };
    if (!id) {
      if (m.t !== 'hello') return ws.close(1008, 'Say hello first');
      const p = await this.town.who(m.nick, m.secret); if (!p) return no('Your nickname and secret code do not match.');
      if (!this.s || this.s.kind !== m.kind) return no('This room does not exist. Check the code with your friend.');
      const why = this.rules.join(this.s, { id: p.id, name: p.nick, look: face(m.look), known: skills.filter(k => Array.isArray(m.known) && m.known.includes(k)) }); if (why) return no(why);
      for (const o of this.ctx.getWebSockets()) if (o !== ws && o.deserializeAttachment()?.id === p.id) { o.serializeAttachment({ old: true }); o.close(4000, 'You opened this room somewhere else'); }
      ws.serializeAttachment({ id: p.id });
    } else if (m.t === 'leave') { this.rules.leave(this.s, id, now); ws.serializeAttachment({ old: true }); ws.close(1000, 'Bye'); }
    else if (m.t === 'type') { if (this.s.kind === 'team' && busy(this.s) && typeof m.text === 'string') this.tell(() => ({ t: 'type', name: playerOf(this.s, id)?.name, text: m.text.slice(0, LONG) }), ws); return; } // only passed on, never kept
    else if (m.t === 'help') { if (Number.isInteger(m.n) && helps[m.n]) this.tell(() => ({ t: 'help', name: playerOf(this.s, id)?.name, n: m.n })); return; }
    else { this.rules.tick(this.s, now, seed); const r = playerOf(this.s, id) && this.rules.act(this.s, id, m, now, seed); if (!r) return; if (r !== true) say({ t: 'checked', ...r }); }
    await this.save();
  }
  async webSocketClose(ws) { try { ws.close(1000); } catch { /* closed already */ } await this.lost(ws); }
  async webSocketError(ws) { await this.lost(ws); }
  async lost(ws) { this.count.delete(ws); const { id } = ws.deserializeAttachment() ?? {}; if (!id || !this.s) return; ws.serializeAttachment({ old: true }); this.rules.gone(this.s, id, Date.now()); await this.save(); }
  async alarm() {
    if (!this.s) return; const now = Date.now(), due = this.rules.wakeAt(this.s); this.rules.tick(this.s, now, seed);
    const used = this.s.kind === 'team' && busy(this.s) && now - this.s.began < LONGEST && this.s.players.some(p => p.here); // typing is not saved, so a busy team looks silent
    if (due > now + 5000 && !used) {
      for (const ws of this.ctx.getWebSockets()) { try { ws.send(JSON.stringify({ t: 'no', why: 'This room was closed because nobody was playing.' })); ws.close(1000, 'Closed'); } catch { /* already gone */ } }
      this.s = null; return this.ctx.storage.deleteAll();
    }
    await this.save();
  }
  async save() { // keep it, pay when it is over, tell everybody, and set the clock
    const s = this.s, now = Date.now();
    if (s.phase === 'over' && s.paid !== s.round) { await this.ctx.storage.put('crew', s); await this.town.reward(`${this.key}.${s.round}`, s.kind, this.rules.prizes(s)); s.paid = s.round; }
    const at = this.rules.wakeAt(s); await this.ctx.storage.put('crew', s); await this.ctx.storage.setAlarm(Math.max(now + 50, Number.isFinite(at) && at > now - 1000 ? at : now + CLOSE));
    this.tell(id => ({ t: 'state', kind: s.kind, code: s.code, phase: s.phase, round: s.round, ...this.rules.view(s, id, Date.now()) }));
  }
  tell(make, but) { for (const ws of this.ctx.getWebSockets()) { const { id } = ws.deserializeAttachment() ?? {}; if (id && ws !== but) try { ws.send(JSON.stringify(make(id))); } catch { /* closing */ } } }
}
