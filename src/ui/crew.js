// Bandar Data with friends: the team project, the boss raid and the weekly tournament. The server keeps the score, this draws it.
import { monster } from '../draw/monsters.js';
import { P, person, rect } from '../draw/sprites.js';
import { preview } from '../draw/world.js';
import { monsters } from '../game/content.js';
import { doneCount, lookOf } from '../game/rules.js';
import { helps } from '../game/together.js';
import { goalsDone, skills } from '../jobs/index.js';
import { partOf, projects, ready } from '../jobs/projects.js';
import { call, isOpen, live } from '../net.js';
import { ask } from '../runner.js';
import { Bench } from './bench.js';
import { art, confetti, esc, head, rm } from './bits.js';
import { stage } from './games.js';
import { straight } from './work.js';

const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, fine = () => matchMedia('(pointer:fine)').matches;
const PLACES = {
  team: { name: 'Studio Projek', sub: 'Build one real thing together, live.', make: 'Start a team', about: 'Two to four friends build one project at the same time. Everybody takes a part, and you see each other’s code while it is being typed. At the end the parts become one real thing that you can keep.', rules: ['A project has 8 parts. The last 4 open when the first 4 are done.', 'Take any free part. Stuck? Put it back, and a friend can go on from your code.', 'There is no clock, and friends may still come in later.', 'Every part you finish makes your pay bigger. You are paid for 2 projects a day.'] },
  raid: { name: 'Server room', sub: 'Something big lives between the servers.', make: 'Start a raid', about: 'Two to four friends fight one boss. Everybody gets their own questions at the same time, and every good answer hits it.', rules: ['You have 5 minutes, and the team shares its hearts. A wrong answer costs one.', 'When two different friends are right within 6 seconds, the second hit is bigger.', 'At half health the boss puts up a shield. Only solved puzzles break it, one for each player.', 'You get questions about languages you have worked with. You are paid for 3 raids a day.'] },
};

class Part extends Bench { // one part of a project: checked right here, then shared with the team
  get web() { return this.job?.skill === 'web'; }
  after() { this.$('#ps').textContent = this.prompt(); this.goals(goalsDone(this.job, this.m)); }
  text() { return this.terminal ? this.log.map(x => typeof x === 'string' ? x : `# edited ${x.path.split('/').at(-1)}`).join('\n') : straight(this.$('#code')?.value ?? ''); }
  keep() { super.keep(); this.typed?.(); }
  async type(line, edit) { const r = await super.type(line, edit); this.typed?.(); return r; }
  async win() {
    if (this.busy || this.solved) return; const { job, token } = this, box = this.$('#result'); this.busy = true;
    if (this.terminal || this.web) { if (this.marks?.includes(false)) { this.busy = false; this.game.sound('no'); box.innerHTML = '<div class="note bad"><b>Not yet</b><p>Some lines of the list above are still open.</p></div>'; return; } } else {
      let r; box.innerHTML = '<p class="note">Checking…</p>'; try { r = await ask(this.kind, { job: this.ref, code: (job.before ?? '') + this.text(), check: true }); } catch (e) { r = { err: e.message }; } if (token !== this.token || !this.job) return;
      if (!r.ok) { this.busy = false; this.game.sound('no'); box.innerHTML = `<div class="note bad"><b>${r.err ? 'It stopped with an error' : 'Not yet'}</b><pre>${esc(r.err ?? r.why)}</pre></div>`; return; }
    }
    this.busy = false; if (this.send(this.text())) this.solved = true; else box.innerHTML = '<p class="note bad">You are not connected right now. Your work is safe: hand it in again in a moment.</p>';
  }
}

export class Crew {
  constructor(el, game) {
    this.el = el; this.game = game; this.code = new Map();
    el.addEventListener('click', e => this.click(e)); el.addEventListener('submit', e => { if (e.target.id === 'prompt' || e.target.matches('.nano')) return; e.preventDefault(); const f = e.target, a = new FormData(f).get('a'); if (f.dataset.form === 'room') this.enter(String(new FormData(f).get('code')).toUpperCase().replace(/[^A-Z0-9]/g, '')); else this.reply(a); });
    el.addEventListener('cancel', e => { if (this.busy) { e.preventDefault(); this.askLeave(); } }); el.addEventListener('close', () => { if (el.open) return; this.quit(); game.closed(); });
    el.addEventListener('keydown', e => { if (/^[1-4]$/.test(e.key) && !e.target.matches('input, textarea')) this.$(`.answers button:nth-child(${e.key}):enabled`)?.click(); });
  }
  $(q) { return this.el.querySelector(q); }
  get known() { return Object.keys(skills).filter(k => doneCount(this.game.state, k)); }
  get busy() { return ['build', 'intro', 'fight'].includes(this.v?.phase) || !!this.run && !this.run.over; }
  get fighting() { return ['intro', 'fight'].includes(this.v?.phase); }
  screen(title, sub, body, why) { this.el.innerHTML = head(title, sub) + `<div class="body">${why ? `<p class="note bad trouble" role="alert">${esc(why)}</p>` : ''}${body}</div>`; if (!this.el.open) this.el.showModal(); this.el.scrollTop = 0; this.game.paint(this.el); }
  say(why) { this.$('.trouble')?.remove(); this.$('.body')?.insertAdjacentHTML('afterbegin', `<p class="note bad trouble" role="alert">${esc(why)}</p>`); this.el.scrollTop = 0; }

