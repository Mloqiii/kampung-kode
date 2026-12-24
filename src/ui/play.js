// The window that runs an arcade game or a cast in the lake, and shows what you won.
import { games, monsters } from '../game/content.js';
import { doneCount, ducksFor, heartsFor, lookOf, prizeFor } from '../game/rules.js';
import { skills } from '../jobs/index.js';
import { fight } from './fight.js';
import { run } from './games.js';
import { art, confetti, head, rm } from './bits.js';

export class Play {
  constructor(el, game) {
    this.el = el; this.game = game;
    el.addEventListener('close', () => { if (el.open) return; this.halt(); game.closed(); });
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('go' in b.dataset) this.start(); if (b.dataset.fish) this.fish(); if (b.dataset.floor) this.climb(+b.dataset.floor); });
    el.addEventListener('keydown', e => { if (e.key === 'Escape' && this.stop) { e.preventDefault(); this.halt(); el.close(); } });
  }
  get box() { return this.el.querySelector('.body'); }
  halt() { this.stop?.(); this.stop = null; }
  get mood() { return this.fighting && this.stop ? 'battle' : null; }
  show(title, sub) { this.halt(); this.el.innerHTML = head(title, sub) + '<div class="body play"></div>'; if (!this.el.open) this.el.showModal(); this.el.scrollTop = 0; }

  open(id) {
    this.fighting = false; const s = this.game.state, g = games[id]; this.id = id; this.show(g.name, g.about);
    this.box.innerHTML = `<ul class="records"><li><span>Your best</span><b>${s.best[id] ?? 0}</b></li><li><span>Local record, ${g.who}</span><b>${g.rival}</b></li><li><span>Biggest prize now</span><b>${rm(prizeFor(s, id, 1e6))}</b></li></ul>
      <p class="note">${s.tickets ? `Winning a prize uses 1 ticket. You have ${s.tickets}.` : 'You have no tickets, so this one is just for fun. Every job gives you more.'}</p><div class="row"><button class="big" data-go>Start</button><button data-close>Not now</button></div>`;
    this.box.querySelector('[data-go]').focus();
  }
  start() { const s = this.game.state, id = this.id, g = games[id]; this.show(g.name); this.stop = run[id](this.box, { sound: this.game.sound, look: lookOf(s), end: score => this.over(score) }); }
  over(score) {
    this.halt(); const g = games[this.id], news = this.game.do({ type: 'play', game: this.id, score }); if (!news) return;
    const r = news.find(n => n.type === 'played'), beat = r.record && score > g.rival; this.game.sound(r.prize ? 'win' : 'over'); const s = this.game.state;
    this.box.innerHTML = `<h3 class="big-score">${score} ${score === 1 ? g.unit.replace(/s$/, "") : g.unit}</h3>${beat ? `<p class="note good">You beat ${g.who}! The local record is yours.</p>` : r.record ? '<p class="note good">That is your best so far.</p>' : ''}<p>${r.prize ? `You won <b>${rm(r.prize)}</b>.` : score ? 'No ticket, no prize, but a good game.' : 'No points this time. Have another go!'} ${s.tickets} ticket${s.tickets === 1 ? '' : 's'} left.</p><div class="row"><button class="big" data-go>Play again</button><button data-close>Back to town</button></div>`;
    if (beat) confetti(this.el); this.box.querySelector('[data-go]').focus();
  }
  climb(floor) {
    const s = this.game.state, m = monsters[floor - 1]; this.fighting = true; this.show(`Floor ${floor}: ${m.name}`, m.boss ? 'A boss! Take a deep breath.' : 'A good answer hits. A quick one hits twice as hard.');
    this.stop = fight(this.box, { sound: this.game.sound, look: lookOf(s), floor, hearts: heartsFor(s), ducks: ducksFor(s), known: Object.keys(skills).filter(k => doneCount(s, k)), end: r => this.fought(floor, r) });
  }
  fought(floor, { won, unhurt }) {
    this.halt(); const news = won ? this.game.do({ type: 'tower', floor, unhurt }) : null, n = news?.find(x => x.type === 'beat'), up = won && floor < monsters.length;
    this.box.innerHTML = won ? `<h3 class="big-score">You won!</h3>${unhurt ? '<p class="note good">Not a single scratch!</p>' : ''}<p>${n.pay ? `${n.first ? 'First win on this floor' : 'Prize'}: <b>${rm(n.pay)}</b>${n.xp ? ` and <b>${n.xp} XP</b>` : ''}.` : 'No ticket, so no prize this time. Good training!'}</p><div class="row">${up ? `<button class="big" data-floor="${floor + 1}">Climb to floor ${floor + 1}</button>` : ''}<button data-floor="${floor}">Fight again</button><button data-close>Leave the tower</button></div>`
      : `<h3 class="big-score">Down, but not out</h3><p>${monsters[floor - 1].name} won this time. You lose nothing, and now you know more answers.</p><div class="row"><button class="big" data-floor="${floor}">Try again</button><button data-close>Leave the tower</button></div>`;
    if (won && (n.first || monsters[floor - 1].boss)) confetti(this.el); if (!won) this.game.sound('over'); this.box.querySelector('button').focus();
  }
  fish() {
    this.fighting = false; if (this.game.state.tickets < 1) return this.game.do({ type: 'fish', quality: 0 }); // shows why not
    this.show('Fishing'); this.stop = run.fish(this.box, { sound: this.game.sound, look: lookOf(this.game.state), end: q => this.caught(q) });
  }
  caught(q) {
    this.halt(); const news = q === null ? null : this.game.do({ type: 'fish', quality: q }), n = news?.find(x => x.type === 'caught'), k = this.game.state.tickets;
    this.box.innerHTML = `${n ? `<div class="catch">${art('item', n.id, n.name)}<div><h3>${n.name}</h3><p>${n.first ? '<b>New for your collection!</b> ' : ''}It is in your bag.</p></div></div>` : '<h3>It got away</h3><p>Press only when the float goes down, but be quick.</p>'}<p>${k} ticket${k === 1 ? '' : 's'} left.</p><div class="row"><button class="big" data-fish="1" ${k ? '' : 'disabled'}>Cast again</button><button data-close>Done</button></div>`;
    this.game.paint(this.el); if (n?.first) this.game.sound('badge'); (this.box.querySelector('[data-fish]:enabled') ?? this.box.querySelector('[data-close]')).focus();
  }
}
