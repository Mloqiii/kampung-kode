// The friend list, and visits to a friend's home. It lives in the same window as the shared town.
import { crops, homes, ranks } from '../game/content.js';
import { asGame, snap, stickers, tidyHome } from '../game/visit.js';
import { face } from '../game/together.js';
import { person } from '../draw/sprites.js';
import { preview } from '../draw/world.js';
import { call, isOpen } from '../net.js';
import { art, esc, pic } from './bits.js';

const EVERY = 60000, NONE = { pals: [], asks: [], asked: [], notes: [] };
export class Pals {
  constructor(el, game) {
    this.el = el; this.game = game; this.data = NONE; this.sent = ''; this.there = null;
    el.addEventListener('click', e => this.click(e)); el.addEventListener('submit', e => { if (e.target.dataset.form === 'pal') { e.preventDefault(); this.change({ ask: new FormData(e.target).get('nick') }, e.target); } });
    el.addEventListener('close', () => { if (!el.open) this.there = null; });
    if (isOpen) { setInterval(() => this.sync(), EVERY); document.addEventListener('visibilitychange', () => this.sync()); }
  }
  get news() { return this.data.asks.length; }
  get online() { return this.data.pals.filter(p => p.on).length; }

  async sync(more) { // with `more` it is something that the player pressed, and then a mistake is shown
    const me = this.game.me(); if (!isOpen || !me || (!more && (!this.game.playing() || document.hidden))) return;
    if (this.nick !== me.nick) { this.nick = me.nick; this.data = NONE; this.sent = ''; this.known = false; }
    const home = snap(this.game.state), text = JSON.stringify(home), fresh = this.data.pals.length > 0 && text !== this.sent, turn = this.turn = {}; let r;
    try { r = await call('/pals', { nick: me.nick, secret: me.secret, code: this.game.code(), since: this.game.state.guest, ...(fresh && { home }), ...more }); } catch (e) { if (more && !more.off) throw e; return; }
    if (fresh) this.sent = text; if (turn !== this.turn || this.nick !== me.nick || !this.game.playing()) return;
    const old = this.data; this.data = { pals: r.pals.map(p => ({ nick: String(p.nick), look: face(p.look), on: p.on === true, code: p.on && p.code })).sort((x, y) => y.on - x.on), asks: r.asks.map(String), asked: r.asked.map(String) };
    if (this.known) for (const p of this.data.pals) { const was = old.pals.find(q => q.nick === p.nick); if (!was && old.asked.includes(p.nick)) this.game.toast(`<b>${esc(p.nick)}</b> is your friend now!`, 'badge'); else if (p.on && was && !was.on) this.game.toast(`<b>${esc(p.nick)}</b> is online.`, 'good'); }
    for (const a of this.data.asks) if (!old.asks.includes(a)) { this.game.sound('ready'); this.game.toast(`<b>${esc(a)}</b> wants to be your friend. Open Play with friends to answer.`, 'badge'); }
    for (const note of r.notes) this.game.do({ type: 'visited', note });
    this.known = true; this.draw(); if (this.data.pals.length && JSON.stringify(snap(this.game.state)) !== this.sent) this.sync();
  }
  draw() { this.game.changed(); const box = this.el.open && this.el.querySelector('#pals'); if (!box) return; const f = box.contains(document.activeElement) && document.activeElement.textContent; box.innerHTML = this.list(); this.faces(); if (f) [...box.querySelectorAll('button')].find(b => b.textContent === f)?.focus(); }
  faces() { this.el.querySelectorAll('.pal canvas').forEach((c, i) => preview(c, 24, 32, k => person(k, this.data.pals[i].look, 12, 30))); }

  html() { return `<div id="pals">${this.list()}</div><form data-form="pal" class="add-pal"><label>Add a friend by nickname<input name="nick" maxlength="14" minlength="3" required autocomplete="off" autocapitalize="off" spellcheck="false"></label><button>Ask to be friends</button></form>`; }
  list() {
    const { pals, asks, asked } = this.data, n = esc, mine = this.game.code(), b = (k, nick, text, big) => `<button ${big ? 'class="big" ' : ''}data-${k}="${n(nick)}">${text}</button>`;
    return `<h3 class="group">Your friends${pals.length ? `: ${this.online} of ${pals.length} online` : ''}</h3>${asks.map(a => `<div class="note good row"><p><b>${n(a)}</b> wants to be your friend. Friends can see when you play, join your town and visit your home.</p>${b('yes', a, 'Yes', 1)}${b('no', a, 'No')}</div>`).join('')}
      ${pals.length ? `<ul class="pals">${pals.map(p => `<li class="pal ${p.on ? 'on' : ''}"><canvas aria-hidden="true"></canvas><span><b>${n(p.nick)}</b><small>${!p.on ? 'Not playing now' : !p.code ? 'Online, in their own town' : p.code === mine ? 'Here in town with you' : 'Online, in a shared town'}</small></span>${p.code && p.code !== mine ? b('joinpal', p.code, 'Join', 1) : ''}${b('home', p.nick, 'Visit home')}${b('drop', p.nick, 'Remove')}</li>`).join('')}</ul><div class="row">${b('home', this.game.me()?.nick ?? '', 'My home and guest book')}</div>` : '<p class="note">Nobody yet. Ask a friend for their nickname and add them once. Then you see when they play, and you can join them without a code.</p>'}
      ${asked.length ? `<p>No answer yet: ${asked.map(a => `<b>${n(a)}</b> <button data-drop="${n(a)}" aria-label="Take back the question to ${n(a)}">✕</button>`).join(' ')}</p>` : ''}`;
  }
  say(why, good) { this.el.querySelector('.trouble')?.remove(); this.el.querySelector('.body')?.insertAdjacentHTML('afterbegin', `<p class="note ${good ? 'good' : 'bad'} trouble" role="alert">${esc(why)}</p>`); this.el.scrollTop = 0; }
  async change(more, box) {
    const all = box.querySelectorAll('button'); all.forEach(b => { b.disabled = true; });
    try { await this.sync(more); if (more.ask) { box.reset(); this.say(this.data.pals.some(p => p.nick.toLowerCase() === more.ask.trim().toLowerCase()) ? 'You are friends now!' : 'Your friend sees the question in their game. Now they have to say yes.', true); } else this.el.querySelector('.trouble')?.remove(); } catch (e) { this.say(e.message); }
    all.forEach(b => { b.disabled = false; });
  }

