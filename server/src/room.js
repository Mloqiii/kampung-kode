// One live room. It sleeps while nobody sends anything, and wakes up when time is up.
import { DurableObject } from 'cloudflare:workers';
import { answer, canStart, giveUp, gone, join, leave, newDuel, playerOf, SECTIONS, shared, start, tick, view, wakeAt } from './duel.js';
import { idsFor, skills } from './bank/index.js';
import { hats, outfits } from '../../src/game/content.js';

const CLOSE = 20 * 60e3, BIG = 64 * 1024; // an unused room closes after 20 minutes
const num = (v, max) => Number.isInteger(v) && v >= 0 && v <= max ? v : 0, own = (all, v, d) => typeof v === 'string' && Object.hasOwn(all, v) ? v : d;
const face = l => ({ skin: num(l?.skin, 3), hair: num(l?.hair, 4), shirt: num(l?.shirt, 5), hat: own(hats, l?.hat, 'none'), outfit: own(outfits, l?.outfit, 'plain') });
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];

export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); ctx.blockConcurrencyWhile(async () => { this.s = await ctx.storage.get('duel') ?? null; this.key = await ctx.storage.get('key'); }); }
  get town() { return this.env.TOWN.getByName('town'); }

  async open(code) { if (this.s) return false; this.s = newDuel(code); this.key = crypto.randomUUID(); await this.ctx.storage.put('key', this.key); await this.save(); return true; }
  async fetch() { const [client, server] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(server); return new Response(null, { status: 101, webSocket: client }); }

  async webSocketMessage(ws, text) {
    if (typeof text !== 'string' || text.length > BIG) return ws.close(1009, 'Too big');
    let m; try { m = JSON.parse(text); } catch { return; }
    if (!m || typeof m !== 'object') return; const { id, old } = ws.deserializeAttachment() ?? {}; if (old || (id && !this.s)) return; const say = x => ws.send(JSON.stringify(x)), now = Date.now();
    if (!id) {
      if (m.t !== 'hello') return ws.close(1008, 'Say hello first');
      const p = await this.town.who(m.nick, m.secret); if (!p) { say({ t: 'no', why: 'Your nickname and secret code do not match.' }); return ws.close(1008, 'Unknown player'); }
      if (!this.s) { say({ t: 'no', why: 'This room does not exist. Check the code with your friend.' }); return ws.close(1008, 'No room'); }
      const why = join(this.s, { id: p.id, name: p.nick, look: face(m.look), known: skills.filter(k => Array.isArray(m.known) && m.known.includes(k)) }); if (why) { say({ t: 'no', why }); return ws.close(1008, 'Not possible'); }
      for (const old of this.ctx.getWebSockets()) if (old !== ws && old.deserializeAttachment()?.id === p.id) { old.serializeAttachment({ old: true }); old.close(4000, 'You opened this room somewhere else'); }
      ws.serializeAttachment({ id: p.id });
    } else if (m.t === 'ready') { const p = playerOf(this.s, id); if (p && !['intro', 'play'].includes(this.s.phase)) p.ready = m.on === true; if (canStart(this.s)) await this.begin(); }
    else if (m.t === 'answer') { tick(this.s, now); const r = answer(this.s, id, m.section, m.n, m.a, now); if (r) say({ t: 'checked', section: m.section, n: m.n, ...r }); }
    else if (m.t === 'stop') giveUp(this.s, id, now);
    else if (m.t === 'leave') { leave(this.s, id); ws.serializeAttachment({ old: true }); ws.close(1000, 'Bye'); }
    else return;
    await this.save();
  }
  async begin() {
    const list = shared(this.s), skill = list[seed() % list.length];
    const ids = await this.town.choose(this.s.players.map(p => p.id), SECTIONS.map((_, k) => idsFor(k, skill)), SECTIONS.map(x => x.count));
    if (canStart(this.s)) start(this.s, skill, ids, seed, Date.now());
  }
  async webSocketClose(ws) { try { ws.close(1000); } catch { /* closed already */ } await this.lost(ws); }
  async webSocketError(ws) { await this.lost(ws); }
  async lost(ws) { const { id } = ws.deserializeAttachment() ?? {}; if (!id || !this.s) return; ws.serializeAttachment({ old: true }); gone(this.s, id, Date.now()); await this.save(); }
  async alarm() {
    if (!this.s) return; const now = Date.now(), before = this.s.phase; tick(this.s, now);
    if (wakeAt(this.s) === null && before === this.s.phase) { // nothing happened here for a long time
      for (const ws of this.ctx.getWebSockets()) { try { ws.send(JSON.stringify({ t: 'no', why: 'This room was closed because nobody was playing.' })); ws.close(1000, 'Closed'); } catch { /* already gone */ } }
      this.s = null; return this.ctx.storage.deleteAll();
    }
    await this.save();
  }
  async save() { // keep it, pay when the duel is over, tell everybody, and set the clock
    const s = this.s;
    if (s.phase === 'over' && !s.result.paid) { await this.ctx.storage.put('duel', s); if (s.result.why !== 'empty') await this.town.record(`${this.key}.${s.round}`, s.players.map(p => p.id), s.result.winner, s.skill, s.result.why === 'left'); s.result.paid = true; }
    await this.ctx.storage.put('duel', s); await this.ctx.storage.setAlarm(wakeAt(s) ?? Date.now() + CLOSE);
    for (const ws of this.ctx.getWebSockets()) { const { id } = ws.deserializeAttachment() ?? {}; if (id) try { ws.send(JSON.stringify({ t: 'state', ...view(s, id, Date.now()) })); } catch { /* closing */ } }
  }
}
