// The colosseum: joining, the hall with the leaderboard, a room for two, and the live duel.
import { hats, outfits, things } from '../game/content.js';
import { doneCount, lookOf } from '../game/rules.js';
import { KEY } from '../game/save.js';
import { skills } from '../jobs/index.js';
import { person } from '../draw/sprites.js';
import { preview } from '../draw/world.js';
import { call, isOpen, live } from '../net.js';
import { Bench } from './bench.js';
import { art, confetti, esc, head, rm } from './bits.js';

const PARTS = [['Multiple choice', '5 questions, 10 points each. You get one try.'], ['Scenario', 'Read the story and write the code. 60 points. Try as often as you like.'], ['Logic', '3 puzzles, 20 points each. You get one try.']];
const prizes = [...Object.entries(hats).map(x => ['hat', ...x]), ...Object.entries(outfits).map(x => ['outfit', ...x]), ...Object.entries(things).map(x => ['thing', ...x])].filter(x => x[2].won).sort((a, b) => a[2].won - b[2].won);
const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

export class Duel {
  constructor(el, game) {
    this.el = el; this.game = game; try { this.me = JSON.parse(game.store.getItem(KEY + '-duel') ?? 'null'); } catch { this.me = null; }
    el.addEventListener('click', e => this.click(e)); el.addEventListener('submit', e => { if (e.target.id !== 'prompt' && !e.target.matches('.nano')) this.submit(e); });
    el.addEventListener('cancel', e => { if (this.line) { e.preventDefault(); this.askLeave(); } }); el.addEventListener('close', () => { if (el.open) return; this.quit(); game.closed(); });
    el.addEventListener('keydown', e => { if (/^[1-4]$/.test(e.key) && !e.target.matches('input, textarea')) this.$(`.answers button:nth-child(${e.key}):enabled`)?.click(); });
  }
  $(q) { return this.el.querySelector(q); }
  get known() { return Object.keys(skills).filter(k => doneCount(this.game.state, k)); }
  get fighting() { return ['intro', 'play'].includes(this.v?.phase); }
  keepMe(me) { this.me = me; try { me ? this.game.store.setItem(KEY + '-duel', JSON.stringify(me)) : this.game.store.removeItem(KEY + '-duel'); } catch { /* it lasts until the page closes */ } }
  screen(title, sub, body) { this.el.innerHTML = head(title, sub) + `<div class="body">${body}</div>`; if (!this.el.open) this.el.showModal(); this.el.scrollTop = 0; this.game.paint(this.el); }
  say(why) { this.$('.trouble')?.remove(); this.$('.body')?.insertAdjacentHTML('afterbegin', `<p class="note bad trouble" role="alert">${esc(why)}</p>`); this.el.scrollTop = 0; }

