// Friends in the same town: the door with the town code, the line to the server, and what everybody on the street sees.
import { calls, inside, MOST, SPEED, tidy, where } from '../game/together.js';
import { lookOf } from '../game/rules.js';
import { EMOTE, emotes, vehicles } from '../game/content.js';
import { KEY } from '../game/save.js';
import { person } from '../draw/sprites.js';
import { preview } from '../draw/world.js';
import { call, isOpen, live } from '../net.js';
import { esc, head } from './bits.js';

const SOON = 150, FAR = 6, SAY = 4000; // ms between two messages, steps that somebody may be off, and how long a bubble stays
export class Together {
  constructor(el, bar, names, game) {
    this.el = el; this.bar = bar; this.names = names; this.game = game; this.people = new Map(); this.tags = new Map(); this.said = new Map(); this.duels = new Map();
    el.addEventListener('click', e => this.click(e)); bar.addEventListener('click', e => this.click(e)); el.addEventListener('submit', e => { e.preventDefault(); this.join(new FormData(e.target).get('code')); });
    el.addEventListener('close', () => { if (!el.open) game.closed(); });
    this.drawBar();
  }
  get last() { try { return this.game.store.getItem(KEY + '-town') ?? ''; } catch { return ''; } }
  screen(title, sub, body, why) { this.el.innerHTML = head(title, sub) + `<div class="body">${why ? `<p class="note bad" role="alert">${esc(why)}</p>` : ''}${body}</div>`; if (!this.el.open) this.el.showModal(); }

  open(why) {
    if (!isOpen) return this.screen('Play with friends', '', '<p class="note">This is not open yet.</p>');
    if (this.line) return this.inside(why);
    if (!this.game.me()) return this.game.signUp(() => this.open());
    this.screen('Play with friends', 'See each other walk around the same town.', `<div class="gates"><div><h3>Open your town</h3><p>You get a code. Give it to your friends, and they appear on your street.</p><button class="big" data-start>Open my town</button></div>
      <form><h3>Visit a friend</h3><label>Town code<input name="code" maxlength="5" minlength="5" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE" value="${esc(this.last)}"></label><button class="big">Go there</button></form></div>
      <p class="note">Up to ${MOST} players fit in one town. Friends see your nickname, your clothes and your ride. Your money, jobs and home stay yours, and everybody sees their own buildings.</p>`, why);
  }
  inside(why) {
    const all = [{ name: `${this.game.me().nick} (you)`, look: lookOf(this.game.state) }, ...this.people.values()];
    this.screen('Your town', this.away ? 'You lost the connection. Trying to come back…' : 'Give this code to your friends.', `<p class="room-code">${esc(this.code)}</p><div class="row"><button class="big" data-copy>Copy the code</button><button data-leave>Leave the town</button></div>
      <p>Your friend opens Wau Code, presses <b>Play with friends</b> and types the code.</p><h3 class="group">In town now: ${all.length} of ${MOST}</h3><ul class="here">${all.map(p => `<li><canvas aria-hidden="true"></canvas><b>${esc(p.name)}</b></li>`).join('')}</ul>`, why);
    this.el.querySelectorAll('.here canvas').forEach((c, i) => preview(c, 24, 32, k => person(k, all[i].look, 12, 30)));
  }
  async start(b) { b.disabled = true; try { this.join((await call('/town', this.game.me())).code); } catch (e) { this.open(e.message); } }
  join(code) {
    code = String(code).toUpperCase().replace(/[^A-Z0-9]/g, ''); this.leave(); this.screen('Play with friends', 'Walking to the town…', '');
    const line = this.line = live(`/town/${code}`, () => ((this.at = performance.now(), { ...this.game.me(), ...(this.sent = this.now()) })), { heard: m => { if (line === this.line) this.heard(m); }, lost: () => { this.away = true; this.changed(); }, over: why => { if (line !== this.line) return; const asked = this.el.open; this.leave(); if (asked) this.open(why); else this.game.toast(esc(why), 'bad'); } });
    this.code = code; this.first = true;
  }
  leave() { this.line?.close(); this.line = null; this.away = false; this.sent = null; this.people.clear(); this.duels.clear(); this.said.clear(); this.changed(); }
  changed() { this.drawBar(); if (this.el.open && this.line && !this.first) this.inside(); }