  open(kind, why) {
    this.quit(); this.kind = kind; if (!isOpen) return this.screen(kind === 'cup' ? 'Dewan Juara' : PLACES[kind].name, '', '<p class="note">This is not open yet.</p>');
    if (!this.game.me()) return this.game.signUp(() => this.open(kind)); if (kind === 'cup') return this.hall(why);
    const t = PLACES[kind], known = this.known.length || kind === 'team';
    this.screen(t.name, t.sub, `<p>${t.about}</p>${known ? `<div class="gates"><div><h3>${t.make}</h3><p>You get a code. Give it to one, two or three friends.</p><button class="big" data-make>${t.make}</button></div><form data-form="room"><h3>Join a friend</h3><label>Room code<input name="code" maxlength="5" minlength="5" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE"></label><button class="big">Go in</button></form></div>` : '<p class="note">Finish one job at the Kode office first. The boss only asks about languages you have worked with.</p>'}
      ${kind === 'team' ? `<h3 class="group">The projects</h3><ul class="cards">${Object.values(projects).map(p => `<li class="card">${art('client', p.client)}<div><h3>${p.name}</h3><p>${p.about}</p><p class="dim">${p.uses}</p></div></li>`).join('')}</ul>` : ''}<h3 class="group">How it works</h3><ul class="rules">${t.rules.map(r => `<li>${r}</li>`).join('')}</ul>`, why);
  }
  async make(b) { b.disabled = true; try { const { code } = await call('/hut', { ...this.game.me(), kind: this.kind }); this.enter(code); this.host = code; this.game.made(code, false, this.kind); } catch (e) { b.disabled = false; this.say(e.message); } }
  enter(code, kind = this.kind) {
    this.quit(); this.kind = kind; this.token = {}; this.screen(PLACES[kind].name, 'Opening the door…', '');
    this.line = live(`/hut/${code}`, () => ({ ...this.game.me(), kind, look: lookOf(this.game.state), known: this.known }), { heard: m => this.heard(m), lost: () => this.el.classList.add('offline'), over: why => this.open(kind, why) });
  }
  quit() {
    if (this.host) this.game.made(this.host = null, false, this.kind); this.line?.close(); this.line = this.v = this.drawn = this.run = this.mine = null; clearInterval(this.beat); clearTimeout(this.later); this.later = null; this.bench?.clear(); this.bench = null; this.arena?.stop(); this.arena = null; this.code.clear(); this.el.classList.remove('offline');
  }

  /* ---------- a room with friends ---------- */
  heard(m) {
    this.el.classList.remove('offline');
    if (m.t === 'type') { this.code.set(m.name, m.text); return this.peek(m.name); }
    if (m.t === 'help') { const c = this.$('.cheer'); if (!c || !helps[m.n]) return; c.textContent = `${m.name}: ${helps[m.n]}`; c.hidden = false; this.game.sound('chat'); clearTimeout(this.quiet); this.quiet = setTimeout(() => { c.hidden = true; }, 3500); return; }
    if (m.t === 'checked') return this.checked(m);
    if (m.t !== 'state') return; const old = this.v; this.v = m; this.ends = m.left == null ? null : performance.now() + m.left;
    const key = [m.round, m.phase, m.project].join(); if (this.drawn !== key) { this.drawn = key; this.stage(); } this.update(old);
  }
  get self() { return this.v.players.find(p => p.mine); }
  stage() {
    const v = this.v; clearInterval(this.beat); this.bench?.clear(); this.bench = this.mine = null; this.arena?.stop(); this.arena = null; this.faces = null; this.answer = null; this.asked = null; if (v.phase === 'build') this.code.clear();
    if (this.host) this.game.made(this.host, this.fighting, this.kind);
    this.el.innerHTML = `<h2 class="sr">${PLACES[this.kind].name}, room ${esc(v.code)}</h2><div class="bar crew"><ul class="mates"></ul>${this.kind === 'raid' ? '<span class="time"><b id="clock" role="timer"></b></span>' : ''}</div><p class="lost" role="alert">You lost the connection. Trying to come back…</p><div class="sure" hidden><p>Leave your friends now? ${v.phase === 'build' ? 'Your finished parts stay, but you get no pay.' : ''}</p><button data-leave>Yes, leave</button><button data-stay class="big">Stay</button></div><p class="cheer" role="status" hidden></p><div class="body ring"></div>`;
    const box = this.$('.ring'), talk = `<div class="row calls-row">${helps.map((c, n) => this.kind === 'raid' && [1, 4].includes(n) ? '' : `<button data-help="${n}">${c}</button>`).join('')}<button data-askleave>Leave</button></div>`; this.el.scrollTop = 0;
    if (v.phase === 'build') { this.game.sound('promoted'); const p = projects[v.project]; box.innerHTML = `<h3 class="big-score">${p.name}</h3><p class="room-note">Room code <b>${esc(v.code)}</b>: a friend can still join.</p><ol class="parts"></ol><div class="my-part"></div><div class="peeks"></div>${talk}`; }
    if (v.phase === 'intro') { this.game.sound('promoted'); const b = monsters.find(m => m.id === v.boss); box.innerHTML = `<div class="next-up">${art('monster', v.boss)}<h3 class="big-score">${b.name}</h3><p>“${esc(b.says)}”</p><p>Get ready. The first questions come in a moment.</p></div>`; this.game.paint(box); }
    if (v.phase === 'fight') { box.innerHTML = `<div class="raid"></div><p class="raid-news" role="status"></p><div class="ask-box raid-box"></div>${talk}`; this.fight(); }
    if (v.phase === 'over') this.kind === 'team' ? this.built(box) : this.fought(box);
    if (this.kind === 'raid') { this.beat = setInterval(() => this.tick(), 200); this.tick(); }
  }
  tick() { const c = this.$('#clock'); if (!c) return; const left = this.ends ? this.ends - performance.now() : null, t = left === null ? '' : clock(left); if (c.textContent !== t) { c.textContent = t; c.classList.toggle('soon', left !== null && left < 30000 && (this.v?.phase === 'fight' || !!this.run)); } if (this.run && left <= 0 && !this.sending) this.tell({ stop: true }); }
  update(old) {
    const v = this.v, faces = JSON.stringify(v.players.map(p => [p.name, p.look])), list = this.$('.mates');
    if (this.faces !== faces) { this.faces = faces; list.innerHTML = v.players.map(p => `<li><canvas aria-hidden="true"></canvas><span><b>${esc(p.name)}${p.mine ? ' (you)' : ''}</b><i></i></span></li>`).join(''); list.querySelectorAll('canvas').forEach((c, i) => preview(c, 24, 32, k => person(k, v.players[i].look, 12, 30))); }
    const line = p => !p.here ? 'Lost the connection' : v.phase === 'lobby' || v.phase === 'over' && this.kind === 'raid' ? p.ready ? 'Ready!' : v.phase === 'over' ? `${p.hits} damage` : 'Not ready yet' : v.phase === 'build' ? p.part ? partOf(v.project, p.part).title : p.done ? `${p.done} done` : 'Choosing a part…' : v.phase === 'over' ? `${p.done} part${p.done === 1 ? '' : 's'}` : `${p.hits ?? 0} damage`;
    list.querySelectorAll('i').forEach((e, i) => { const t = line(v.players[i]); if (e.textContent !== t) e.textContent = t; });
    if (v.phase === 'lobby') this.lobby(); if (v.phase === 'build') this.board(old); if (v.phase === 'fight') this.question(old); if (v.phase === 'over' && this.kind === 'raid') { const b = this.$('[data-ready]'), me = this.self; if (b) { b.disabled = v.players.filter(p => p.here).length < 2; b.textContent = me.ready ? 'Waiting for the others…' : 'Fight again'; } }
  }
  lobby() {
    const v = this.v, me = this.self, two = v.players.filter(p => p.here).length > 1, team = this.kind === 'team', box = this.$('.ring'), html = `<p>Give this code to your friends:</p><p class="room-code">${esc(v.code)}</p><div class="row"><button data-copy="${esc(v.code)}">Copy the code</button></div>
      <p class="note ${two ? 'good' : ''}">${two ? `It starts when everybody is ready.${v.players.length < 4 ? ' There is still room for another friend.' : ''}` : `Your friend opens Wau Code, goes to ${PLACES[this.kind].name} in Bandar Data and types the code. You need two players or more.`}</p>
      ${team ? `<h3 class="group">What will you build?</h3><ul class="cards">${Object.entries(projects).map(([id, p]) => `<li class="card ${v.project === id ? 'rare' : ''}">${art('client', p.client)}<div><h3>${p.name}</h3><p>${p.about}</p><p class="dim">${p.uses}</p><div class="foot"><button data-pick="${id}" aria-pressed="${v.project === id}">${v.project === id ? 'We build this' : 'Choose'}</button></div></div></li>`).join('')}</ul>` : ''}
      <div class="row"><button class="big" data-ready ${two && (!team || v.project) ? '' : 'disabled'}>${me.ready ? 'Wait, not yet' : 'I am ready'}</button><button data-askleave>Leave</button></div>`;
    if (this.last !== html || !box.innerHTML) { const f = document.activeElement?.dataset, q = f && ('ready' in f ? '[data-ready]' : f.pick ? `[data-pick="${f.pick}"]` : null); box.innerHTML = this.last = html; this.game.paint(box); if (q) this.$(q)?.focus(); }
  }

  /* ---------- the team project ---------- */
  board(old) {
    const v = this.v, done = v.parts.filter(p => p.done ?? p.who).length, mine = v.parts.find(p => p.mine), html = v.parts.map(p => { const job = partOf(v.project, p.id), state = p.who ? 'done' : p.mine ? 'mine' : p.by ? 'taken' : p.open ? 'free' : 'shut'; return `<li class="${state} ${job.skill}"><span class="chip">${skills[job.skill]}</span><b>${job.title}</b><small>${p.who ? `✓ ${esc(p.who)}` : p.mine ? 'You are on it' : p.by ? `${esc(p.by)} is on it` : p.open ? p.draft ? 'Half finished' : 'Free' : 'Opens after the first 4'}</small>${state === 'free' ? `<button data-take="${p.id}">${mine ? 'Take this instead' : 'Take it'}</button>` : p.who ? `<button data-see="${p.id}">See the code</button>` : ''}</li>`; }).join('');
    const list = this.$('.parts'); if (this.listed !== html || !list.innerHTML) list.innerHTML = this.listed = html;
    const before = old?.parts?.filter(p => p.who).length; if (before !== undefined && old.phase === 'build' && done > before) this.game.sound('coin');
    if ((mine?.id ?? null) !== (this.mine ?? null) || !this.$('.my-part').innerHTML) {
      this.bench?.clear(); this.bench = null; this.mine = mine?.id ?? null; const box = this.$('.my-part');
      if (!mine) box.innerHTML = `<p class="note">${v.parts.some(p => p.open && !p.by && !p.who) ? 'Choose a free part above.' : 'All open parts are taken. Watch your friends below, and cheer them on!'}</p>`;
      else {
        const codes = Object.fromEntries(v.parts.filter(p => p.who).map(p => [p.id, p.text])), part = ready(partOf(v.project, mine.id), codes); box.innerHTML = '<div></div>';
        const bench = this.bench = new Part(box.firstChild, { get state() { return null; }, do() {}, sound: this.game.sound, closed() {} }, text => this.line.send({ t: 'done', part: part.id, text }));
        bench.set({ ...part, client: projects[v.project].client }, part.skill, `team-${v.code}-${v.round}-${part.id}`); bench.typed = () => this.type();
        if (mine.draft && !bench.terminal) { bench.$('#code').value = mine.draft; bench.keep(); }
        if (old) box.scrollIntoView({ block: 'nearest' });
      }
    } else if (!mine) this.$('.my-part .note').textContent = v.parts.some(p => p.open && !p.by && !p.who) ? 'Choose a free part above.' : 'All open parts are taken. Watch your friends below, and cheer them on!';
    const others = v.players.filter(p => !p.mine && p.part), box = this.$('.peeks'), key = JSON.stringify(others.map(p => [p.name, p.part]));
    if (this.peeked !== key || !box.innerHTML) { this.peeked = key; box.innerHTML = others.length ? `<h3 class="group">Your friends, live</h3><div class="live">${others.map(p => `<section data-name="${esc(p.name)}"><h4>${esc(p.name)}: ${partOf(v.project, p.part).title}</h4><pre></pre></section>`).join('')}</div>` : ' '; for (const p of others) this.peek(p.name); }
  }
  peek(name) { const s = [...this.el.querySelectorAll('.live section')].find(x => x.dataset.name === name), pre = s?.querySelector('pre'); if (!pre) return; const t = this.code.get(name) ?? ''; pre.textContent = t.trim() ? t : 'Thinking…'; pre.scrollTop = pre.scrollHeight; }
  type() { if (this.later) return; this.later = setTimeout(() => { this.later = null; if (this.bench?.job && this.v?.phase === 'build') this.line?.send({ t: 'type', text: this.bench.text() }); }, 700); }
  built(box) {
    const v = this.v, p = projects[v.project], codes = Object.fromEntries(v.parts.map(x => [x.id, x.text])), file = this.file = { name: p.file, text: p.finish(codes) }; this.game.sound('win'); confetti(this.el);
    box.innerHTML = `<h3 class="big-score">You built it together!</h3><p>${p.name}, finished in ${Math.max(1, Math.round(v.took / 60000))} minute${v.took < 90000 ? '' : 's'}.</p><div class="prize" role="status"></div>
      ${p.show === 'page' ? '<p>This is your real page. Try it!</p><iframe class="product" title="Your finished page" sandbox="allow-scripts"></iframe>' : '<p>This is what your program prints:</p><pre class="product">Starting Python…</pre>'}
      <div class="row"><button class="big" data-save>Keep the file</button><button data-pick="${v.project}">Build another one</button><button data-askleave>Leave</button></div><h3 class="group">Who made what</h3><ul class="review">${v.parts.map(x => `<li class="yes"><b>${partOf(v.project, x.id).title}, by ${esc(x.who)}</b><pre>${esc(x.text)}</pre></li>`).join('')}</ul>`;
    if (p.show === 'page') box.querySelector('iframe').srcdoc = file.text.replace('<head>', `<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'">`); // the page of friends runs in a closed box: no network and no way to this game
    else { const pre = box.querySelector('.product'); ask('python', { job: { skill: 'python', runs: [{ given: {} }] }, code: file.text }).then(r => { pre.textContent = r.err ?? r.out; }, e => { pre.textContent = e.message; }); }
    this.pay();
  }
  async pay() { // the server wrote the prize down; take it into this game
    const token = this.token, got = []; let ok = false; try { got.push(...await this.game.collect(await call('/me', this.game.me()))); ok = true; } catch { /* it waits in the colosseum and here */ } const at = this.$('.prize'); if (token !== this.token || !at) return;
    const all = got.filter(p => p.money || p.item); at.innerHTML = all.length ? all.map(p => `<div class="note good">${p.item ? art('hat', p.item) : ''}<p>${p.money ? `You get <b>${rm(p.money)}</b> and <b>${p.xp} XP</b>.` : ''}${p.name ? ` And something new: <b>${p.name}</b>!` : ''}</p></div>`).join('') : ok ? this.kind === 'cup' ? '' : '<p class="note">No pay this time. You only get paid when you helped, and only a few times a day.</p>' : '<p class="note">Your pay waits for you. Come back here later.</p>'; this.game.paint(at);
  }

  /* ---------- the boss raid ---------- */
  fight() {
    const look = this.v.players.map(p => p.look); this.fx = { hit: 0, ouch: 0, pop: null };
    this.arena = stage(this.$('.raid'), 230, 104, 'Your team fights the boss', (c, dt, t) => {
      const v = this.v, f = this.fx; if (!v || v.phase !== 'fight') return; f.hit -= dt; f.ouch -= dt;
      rect(c, 0, 0, 230, 104, '#1d1d3b'); for (let i = 0; i < 9; i++) { rect(c, 2 + i * 26, 6, 20, 70, '#2c2c52'); for (let j = 0; j < 8; j++) { rect(c, 4 + i * 26, 9 + j * 8, 16, 5, '#3a3a68'); rect(c, 6 + i * 26, 11 + j * 8, 2, 1, (i * 7 + j * 3 + Math.floor(t * 3)) % 5 ? P.leaf : P.red); } } rect(c, 0, 78, 230, 26, '#4a4468'); rect(c, 0, 78, 230, 2, '#6b6490');
      look.forEach((l, i) => { const p = v.players[i]; if (!p || f.ouch > 0 && f.who === p.name && Math.floor(t * 16) % 2) return; c.save(); c.scale(1.5, 1.5); person(c, p.look, 11 + i * 15 + (f.hit > 0.25 && f.who === p.name ? 5 : 0), 60 + i % 2 * 4, { frame: f.hit > 0.25 && f.who === p.name ? 1 : 0 }); c.restore(); });
      const shake = f.hit > 0 ? Math.sin(t * 60) * 2 : 0; c.save(); c.translate(178 + shake - (f.ouch > 0.2 ? 14 : 0), 94); c.scale(1.45, 1.45); monster[v.boss](c, 0, 0, t); c.restore();
      if (v.shield) { c.globalAlpha = 0.35 + Math.sin(t * 4) * 0.1; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; rect(c, 178 + Math.cos(a) * 46 - 2, 50 + Math.sin(a) * 46 - 2, 5, 5, P.sky); } c.globalAlpha = 1; }
      if (f.hit > 0.15) for (let i = 0; i < 7; i++) rect(c, 96 + i * 9 + (0.45 - f.hit) * 50, 62 - i % 3 * 4, 6, 2, [P.leaf, P.yellow, P.white][i % 3]);
      if (f.pop && (f.pop.t += dt) < 1.1) { c.font = '18px "Jersey 15"'; c.fillStyle = f.pop.col; c.fillText(f.pop.s, 150, 26 - f.pop.t * 12); }
    }, () => false);
    this.$('.raid').insertAdjacentHTML('beforeend', '<div class="raid-bars"><span class="hearts"></span><span class="boss-hp"></span></div>');
  }
  question(old) {
    const v = this.v, e = v.event, name = monsters.find(m => m.id === v.boss).name; this.$('.hearts').innerHTML = `<span role="img" aria-label="${v.hearts} of ${v.most} hearts">${'♥'.repeat(v.hearts)}${'♡'.repeat(v.most - v.hearts)}</span>`; this.$('.boss-hp').innerHTML = `${esc(name)} <progress value="${v.hp}" max="${v.full}" aria-label="${v.hp} of ${v.full} health"></progress>`;
    if (e && old?.phase === 'fight' && e.n !== old.event?.n) {
      const f = this.fx, good = ['hit', 'together'].includes(e.what); Object.assign(f, { who: e.who, hit: good || e.what === 'crack' || e.what === 'break' ? 0.45 : 0, ouch: e.what === 'ouch' ? 0.45 : 0, pop: good ? { t: 0, s: `-${e.hit}`, col: e.what === 'together' ? P.pink : P.yellow } : null }); this.game.sound(good || e.what === 'break' ? 'slash' : e.what === 'ouch' ? 'hurt' : 'click');
      this.$('.raid-news').textContent = { hit: `${e.who} hits for ${e.hit}!`, together: `Together! ${e.who} hits for ${e.hit}!`, ouch: `${e.who} was wrong. The team loses a heart.`, miss: `${e.who} was not right, but puzzles cost no hearts.`, crack: `${e.who} cracks the shield!`, break: `${e.who} breaks the shield!`, bounce: 'The shield stops the hit. Solve puzzles to break it!' }[e.what] + (e.shield ? ' The boss puts up a shield!' : '');
    }
    const box = this.$('.raid-box'), q = v.q; if (this.answer) return; // still reading the result of the last one
    if (!q) { if (this.asked !== 'wait') { this.asked = 'wait'; this.line.send({ t: 'next' }); } return; } if (this.asked === q.n) return; this.asked = q.n; this.sent = false;
    box.innerHTML = q.puzzle ? `<form class="puzzle"><p><small>Puzzle: break the shield!</small>\n${esc(q.q)}</p>${q.code ? `<pre>${esc(q.code)}</pre>` : ''}<div class="row"><input class="typed" name="a" maxlength="60" required autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer"><button class="big">Answer</button></div></form>` : `<p id="talk">${esc(q.q)}</p><div class="answers">${q.options.map((o, i) => `<button data-answer-n="${i}"><kbd>${i + 1}</kbd> <span>${esc(o)}</span></button>`).join('')}</div>`;
    if (fine()) box.querySelector('input, .answers button').focus({ preventScroll: true });
  }
  checked(m) { this.answer = m; this.game.sound(m.ok ? 'coin' : 'no'); const box = this.$('.raid-box'); if (!box) return; box.innerHTML = `<p class="note ${m.ok ? 'good' : 'bad'}"><b>${m.ok ? 'Right!' : 'Not right.'}</b> ${m.ok ? '' : `The answer is <b>${esc(m.right)}</b>. `}${esc(m.why)}</p><div class="row"><button class="big" data-next-q>Next question</button></div>`; box.querySelector('button').focus({ preventScroll: true }); }
  fought(box) {
    const v = this.v, name = monsters.find(m => m.id === v.boss).name; this.game.sound(v.won ? 'win' : 'over'); if (v.won) confetti(this.el);
    box.innerHTML = `<h3 class="big-score">${v.won ? `You beat ${esc(name)}!` : `${esc(name)} was too strong`}</h3><p>${v.won ? 'Nobody could do that alone.' : v.hearts <= 0 ? 'The team has no hearts left. Take your time with each question, and try again.' : `Time is up, with ${v.hp} health to go. Answer at the same moment for bigger hits!`}</p><ol class="top">${[...v.players].sort((a, b) => b.hits - a.hits).map(p => `<li class="${p.mine ? 'mine' : ''}"><span>${esc(p.name)}</span><b>${p.hits} damage, ${p.right} right</b></li>`).join('')}</ol><div class="prize" role="status"></div><div class="row"><button class="big" data-ready>Fight again</button><button data-askleave>Leave</button></div>`; this.pay();
  }