  async visit(friend, more) {
    const me = this.game.me(), turn = this.door = {}; if (!more) { this.there = {}; this.game.screen(esc(friend), 'Knocking on the door…', ''); }
    let r; try { r = await call('/visit', { nick: me.nick, secret: me.secret, friend, ...more }); } catch (e) { if (turn === this.door && this.el.open) { this.say(e.message); if (!more) this.el.querySelector('.body').insertAdjacentHTML('beforeend', '<div class="row"><button class="big" data-friends>Back to your friends</button></div>'); } return; }
    if (turn !== this.door || !this.el.open) return; if (!more) this.game.sound('door'); else this.game.sound(more.water ? 'splash' : 'badge');
    const h = tidyHome(r.home), who = esc(String(r.nick)), book = r.book.filter(x => Object.hasOwn(stickers, x.what)), s = h && asGame(h); this.there = s ?? {};
    const beds = h ? h.garden.filter(Boolean) : [];
    this.game.screen(r.own ? 'Your home, as friends see it' : `${who}’s home`, h ? `${homes[h.home].name}. Level ${s.level}, ${ranks[h.rank].name}.` : '', `${!h ? `<p class="note">${r.own ? 'Your friends cannot see your home yet. Play for a minute, then look again.' : `The door is closed. ${who} has not played since you became friends. Come back later!`}</p>` : `
      <div class="visit-top">${art('home', h.home)}<ul class="records"><li><span>Achievements</span><b>${h.badges}</b></li><li><span>Tower floors</span><b>${h.tower}</b></li><li><span>Kinds of fish</span><b>${h.caught.filter(f => f !== 'boot').length}</b></li></ul></div>
      <canvas id="their-room" role="img" aria-label="The bedroom"></canvas><canvas id="their-living" role="img" aria-label="The living room"></canvas>
      <h3 class="group">Garden</h3>${beds.length ? `<ul class="beds">${beds.map(g => { const c = crops[g.id], left = c.grow - g.grown; return `<li><canvas class="art art-item" data-art="bed" data-id="${g.id}" data-k="${g.grown / c.grow}" aria-hidden="true"></canvas><b>${c.name}</b>${!left ? '<small>Ready to pick</small>' : r.own || r.watered ? `<small>${left} more job${left > 1 ? 's' : ''}</small>` : `<button data-water="${g.id}">Water it</button>`}</li>`; }).join('')}</ul>${r.own ? '' : `<p class="note ${r.watered ? 'good' : ''}">${r.watered ? `You watered a plant today. It grows one step when ${who} plays.` : 'You can water one plant a day. It then grows one step.'}</p>`}` : '<p class="note">Nothing is growing here now.</p>'}`}
      <h3 class="group">Guest book</h3>${r.own ? '' : r.stuck ? '<p class="note good">Your sticker for today is in the book.</p>' : `<div class="stickers">${Object.entries(stickers).map(([id, [icon, text]]) => `<button data-sticker="${id}">${pic(icon)} ${text}</button>`).join('')}</div>`}
      ${book.length ? `<ul class="book">${book.map(x => `<li>${pic(stickers[x.what][0])}<span><b>${esc(x.nick)}</b> ${stickers[x.what][1]}<small>${esc(x.day)}</small></span></li>`).join('')}</ul>` : `<p class="note">${r.own ? 'No stickers yet. Invite your friends!' : 'The book is still empty. Be the first!'}</p>`}
      <div class="row"><button class="big" data-friends>Back to your friends</button></div>`);
    this.game.paint(this.el); this.at = friend;
  }
  click(e) {
    const b = e.target.closest('button'), d = b?.dataset; if (!b || b.disabled) return;
    if (d.home) this.visit(d.home); else if (d.water || d.sticker) { b.disabled = true; this.visit(this.at, d.water ? { water: d.water } : { sticker: d.sticker }).finally(() => { b.disabled = false; }); }
    else if (d.joinpal) this.game.join(d.joinpal); else if (d.yes || d.no) this.change(d.yes ? { yes: d.yes } : { no: d.no }, b.parentElement);
    else if (d.drop) { if (!this.data.pals.some(p => p.nick === d.drop) || d.sure) this.change({ drop: d.drop }, b.parentElement); else { d.sure = 1; b.textContent = 'Really remove?'; } }
  }
}