  heard(m) {
    const put = p => { const old = this.people.get(p.id), at = performance.now() - (Number(p.ago) || 0), q = { ...tidy(p), id: p.id, name: String(p.name), at }; q.emote = q.dir ? null : old?.emote; q.seen = old?.seen ?? where(q, performance.now() - at); this.people.set(p.id, q); return q; };
    if (m.t === 'here') {
      this.people.clear(); this.away = false; m.people.forEach(put); const first = this.first; this.first = false; try { this.game.store.setItem(KEY + '-town', m.code); } catch { /* type it next time */ }
      if (first) { this.game.sound('door'); if (this.people.size) { this.el.close(); this.game.toast(`You are in town with <b>${[...this.people.values()].map(p => esc(p.name)).join(', ')}</b>.`, 'good'); } } this.changed();
    }
    if (m.t === 'came') { const back = this.people.has(m.who.id), p = put(m.who); if (!back) { this.game.sound('ready'); this.game.toast(`<b>${esc(p.name)}</b> is in town!`, 'good'); } this.changed(); }
    if (m.t === 'go') put(m.who);
    const p = this.people.get(m.id); if (!p) return;
    if (m.t === 'left') { this.people.delete(m.id); this.duels.delete(m.id); this.said.delete(m.id); this.game.toast(`<b>${esc(p.name)}</b> went home.`); this.changed(); }
    if (m.t === 'call' && Number.isInteger(m.n) && calls[m.n]) { this.game.sound('chat'); this.said.set(m.id, { text: calls[m.n], until: performance.now() + SAY }); }
    if (m.t === 'emote' && Object.hasOwn(emotes, m.e)) { p.emote = { id: m.e, at: performance.now() / 1000 }; this.game.sound(emotes[m.e].sound); }
    if (m.t === 'duel' && !m.code) { this.duels.delete(m.id); this.drawBar(); }
    else if (m.t === 'duel') { if (m.on || !this.duels.has(m.id)) this.game.sound('ready'); const old = this.duels.get(m.id); this.duels.set(m.id, m); if (m.on || old?.code !== m.code) this.game.toast({ team: `<b>${esc(p.name)}</b> is building something at Studio Projek. Come and help!`, raid: m.on ? `<b>${esc(p.name)}</b> is fighting the boss!` : `<b>${esc(p.name)}</b> needs you for a boss fight!` }[m.kind] ?? (m.on ? `<b>${esc(p.name)}</b> is in a duel now. You can watch!` : `<b>${esc(p.name)}</b> is waiting for you in the colosseum!`), 'badge'); this.drawBar(); }
  }
  invite(code, on = false, kind = 'duel') { this.line?.send({ t: 'duel', code, on, kind }); } // `on`: it has started, so friends can watch; no code: the room is closed

  emote(e) { this.line?.send({ t: 'emote', e }); }