  /* ---------- the weekly tournament ---------- */
  async hall(why) {
    const token = this.token = {}; this.screen('Dewan Juara', 'One language, five questions, everybody gets one try.', '<p class="note">Opening the doors…</p>'); let c; try { c = await call('/cup', this.game.me()); } catch (e) { if (token === this.token && this.el.open) { this.$('.body').innerHTML = '<div class="row"><button class="big" data-again>Try again</button></div>'; this.say(e.message); } return; }
    if (token !== this.token || !this.el.open) return; this.cup(c, why);
  }
  cup(c, why) {
    this.c = c; if (c.run && !c.run.over) return this.play(c); this.run = null; clearInterval(this.beat); this.bench?.clear(); this.bench = null; const r = c.run, days = Math.floor(c.ends / 864e5), hours = Math.ceil(c.ends % 864e5 / 36e5), nick = this.game.me().nick;
    const board = l => `<ol class="top">${l.map(p => `<li class="${p.nick === nick ? 'mine' : ''}"><span>${esc(p.nick)}</span><b>${p.score} points, ${clock(p.ms)}</b></li>`).join('')}</ol>`;
    this.screen('Dewan Juara', `This week: ${skills[c.skill]}. ${days ? `${days} day${days > 1 ? 's' : ''} left.` : `${hours} hour${hours > 1 ? 's' : ''} left.`}`, `${r ? `<p class="note good">You have <b>${r.score} points</b> in ${clock(r.ms)}. A new tournament starts on Monday.</p>` : `<p>Five questions about <b>${skills[c.skill]}</b>, ten minutes, 100 points. Everybody gets the same questions with their own numbers. You can only try once, so start when you have time.</p>${doneCount(this.game.state, c.skill) ? '' : `<p class="note">You have not done a ${skills[c.skill]} job yet. A few easy ones at the Kode office will help. You have until Sunday night.</p>`}<div class="row"><button class="big" data-start>Start my try</button></div>`}<div class="prize" role="status"></div>
      <div class="boards"><section><h3 class="group">This week</h3>${c.top.length ? board(c.top) : '<p class="note">Nobody yet. You could be the first!</p>'}</section><section><h3 class="group">Last week</h3>${c.last.length ? board(c.last) : '<p class="note">This is a new tournament.</p>'}</section></div>
      <h3 class="group">How it works</h3><ul class="rules"><li>3 quick questions for 10 points each, 1 puzzle for 20, and 1 real coding job for 50.</li><li>Most points win. With the same points, the faster player is first.</li><li>Everybody who scores gets money. When the week ends, the best three get RM400, RM250 and RM150, and the winner gets the champion’s star. For that, two players or more must take part.</li></ul>
      ${r ? `<h3 class="group">Your answers</h3><ul class="review">${r.items.map(q => `<li class="${q.ok ? 'yes' : 'no'}"><b>${esc(q.q)}</b>${q.code ? `<pre>${esc(q.code)}</pre>` : ''}${q.kind === 1 ? `<details><summary>See one full answer</summary><pre>${esc(q.right)}</pre></details>` : `<p>${q.a === undefined ? 'No answer. ' : q.ok ? '' : `You said: ${esc(q.a)}. `}Right answer: <b>${esc(q.right)}</b>. ${esc(q.why)}</p>`}</li>`).join('')}</ul>` : ''}`, why); this.pay();
  }
  play(c) {
    const first = !this.run, r = this.run = c.run, n = r.items.findIndex(x => x.ok === undefined), q = r.items[n]; this.ends = performance.now() + r.left;
    if (first) { this.el.innerHTML = `<h2 class="sr">Weekly tournament</h2><div class="bar crew"><span class="side"><span><b>${skills[c.skill]}</b><i id="points"></i></span></span><span class="time"><b id="clock" role="timer"></b></span></div><div class="sure" hidden><p>Stop your only try this week?</p><button data-leave>Yes, stop here</button><button data-stay class="big">Go on</button></div><div class="body ring"><p class="dots"></p><div class="cup-box"></div></div>`; if (!this.el.open) this.el.showModal(); this.game.sound('ready'); clearInterval(this.beat); this.beat = setInterval(() => this.tick(), 200); }
    this.$('#points').textContent = `${r.score} points`; this.$('.dots').innerHTML = r.items.map(x => `<i class="${x.ok === undefined ? '' : x.ok ? 'yes' : 'no'}"></i>`).join(''); if (this.at === n && !first) return; this.at = n; const box = this.$('.cup-box');
    if (q.kind === 0) box.innerHTML = `<div class="ask-box"><p id="talk"><small>${n + 1} of 5, ${q.points} points</small> ${esc(q.q)}</p><div class="answers">${q.options.map((o, i) => `<button data-answer-n="${i}"><kbd>${i + 1}</kbd> <span>${esc(o)}</span></button>`).join('')}</div></div>`;
    else if (q.kind === 2) box.innerHTML = `<form class="puzzle"><p><small>${n + 1} of 5, ${q.points} points</small>\n${esc(q.q)}</p>${q.code ? `<pre>${esc(q.code)}</pre>` : ''}<div class="row"><input class="typed" name="a" maxlength="60" required autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer"><button class="big">Answer</button></div></form>`;
    else { box.innerHTML = '<div></div>'; this.bench = new Bench(box.firstChild, { get state() { return null; }, do() {}, sound: this.game.sound, closed() {} }, a => { this.tell({ n, a }); return true; }); this.bench.set(q, c.skill, `cup-${c.week}`); }
    if (q.kind !== 1 && fine()) box.querySelector('input, .answers button')?.focus({ preventScroll: true });
  }
  async tell(more) { // one answer, or the end of the try
    if (this.sending) return; this.sending = true; const token = this.token; let c; try { c = await call('/cup', { ...this.game.me(), ...more }); } catch (e) { this.sending = false; if (token !== this.token) return; if (this.bench) { const r = this.bench.$('#result'); if (r) r.innerHTML = `<p class="note bad">${esc(e.message)}</p>`; } else this.say(e.message); if (more.stop) { clearInterval(this.beat); this.$('.body').insertAdjacentHTML('beforeend', '<div class="row"><button class="big" data-again>Try again</button></div>'); } return; }
    this.sending = false; if (token !== this.token) return; if (c.checked) { this.game.sound(c.checked.ok ? 'coin' : 'no'); this.bench?.checked(c.checked); } if (c.run?.over) this.game.sound('win'); this.cup(c);
  }