  /* ---------- outside the arena ---------- */
  open(then) { this.then = then; if (!isOpen) return this.screen('The Colosseum', 'Duel a friend with real code.', '<p class="note">The gates are still closed. The colosseum opens soon!</p>'); this.me ? this.hall() : this.door(); }
  door(why) {
    this.screen(this.then ? 'Play with friends' : 'The Colosseum', this.then ? 'First choose a nickname.' : 'Duel a friend with real code.', `<p>${this.then ? 'Your friends see this name above your head. You use the same name in the colosseum.' : 'Two players, three rounds, ten minutes. The faster and better coder wins money, experience and things that no shop sells.'}</p>
      <form class="enter" data-form="join"><label>Choose a nickname<input name="nick" maxlength="14" minlength="3" required autocomplete="off" value="${esc(this.game.state.name === 'Player' ? '' : this.game.state.name.slice(0, 14))}"></label><button class="big">${this.then ? 'Use this name' : 'Join the colosseum'}</button></form>
      <p class="note">Other players can see your nickname, so do not use your full real name. The colosseum keeps your nickname, your results and which questions you had, and nothing else about you.</p>
      <details><summary>I already have a secret code</summary><form class="enter" data-form="back"><label>Nickname<input name="nick" maxlength="14" required autocomplete="off"></label><label>Secret code<input name="secret" maxlength="20" required autocomplete="off" autocapitalize="characters" placeholder="ABCD-EFGH-JKLM"></label><button>Come in</button></form></details>`); if (why) this.say(why);
  }
  code() { this.screen(`Welcome, ${esc(this.me.nick)}!`, 'This is your secret code.', `<p class="room-code" data-secret>${esc(this.me.secret)}</p><p><b>Write it down.</b> You need it to play on another device. Nobody can look it up for you, and there is no email to reset it.</p><div class="row"><button data-copy="${esc(this.me.secret)}">Copy the code</button><button class="big" data-hall>I kept it safe</button></div>`); }
  async hall(why) {
    if (this.then) { const next = this.then; this.then = null; this.el.close(); return next(); } // somebody only needed a nickname
    this.v = null; const token = this.token = {}; this.screen('The Colosseum', `You are ${esc(this.me.nick)}.`, '<p class="note">Opening the gates…</p>');
    let me, board; try { [me, board] = await Promise.all([call('/me', this.me), call('/board')]); } catch (e) { if (token !== this.token || !this.el.open) return; if (e.status === 401) { this.keepMe(null); return this.door(e.message); } this.$('.body').innerHTML = `<div class="row"><button class="big" data-hall>Try again</button></div>`; return this.say(e.message); }
    if (token !== this.token || !this.el.open) return; await this.collect(me); this.board = board; const known = this.known, own = this.game.state, has = (kind, id) => own[kind + 's'].includes(id);
    const list = (k, name) => `<section><h3 class="group">${name}</h3>${board[k].length ? `<ol class="top">${board[k].map(p => `<li class="${p.nick === me.nick ? 'mine' : ''}"><span>${esc(p.nick)}</span><b>${many(p.wins, 'win')}</b></li>`).join('')}</ol>` : '<p class="note">Nobody yet. You could be the first!</p>'}</section>`;
    this.$('.body').innerHTML = `<ul class="records"><li><span>Wins that count</span><b>${me.wins}</b></li><li><span>Duels</span><b>${me.duels}</b></li><li><span>Duels with a prize today</span><b>${me.paidLeft} left</b></li></ul>
      ${known.length ? `<div class="gates"><div><h3>Start a duel</h3><p>Make a room and give the code to a friend.</p><button class="big" data-room>Make a room</button></div><form data-form="room"><h3>Join a friend</h3><label>Room code<input name="code" maxlength="5" minlength="5" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE"></label><button class="big">Go in</button></form></div>` : '<p class="note">Finish one job at the Kode office first. The colosseum only asks about languages you have worked with.</p>'}
      <div class="boards">${list('week', 'This week')}${list('all', 'All time')}</div>
      <h3 class="group">Only for winners</h3><ul class="cards">${prizes.map(([kind, id, x]) => `<li class="card ${has(kind, id) ? 'rare' : ''}">${art(kind, id)}<div><b>${x.name}</b><p>${has(kind, id) ? 'Yours!' : `For ${many(x.won, 'win')}. You have ${Math.min(me.wins, x.won)}.`}</p></div></li>`).join('')}</ul>
      <details><summary>The rules</summary><ul class="rules"><li>The game picks a language that both players have worked with.</li>${PARTS.map(([n, t], i) => `<li><b>${n}</b> (${[2, 5, 3][i]} minutes): ${t}</li>`).join('')}<li>Most points win. With the same points, the faster player wins.</li><li>You can win money and experience in 3 duels a day. After that you play for the leaderboard.</li><li>On the leaderboard, only your first win of the day against the same player counts.</li><li>Type your own code. Text from outside the game cannot be pasted.</li><li>If you lose the connection, you have 30 seconds to come back. Who leaves a duel loses it and gets no prize.</li></ul></details>
      <details><summary>My secret code</summary><p class="room-code small">${esc(this.me.secret)}</p><div class="row"><button data-copy="${esc(this.me.secret)}">Copy</button><button data-out>Play as somebody else</button></div></details>`;
    this.game.paint(this.el); if (why) this.say(why);
  }
  async collect(me) { // prizes wait on the server until this game has saved them
    const got = []; for (const prize of me.prizes) { const n = this.game.do({ type: 'duelPrize', prize }); if (n) got.push([prize.id, n.find(x => x.type === 'duelPrize')]); }
    if (got.length) call('/take', { ...this.me, ids: got.map(x => x[0]) }).catch(() => {}); // next time then: the game never pays the same prize twice
    return got.map(x => x[1]).filter(Boolean);
  }
  async submit(e) {
    e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)), kind = f.dataset.form, b = f.querySelector('button'); if (b.disabled) return;
    if (kind === 'logic') return this.reply(+f.dataset.n, d.a);
    if (kind === 'room') return this.enter(d.code.toUpperCase().replace(/[^A-Z0-9]/g, ''));
    b.disabled = true;
    try { if (kind === 'join') { this.keepMe(await call('/join', { nick: d.nick })); this.code(); } else { const me = await call('/me', d); this.keepMe({ nick: me.nick, secret: d.secret.trim().toUpperCase() }); this.hall(); } } catch (x) { b.disabled = false; this.say(x.message); }
  }
  async make(b) { b.disabled = true; try { const { code } = await call('/open', this.me); this.enter(code); this.game.made(code); } catch (e) { b.disabled = false; this.say(e.message); } }

  /* ---------- in a room ---------- */
  enter(code) {
    this.quit(); this.token = {}; this.screen(`Room ${esc(code)}`, 'Finding your place…', '');
    this.line = live(`/room/${code}`, () => ({ ...this.me, look: lookOf(this.game.state), known: this.known }), { heard: m => this.heard(m), lost: () => this.offline(true), over: why => { this.quit(); this.hall(why); } });
  }
  quit() { this.line?.close(); this.line = this.v = this.drawn = null; clearInterval(this.beat); this.bench?.clear(); this.bench = null; }
  offline(on) { this.el.classList.toggle('offline', on); }
  heard(m) {
    this.offline(false); if (m.t === 'checked') { this.game.sound(m.ok ? 'coin' : 'no'); if (m.section === 1) this.bench?.checked(m); else this.flash(m); return; }
    if (m.t !== 'state') return; const old = this.v; this.v = m; this.ends = m.left === null ? null : performance.now() + m.left;
    const key = [m.round, m.phase, m.section].join(); if (this.drawn !== key) { this.drawn = key; this.stage(old); } this.update();
  }
  stage() { // a new part begins, so draw everything again
    const v = this.v; clearInterval(this.beat); this.bench?.clear(); this.bench = null; this.sent = new Set(); this.prize = null;
    const bar = `<div class="bar"><span class="side"><canvas data-face="me" aria-hidden="true"></canvas><span><b>${esc(v.me.name)}</b><i id="mine"></i></span></span><span class="time"><small>${this.fighting ? esc(skills[v.skill]) : ''}</small><b id="clock" role="timer"></b></span><span class="side foe"><span><b id="foe-name"></b><i id="theirs"></i></span><canvas data-face="foe" aria-hidden="true"></canvas></span></div><p class="lost" role="alert">You lost the connection. Trying to come back…</p><div class="sure" hidden><p>Leave now? ${this.fighting ? 'Your friend wins this duel.' : ''}</p><button data-leave>Yes, leave</button><button data-stay class="big">Stay</button></div>`;
    this.el.innerHTML = `<h2 class="sr">The Colosseum, room ${esc(v.code)}</h2>${bar}<div class="body ring"></div>`; const box = this.$('.ring'); this.el.scrollTop = 0;
    if (v.phase === 'intro') { this.game.sound(v.section ? 'ready' : 'promoted'); box.innerHTML = `<div class="next-up">${v.section ? '' : `<p>The game chose</p><h3 class="big-score">${esc(skills[v.skill])}</h3>`}<p>Part ${v.section + 1} of 3</p><h3 class="big-score">${PARTS[v.section][0]}</h3><p>${PARTS[v.section][1]}</p></div>`; }
    if (v.phase === 'play') { box.innerHTML = '<div class="work-here"></div><p class="note waiting" role="status" hidden></p>'; if (v.section === 1) { this.bench = new Bench(this.$('.work-here'), { get state() { return null; }, do() {}, sound: this.game.sound, closed() {} }, a => this.line.send({ t: 'answer', section: 1, n: 0, a })); if (!v.me.ended) this.bench.set(v.items[0], v.skill, `${v.code}-${v.round}`); } }
    if (v.phase === 'over') this.over(box);
    this.beat = setInterval(() => this.tick(), 200); this.tick();
  }
  tick() { const c = this.$('#clock'); if (!c) return; const left = this.ends === null || !this.ends ? null : this.ends - performance.now(), t = left === null ? '' : clock(left); if (c.textContent !== t) { c.textContent = t; c.classList.toggle('soon', left !== null && left < 15000 && this.v.phase === 'play'); if (left !== null && left < 5500 && left > 0) this.game.sound('key'); } }
  update() { // the same part, but something changed: scores, who is ready, my answers
    const v = this.v, { me, foe } = v, set = (q, t) => { const e = this.$(q); if (e && e.textContent !== t) e.textContent = t; };
    set('#foe-name', foe?.name ?? 'Waiting for a friend…'); const line = (p, mine) => !p ? '' : !p.here && !mine ? 'Lost the connection' : v.phase === 'lobby' ? p.ready ? 'Ready!' : 'Not ready yet' : v.phase === 'over' && p.ready ? 'Wants to play again!' : many(p.score, 'point'); set('#mine', line(me, true)); set('#theirs', line(foe));
    for (const [who, p] of [['me', me], ['foe', foe]]) { const c = this.$(`[data-face=${who}]`); if (c) preview(c, 24, 32, k => { if (p) person(k, p.look, 12, 30, { flip: who === 'foe' }); }); }
    if (v.phase === 'lobby') this.lobby();
    if (v.phase === 'over') { const b = this.$('[data-again]'); if (b) { b.disabled = !foe?.here || me.ready; b.textContent = me.ready ? `Waiting for ${foe?.name ?? ''}…` : 'Play again'; } }
    if (v.phase === 'play') {
      if (v.section === 0) this.choices(); if (v.section === 2) this.logic();
      const w = this.$('.waiting'), n = v.items.length; w.hidden = !me.ended; w.textContent = !me.ended ? '' : foe.ended ? 'Both finished!' : `You are finished. ${foe.name} is still working${n > 1 ? `: ${foe.done} of ${n} done` : ''}.`;
      if (me.ended && v.section === 1 && this.bench && !this.bench.solved) { this.bench.clear(); }
    }
  }
  lobby() {
    const v = this.v, common = v.shared.map(k => skills[k]), box = this.$('.ring'), html = `<p>Give this code to your friend:</p><p class="room-code">${esc(v.code)}</p><div class="row"><button data-copy="${esc(v.code)}">Copy the code</button></div>
      ${!v.foe ? '<p class="note">Your friend opens Kampung Kode, walks to the colosseum and types the code.</p>' : common.length ? `<p class="note good">The game will pick one of these: ${esc(common.join(', '))}.</p>` : '<p class="note bad">You two have no language in common yet. Finish one job in the same language, then make a new room.</p>'}
      <div class="row"><button class="big" data-ready ${v.foe && common.length ? '' : 'disabled'}>${v.me.ready ? 'Wait, not yet' : 'I am ready'}</button><button data-askleave>Leave</button></div>`;
    if (this.last !== html || !box.innerHTML) { const f = document.activeElement?.dataset; const at = f && 'ready' in f; box.innerHTML = this.last = html; if (at) this.$('[data-ready]').focus(); }
  }
  choices() {
    const { items, me } = this.v, n = items.findIndex(x => x.ok === undefined), box = this.$('.work-here'), dots = `<p class="dots" role="img" aria-label="${me.done} of ${items.length} answered">${items.map(x => `<i class="${x.ok === undefined ? '' : x.ok ? 'yes' : 'no'}"></i>`).join('')}</p>`;
    if (box.dataset.n === String(n)) return; box.dataset.n = n;
    box.innerHTML = dots + (n < 0 ? '' : `<div class="ask-box"><p id="talk"><small>${n + 1} of ${items.length}</small> ${esc(items[n].q)}</p><div class="answers">${items[n].options.map((o, i) => `<button data-pick="${i}"><kbd>${i + 1}</kbd> <span>${esc(o)}</span></button>`).join('')}</div></div>`);
    if (matchMedia('(pointer:fine)').matches) this.$('.answers button')?.focus({ preventScroll: true });
  }
  logic() {
    const { items } = this.v, box = this.$('.work-here');
    if (!box.innerHTML) { box.innerHTML = items.map((x, n) => `<form class="puzzle" data-form="logic" data-n="${n}"><p>${esc(x.q)}</p>${x.code ? `<pre>${esc(x.code)}</pre>` : ''}<div class="row"><input class="typed" name="a" maxlength="60" required autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer to puzzle ${n + 1}"><button class="big">Answer</button><b class="mark" role="status"></b></div></form>`).join(''); if (matchMedia('(pointer:fine)').matches) box.querySelector('input').focus(); }
    items.forEach((x, n) => { const f = box.children[n]; if (x.ok === undefined || f.dataset.done) return; f.dataset.done = 1; const had = f.contains(document.activeElement); f.elements.a.value = x.a; for (const e of f.elements) e.disabled = true; f.classList.add(x.ok ? 'yes' : 'no'); f.querySelector('.mark').textContent = x.ok ? 'Right! +20' : 'Not right'; if (had) box.querySelector('input:enabled')?.focus(); });
  }
  flash(m) { const t = this.$('#mine'); if (!t) return; t.classList.remove('up', 'down'); void t.offsetWidth; t.classList.add(m.ok ? 'up' : 'down'); }
  reply(n, a) { if (this.sent.has(n) || this.v?.phase !== 'play') return; if (!this.line.send({ t: 'answer', section: this.v.section, n, a })) return; this.sent.add(n); setTimeout(() => this.sent?.delete(n), 3000); } // may be sent again when the first one got lost
  async over(box) {
    const v = this.v, { won, why, ms } = v.result, foe = v.foe?.name ?? 'Your friend', token = this.token;
    this.game.sound(won ? 'win' : 'over'); if (won) confetti(this.el);
    box.innerHTML = `<h3 class="big-score">${won ? 'You won!' : won === null ? 'Nobody won' : `${esc(foe)} won`}</h3><p>${why === 'left' ? won ? `${esc(foe)} left the arena.` : 'You left the arena.' : why === 'time' ? `The same points, but ${won ? 'you were' : `${esc(foe)} was`} faster: ${clock(Math.min(...ms))} against ${clock(Math.max(...ms))}.` : why === 'draw' ? 'The same points and the same time. That almost never happens!' : why === 'empty' ? 'Both of you lost the connection.' : won ? 'Better answers, more points.' : 'A good fight. Look at the answers below, and ask for another round!'}</p>
      <div class="prize" role="status"></div><div class="row"><button class="big" data-again>Play again</button><button data-askleave>Back to the hall</button></div>
      ${v.review ? PARTS.map(([name], k) => `<h3 class="group">${name}</h3><ul class="review">${v.review[k].map(q => `<li class="${q.ok ? 'yes' : 'no'}"><b>${esc(q.q)}</b>${q.code ? `<pre>${esc(q.code)}</pre>` : ''}${k === 1 ? `<details><summary>${q.ok ? 'You solved it. Compare with our answer' : 'See one full answer'}</summary><pre>${esc(q.right)}</pre></details>` : `<p>${q.a === undefined ? 'No answer. ' : q.ok ? '' : `You said: ${esc(q.a)}. `}Right answer: <b>${esc(q.right)}</b>. ${esc(q.why)}</p>`}</li>`).join('')}</ul>`).join('') : ''}`;
    if (why === 'empty') return; let got = [], me; try { me = await call('/me', this.me); got = await this.collect(me); } catch { /* it waits in the hall */ } if (token !== this.token || !this.v || this.v.phase !== 'over') return;
    const at = this.$('.prize'); if (at) { const all = got.filter(p => p.money || p.item); at.innerHTML = all.length ? all.map(p => `<div class="note good">${p.item ? art({ gladiator: 'hat', laurel: 'hat', champion: 'outfit' }[p.item] ?? 'thing', p.item) : ''}<p>${p.money ? `You get <b>${rm(p.money)}</b> and <b>${p.xp} XP</b>.` : ''}${p.name ? ` And something new: <b>${p.name}</b>!` : ''}</p></div>`).join('') : me ? `<p class="note">${why === 'left' && !won ? 'There is no prize for leaving.' : 'You already had 3 duels with a prize today, so this one was for honour.'}</p>` : '<p class="note">Your prize waits for you in the hall.</p>'; this.game.paint(this.el); }
  }
  askLeave() { const s = this.$('.sure'); if (!s) { this.quit(); return this.hall(); } s.hidden = false; s.querySelector('[data-stay]').focus(); s.scrollIntoView({ block: 'nearest' }); }