  now() { const w = this.game.world, s = this.game.state; return { x: Math.round(w.x), dir: w.moving ? w.face ? -1 : 1 : 0, left: w.face, ride: s.vehicle, look: lookOf(s) }; }
  tell(still) { // called for every frame, but only news is sent
    if (!this.line || this.first || this.away || !this.sent) return; const t = performance.now(), a = this.sent, b = this.now(); if (still) b.dir = 0;
    if (t - (this.at ?? 0) < SOON) return;
    const same = a.dir === b.dir && a.left === b.left && a.ride === b.ride && JSON.stringify(a.look) === JSON.stringify(b.look) && Math.abs(where(a, t - (this.at ?? t)) - b.x) < FAR * (b.dir ? 4 : 1);
    if (!same && this.line.send({ t: 'go', ...b })) { this.sent = b; this.at = t; }
  }
  others(dt) { // where everybody is right now, gliding over small differences
    const t = performance.now();
    return [...this.people.values()].map(p => { const to = where(p, t - p.at), gap = to - p.seen, step = SPEED * vehicles[p.ride].speed * dt * 1.6; p.seen = Math.abs(gap) > 200 ? to : inside(p.seen + Math.max(-step, Math.min(step, gap))); const moving = Math.abs(gap) > 0.5; return { ...p, x: p.seen, moving, left: moving ? gap < 0 : p.left }; });
  }
  label(list) { // names and bubbles are real text on top of the drawing, so they stay sharp
    const w = this.game.world, t = performance.now(), all = this.line ? [...list, { id: 0, name: '', x: w.x, ride: this.game.state.vehicle, emote: w.emote }] : [], taken = [];
    for (const [id, el] of this.tags) if (!all.some(p => p.id === id)) { el.remove(); this.tags.delete(id); }
    for (const p of all.sort((a, b) => a.x - b.x)) {
      let el = this.tags.get(p.id); if (!el) { el = document.createElement('p'); el.innerHTML = '<i hidden></i><b></b>'; el.lastChild.textContent = p.name; el.lastChild.hidden = !p.name; this.names.append(el); this.tags.set(p.id, el); }
      const say = this.said.get(p.id), text = say?.until > t ? say.text : ''; if (el.firstChild.textContent !== text) { el.firstChild.textContent = text; el.firstChild.hidden = !text; }
      const x = (p.x - w.cam) * w.scale, high = (p.name ? 28 : 0) + (text ? 48 : 0); let y = (w.ground - (p.emote && t / 1000 - p.emote.at < EMOTE ? 38 : p.ride === 'walk' ? 15 : 26)) * w.scale;
      if (high) { for (const o of taken.sort((a, b) => b.y - a.y)) if (Math.abs(o.x - x) < 130 && y > o.y - o.high && y - high < o.y) y = o.y - o.high - 4; taken.push({ x, y, high }); } // above everybody who stands close
      el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`; el.hidden = x < -60 || x > w.w * w.scale + 60;
    }
  }
  drawBar() {
    this.bar.innerHTML = !this.line || this.first ? '<button data-friends>Play with friends</button><button data-open="emotes" aria-keyshortcuts="q">Emotes</button>' : `${[...this.duels].filter(([, m]) => m.kind !== 'raid' || !m.on).map(([id, { code, on, kind }]) => `<button class="big" data-duel="${esc(code)}" data-kind="${esc(kind ?? 'duel')}">${kind === 'team' ? 'Build with' : kind === 'raid' ? 'Fight with' : on ? 'Watch' : 'Duel'} ${esc(this.people.get(id)?.name ?? '')}</button>`).join('')}
      <button data-friends>${this.away ? 'Coming back…' : `Town ${esc(this.code)}: ${this.people.size + 1} here`}</button><button data-open="emotes" aria-keyshortcuts="q">Emotes</button><button data-say aria-expanded="${!!this.talk}">Say…</button>${this.talk ? `<div class="calls">${calls.map((c, n) => `<button data-call="${n}">${c}</button>`).join('')}</div>` : ''}`;
  }
  async click(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if ('friends' in d) this.open(); else if ('start' in d) this.start(b); else if ('leave' in d) { this.leave(); this.open(); }
    else if ('copy' in d) { try { await navigator.clipboard.writeText(this.code); b.textContent = 'Copied!'; } catch { b.textContent = 'Please write it down'; } }
    else if ('say' in d) { this.talk = !this.talk; this.drawBar(); this.bar.querySelector('[data-say]').focus(); }
    else if (d.call) { if (performance.now() - (this.spoke ?? -1e4) < 800) return; this.spoke = performance.now(); if (this.line?.send({ t: 'call', n: +d.call })) this.said.set(0, { text: calls[d.call], until: performance.now() + SAY }); this.talk = false; this.drawBar(); this.game.closed(); }
    else if (d.duel) this.game.duel(d.duel, d.kind);
  }
}
