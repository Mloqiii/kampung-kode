// The desk of a duel. It is the same desk as in the office, but the server checks the work.
import { ask } from '../runner.js';
import { testOf } from '../engines/web.js';
import { esc } from './bits.js';
import { chips, straight, Work } from './work.js';

export class Bench extends Work {
  constructor(el, game, send) { super(el, game); this.send = send; this.log = []; }
  get ref() { const { goals, ...job } = this.job; return { ...job, goals: [] }; } // tests cannot travel to a worker, and the server has its own

  set(show, skill, key) {
    const job = this.job = { ...show, id: `duel-${key}`, skill, goals: (show.goals ?? []).map(g => !Array.isArray(g) ? [g] : typeof g[1] === 'function' ? g : [g[0], testOf(g[1])]), runs: show.given && [{ given: show.given[0], out: show.out }] };
    this.kind = this.terminal ? 'terminal' : skill; this.solved = this.busy = false; this.token = {}; this.seen = null;
    if (!this.terminal && !this.web && this.kind !== 'js') ask(this.kind).catch(() => {});
    this.el.innerHTML = `<div class="desk"><section class="brief" aria-label="The scenario"><h3>${esc(job.title)}</h3><p class="ask says"><b>${esc(job.client)}</b>${esc(job.brief)}</p><div id="given"></div>${job.learn ? `<details class="learn" open><summary>How it works</summary><p>${esc(job.learn)}</p><pre>${esc(job.example)}</pre></details><details class="learn"><summary>Show me a hint</summary><pre>${esc(job.hint)}</pre></details>` : ''}${job.out === undefined ? '' : `<div class="wanted"><h3>For these values it prints</h3><pre>${esc(job.out)}</pre></div>`}</section>
      <section class="tool ${this.kind}" aria-label="Your work">${this.terminal ? '<div id="screen" tabindex="0" aria-label="Terminal output" role="log"></div><form id="prompt"><label for="line" id="ps"></label><input id="line" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Type a command"></form>'
      : `<textarea id="code" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Type your code here"></textarea>${this.web ? '<iframe id="page" title="Your page" sandbox="allow-same-origin" inert></iframe>' : ''}`}
      <div class="chips" aria-label="Quick keys">${chips[this.kind].map(c => `<button type="button" data-chip="${esc(c)}">${!c.trim() ? 'indent' : esc(c.trim())}</button>`).join('')}</div>
      <div class="row actions">${this.terminal || this.web ? '<button data-restart>Start again</button>' : '<button data-run>Run</button>'}<button class="big" data-hand>Hand in</button><button data-stop>${job.learn ? 'I am stuck: put it back' : 'I am stuck: stop here'}</button></div><div id="result" aria-live="polite"></div></section></div>`;
    if (this.terminal) this.restart(); else { this.$('#code').value = job.start; if (this.web) { this.goals(job.goals.map(() => false)); this.show(); } else this.given(); }
    if (matchMedia('(pointer:fine)').matches) { const f = this.$('#line, #code'); f.focus(); f.setSelectionRange?.(f.value.length, f.value.length); }
  }
  clear() { this.job = null; this.token = {}; this.el.innerHTML = ''; }
  restart() { this.log = []; this.seen = null; super.restart(); }
  after() { this.$('#ps').textContent = this.prompt(); this.goals(this.seen ?? this.job.goals.map(() => false)); this.$('[data-hand]').disabled = false; } // the server ticks the list when you hand in
  goals(done) { this.marks = done; super.goals(done); }
  type(line, edit) { if (this.busy) return; this.log.push(edit ? { path: edit.path, data: edit.data } : straight(line)); return super.type(line, edit); }

  submit(check) { return check ? this.win() : super.submit(false); }
  async win() { // hand in: run the work on all the data the server gave, and send what came out
    if (this.busy || this.solved) return; const { job, token } = this, box = this.$('#result'), code = this.terminal ? '' : straight(this.$('#code').value); let a;
    this.busy = true; box.innerHTML = '<p class="note">Checking…</p>';
    try {
      if (this.terminal) a = this.log; else if (this.web) a = this.marks;
      else if (this.kind === 'regex') a = await ask('regex', { code, lines: [...job.lines.map(l => l[0]), ...job.more] });
      else if (this.kind === 'sql') { a = []; for (const sql of job.sets) a.push((await ask('sql', { job: { sets: [sql] }, code })).table?.rows ?? null); }
      else { a = []; for (const given of job.given) { const r = await ask(this.kind, { job: { skill: job.skill, runs: [{ given }] }, code }); if (r.err) throw new Error(r.err); a.push(r.out); } }
    } catch (e) { if (token === this.token) { this.busy = false; this.game.sound('no'); box.innerHTML = `<div class="note bad"><b>It stopped with an error</b><pre>${esc(e.message)}</pre></div>`; } return; }
    if (token !== this.token) return; this.busy = false;
    if (!this.send(a)) box.innerHTML = '<p class="note bad">You are not connected right now. Your work is safe: hand it in again in a moment.</p>';
  }
  checked(r) {
    if (!this.job) return; if (r.goals) { this.seen = r.goals; if (this.terminal) this.after(); }
    if (r.ok) { this.solved = true; this.$('#result').innerHTML = '<p class="note good"><b>That is right!</b> Well done.</p>'; for (const b of this.el.querySelectorAll('.actions button')) b.disabled = true; }
    else this.$('#result').innerHTML = `<div class="note bad"><b>Not yet</b><pre>${esc(r.why ?? 'This is not right yet.')}</pre></div>`;
  }
}