  async click(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if ('hall' in d) this.hall(); else if ('room' in d) this.make(b);
    else if ('out' in d) { if (b.dataset.sure) { this.keepMe(null); this.door(); } else { b.dataset.sure = 1; b.textContent = 'Did you keep your code? Tap again to leave'; } }
    else if (d.copy) { try { await navigator.clipboard.writeText(d.copy); b.textContent = 'Copied!'; } catch { b.textContent = 'Please write it down'; } }
    else if ('ready' in d) this.line.send({ t: 'ready', on: !this.v.me.ready }); else if ('again' in d) this.line.send({ t: 'ready', on: true });
    else if (d.pick) { const n = +this.$('.work-here').dataset.n; this.reply(n, this.v.items[n].options[+d.pick]); }
    else if ('stop' in d) { if (b.dataset.sure) this.line.send({ t: 'stop' }); else { b.dataset.sure = 1; b.textContent = 'No points for this part. Tap again to stop'; } }
    else if ('askleave' in d) { if (this.v?.phase === 'over' || !this.v?.foe) { this.line.send({ t: 'leave' }); this.quit(); this.hall(); } else this.askLeave(); }
    else if ('leave' in d) { this.line?.send({ t: 'leave' }); this.quit(); this.hall(); } else if ('stay' in d) this.$('.sure').hidden = true;
  }
}
