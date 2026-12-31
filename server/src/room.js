// One live room. It sleeps while nobody sends anything, and wakes up when time is up.
import { DurableObject } from 'cloudflare:workers';
import { answer, canStart, giveUp, gone, hasPlace, join, leave, newDuel, playerOf, SECTIONS, shared, start, tick, view, wakeAt } from './duel.js';
import { idsFor, skills } from './bank/index.js';
import { cheers, face } from '../../src/game/together.js';

const CLOSE = 20 * 60e3, BIG = 64 * 1024, CROWD = 12, QUIET = 1000; // an unused room closes after 20 minutes; friends who watch, and ms between two cheers
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];

export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.cheered = new Map(); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); ctx.blockConcurrencyWhile(async () => { this.s = await ctx.storage.get('duel') ?? null; this.key = await ctx.storage.get('key'); }); }
  get fighting() { return ['intro', 'play'].includes(this.s.phase); }
  get town() { return this.env.TOWN.getByName('town'); }

  async open(code) { if (this.s) return false; this.s = newDuel(code); this.key = crypto.randomUUID(); await this.ctx.storage.put('key', this.key); await this.save(); return true; }
  async fetch() { const [client, server] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(server); return new Response(null, { status: 101, webSocket: client }); }

  async webSocketMessage(ws, text) {
    if (typeof text !== 'string' || text.length > BIG) return ws.close(1009, 'Too big');
    let m; try { m = JSON.parse(text); } catch { return; }
    if (!m || typeof m !== 'object') return; const { id, old, seat } = ws.deserializeAttachment() ?? {}; if (old || (id && !this.s)) return; const say = x => ws.send(JSON.stringify(x)), now = Date.now();
    if (!id) {
      if (m.t !== 'hello') return ws.close(1008, 'Say hello first');
      const p = await this.town.who(m.nick, m.secret); if (!p) { say({ t: 'no', why: 'Your nickname and secret code do not match.' }); return ws.close(1008, 'Unknown player'); }
      if (!this.s) { say({ t: 'no', why: 'This room does not exist. Check the code with your friend.' }); return ws.close(1008, 'No room'); }
      const seat = { id: p.id, name: p.nick, look: face(m.look), known: skills.filter(k => Array.isArray(m.known) && m.known.includes(k)) }; // kept while somebody watches, because they may play later
      const only = m.watch === true && !this.fighting; if (only) leave(this.s, p.id, now); const watch = only || !!join(this.s, seat); // a second window never ends somebody's duel
      for (const old of this.ctx.getWebSockets()) if (old !== ws && old.deserializeAttachment()?.id === p.id) { old.serializeAttachment({ old: true }); old.close(4000, 'You opened this room somewhere else'); }
      if (watch && this.crowd() >= CROWD) { say({ t: 'no', why: 'Too many people are watching this room.' }); return ws.close(1008, 'Not possible'); }
      ws.serializeAttachment(watch ? { id: p.id, seat } : { id: p.id });
    } else if (m.t === 'leave') { if (!seat) leave(this.s, id, now); ws.serializeAttachment({ old: true }); ws.close(1000, 'Bye'); }
    else if (seat) { // a friend who watches
      if (m.t === 'cheer' && Number.isInteger(m.n) && cheers[m.n]) { if (now - (this.cheered.get(id) ?? 0) < QUIET) return; this.cheered.set(id, now); return this.tell(() => ({ t: 'cheer', name: seat.name, n: m.n })); }
      if (m.t !== 'play' || !hasPlace(this.s) || join(this.s, seat)) return; ws.serializeAttachment({ id });
    } else if (m.t === 'ready') { const p = playerOf(this.s, id); if (p && !this.fighting) p.ready = m.on === true; if (canStart(this.s)) await this.begin(); }
    else if (m.t === 'answer') { tick(this.s, now); const r = answer(this.s, id, m.section, m.n, m.a, now); if (r) say({ t: 'checked', section: m.section, n: m.n, ...r }); }
    else if (m.t === 'stop') giveUp(this.s, id, now);
    else if (m.t === 'watch' && !this.fighting) { const { name, look, known } = playerOf(this.s, id); leave(this.s, id, now); ws.serializeAttachment({ id, seat: { id, name, look, known } }); if (canStart(this.s)) await this.begin(); }
    else return;
    await this.save();
  }
  async begin() {
    const list = shared(this.s), skill = list[seed() % list.length];
    const ids = await this.town.choose(this.s.players.filter(p => p.here).map(p => p.id), SECTIONS.map((_, k) => idsFor(k, skill)), SECTIONS.map(x => x.count));
    if (canStart(this.s)) start(this.s, skill, ids, seed, Date.now());
  }
  async webSocketClose(ws) { try { ws.close(1000); } catch { /* closed already */ } await this.lost(ws); }
  async webSocketError(ws) { await this.lost(ws); }
  async lost(ws) { const { id, seat } = ws.deserializeAttachment() ?? {}; if (!id || !this.s) return; ws.serializeAttachment({ old: true }); if (!seat) gone(this.s, id, Date.now()); await this.save(); }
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
    if (s.phase === 'over' && !s.result.paid) { await this.ctx.storage.put('duel', s); if (s.result.why !== 'empty') await this.town.record(`${this.key}.${s.round}`, s.players.map(p => p.id), s.result.winner, s.skill, s.players.filter(p => p.out).map(p => p.id)); s.result.paid = true; }
    await this.ctx.storage.put('duel', s); await this.ctx.storage.setAlarm(wakeAt(s) ?? Date.now() + CLOSE);
    const crowd = this.crowd(); this.tell((id, seat) => ({ t: 'state', crowd, ...view(s, seat ? null : id, Date.now()) }));
  }
  crowd() { return this.ctx.getWebSockets().filter(ws => ws.deserializeAttachment()?.seat).length; }
  tell(make) { for (const ws of this.ctx.getWebSockets()) { const { id, seat } = ws.deserializeAttachment() ?? {}; if (id) try { ws.send(JSON.stringify(make(id, seat))); } catch { /* closing */ } } }
}