  /* ---------- buttons ---------- */
  reply(a) { if (this.run) return this.tell({ n: this.at, a }); if (this.sent || !this.v?.q) return; this.sent = this.line.send({ t: 'answer', n: this.v.q.n, a }); }
  askLeave() { const s = this.$('.sure'); if (!s) { this.quit(); return this.open(this.kind); } s.hidden = false; s.querySelector('[data-stay]').focus(); s.scrollIntoView({ block: 'nearest' }); }
  async click(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if ('make' in d) this.make(b); else if ('again' in d) { this.quit(); this.hall(); } else if ('start' in d) { b.disabled = true; this.tell({ start: true }).then(() => { b.disabled = false; }); }
    else if (d.copy) { try { await navigator.clipboard.writeText(d.copy); b.textContent = 'Copied!'; } catch { b.textContent = 'Please write it down'; } }
    else if (d.pick) this.line.send({ t: 'pick', project: d.pick }); else if ('ready' in d) this.line.send({ t: 'ready', on: !this.self.ready });
    else if (d.take) { const text = this.bench && !this.bench.terminal ? this.bench.text() : undefined; if (this.bench) this.line.send({ t: 'drop', text }); this.line.send({ t: 'take', part: d.take }); }
    else if (d.see) { const p = this.v.parts.find(x => x.id === d.see), li = b.closest('li'), pre = li.querySelector('pre'); if (pre) { pre.remove(); b.textContent = 'See the code'; } else { b.insertAdjacentHTML('afterend', `<pre>${esc(p.text)}</pre>`); b.textContent = 'Hide the code'; } }
    else if ('stop' in d) { if (this.run) { if (d.sure) this.tell({ stop: true }); else { d.sure = 1; b.textContent = 'This ends your try. Tap again to stop'; } } else this.line.send({ t: 'drop', text: this.bench?.terminal ? undefined : this.bench?.text() }); }
    else if (d.help) { if (performance.now() - (this.helped ?? -1e4) > 1100 && this.line.send({ t: 'help', n: +d.help })) this.helped = performance.now(); }
    else if (d.answerN) this.reply((this.run ? this.run.items[this.at] : this.v.q).options[+d.answerN]);
    else if ('nextQ' in d) { this.answer = null; this.asked = 'wait'; if (this.v.q) { this.asked = null; this.question(); } else this.line.send({ t: 'next' }); }
    else if ('save' in d) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([this.file.text], { type: 'text/plain' })); a.download = this.file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
    else if ('askleave' in d) { if (this.busy) this.askLeave(); else { this.line?.send({ t: 'leave' }); this.open(this.kind); } }
    else if ('leave' in d) { if (this.run) return this.tell({ stop: true }); this.line?.send({ t: 'leave' }); this.open(this.kind); } else if ('stay' in d) this.$('.sure').hidden = true;
  }
}
