// The desk: read the job, type the answer, hand it in.
import { ask } from '../runner.js';
import { goalsDone, jobById, newMachine, skills } from '../jobs/index.js';
import { sqlTables } from '../jobs/sql.js';
import { base, commands, HOME, isDir, parent, resolve } from '../engines/shell.js';
import { levelAt, levelOf, tiers } from '../game/content.js';
import { freeHints, payFor } from '../game/rules.js';
import { webGoals, wrap } from '../engines/web.js';
import { chart, confetti, esc, head, rm } from './bits.js';

const drafts = new Map(); // unfinished code or terminal, kept until the page closes
export const straight = s => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u00a0/g, ' ').replace(/\u2014/g, '--'); // phones like curly quotes
const indent = { python: [4, /:\s*$/], js: [2, /[{([]\s*$/], ts: [2, /[{([]\s*$/], c: [4, /[{([]\s*$/], java: [4, /[{([]\s*$/], lua: [2, /\b(then|do|else|repeat)\s*$|\bfunction\b.*\)\s*$/], web: [2, /<[a-z][^/>]*>\s*$|\{\s*$/] };
export const chips = { ts: ['  ', '(', ')', '{', '}', '[', ']', ': ', '=>', '=', '|', '<', '>', "'", '`', '${', ';', 'return '], c: ['    ', '(', ')', '{', '}', '[', ']', '"', ';', '=', '%d', '\\n', '&', '*', '+', 'return '], java: ['    ', '(', ')', '{', '}', '[', ']', '"', ';', '=', '.', '<', '>', '->', '+', 'System.out.println(', 'return '], regex: ['\\d', '\\w', '\\b', '\\s', '[', ']', '(', ')', '+', '*', '?', '{', '}', '^', '$', '|', '.', '\\'], js: ['  ', '(', ')', '{', '}', '[', ']', '=>', '=', "'", '`', '${', '.', ';', 'return '], lua: ['  ', '(', ')', '{', '}', '[', ']', '=', '..', "'", 'local ', 'then', 'end', 'return '], web: ['  ', '<', '>', '/', '=', '"', '{', '}', ':', ';', '.', '-'], sql: ['SELECT ', '* ', 'FROM ', 'WHERE ', 'JOIN ', 'ON ', 'GROUP BY ', 'ORDER BY ', '=', '<', '>', "'", '%', '(', ')', ';'], python: ['    ', '(', ')', ':', '=', "'", '"', '[', ']', '{', '}', '_', '.', '>', 'return '], terminal: ['Tab', '↑', 'ls', 'cat ', 'git ', '|', '>', '-', '/', '.', '*', "'", '"', '_', '&&'] };

export class Work {
  constructor(el, game) { this.el = el; this.game = game; el.addEventListener('click', e => this.click(e)); el.addEventListener('close', () => { if (el.open) return; /* already reopened */ this.job = null; game.closed(); }); el.addEventListener('keydown', e => this.keys(e)); }
  get ref() { return this.job.id; } // how a worker finds the job
  get web() { return this.job.skill === 'web'; }
  get terminal() { return this.job.skill === 'git' || this.job.skill === 'linux'; }

  open(id) {
    const job = this.job = jobById[id];
    this.kind = this.terminal ? 'terminal' : job.skill; this.solved = false; this.busy = false; this.token = {}; this.drawn = '';
    if (!this.terminal && !this.web && this.kind !== 'js') ask(this.kind).catch(() => {}); // warm up while the player reads
    this.el.innerHTML = head(esc(job.title), job.who ? `${skills[job.skill]}. Chapter ${job.part} of ${esc(job.client)}’s story` : job.chapter ? `Chapter ${job.chapter} of the missing wau` : job.town ? `${skills[job.skill]} at Menara Data` : `${skills[job.skill]}, ${tiers[job.tier].name.toLowerCase()} job${job.bug ? ': fix the bug' : ''}`, job.chapter ? 'case' : job.town ? 'data' : 'jobs') + `<div class="desk">
      <section class="brief" aria-label="The job"><div class="client"><canvas class="art art-client" data-art="client" data-id="${esc(job.client)}" aria-hidden="true"></canvas><p class="ask says"><b>${esc(job.client)}</b>${esc(job.brief)}</p></div><div id="given"></div>
        <details class="learn" ${this.game.state.done[id] ? '' : 'open'}><summary>How it works</summary><p>${esc(job.learn)}</p><pre>${esc(job.example)}</pre></details><div id="hints"></div></section>
      <section class="tool ${this.kind}" aria-label="Your work">${this.terminal ? `<div id="screen" tabindex="0" aria-label="Terminal output" role="log"></div><form id="prompt"><label for="line" id="ps"></label><input id="line" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Type a command"></form>`
        : `<textarea id="code" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Type your ${skills[job.skill]} here" aria-describedby="tabnote"></textarea><p id="tabnote" class="sr">${indent[job.skill] ? 'Tab adds spaces. Press Escape, then Tab, to leave the box.' : ''}</p>${this.web ? '<iframe id="page" title="Your page" sandbox="allow-same-origin" inert></iframe>' : ''}`}
        <div class="chips" aria-label="Quick keys">${chips[this.kind].map(c => `<button type="button" data-chip="${esc(c)}">${!c.trim() ? 'indent' : esc(c.trim())}</button>`).join('')}</div>
        <div class="row actions">${this.terminal || this.web ? '<button data-restart>Start again</button>' : `<button data-run>Run</button>${job.bug ? '<button data-restart>Start again</button>' : ''}`}<button class="big" data-hand ${this.terminal || this.web ? 'disabled' : ''}>Hand in</button><small class="keys">${this.terminal ? 'Tab finishes names. The up arrow brings back old commands.' : this.web ? 'Your page shows up as you type.' : 'Ctrl + Enter runs your code.'}</small></div>
        <div id="result" aria-live="polite"></div></section></div>`;
    this.game.paint(this.el); this.hints();
    if (this.terminal) this.restart(drafts.get(id));
    else { const c = this.$('#code'); c.value = drafts.get(id) ?? job.start ?? ''; if (this.web) { this.goals(job.goals.map(() => false)); this.show(); } else this.given(); }
    if (!this.el.open) this.el.showModal();
    const f = this.$(this.terminal ? '#line' : '#code');
    if (matchMedia('(pointer:fine)').matches) { f.focus(); if (f.value) f.setSelectionRange(f.value.length, f.value.length); } else this.el.scrollTop = 0;
  }
  $(q) { return this.el.querySelector(q); }

  given() {
    const j = this.job; let h = '';
    if (j.skill === 'sql') h = `<h3>Tables</h3><ul class="tables">${(j.tables ?? sqlTables).map(([t, c]) => `<li><button data-peek="${t}">${t}</button> <span>${c}</span></li>`).join('')}</ul>${j.cols ? `<p>Columns, in order: ${esc(j.cols)}</p>` : ''}`;
    if (j.skill === 'regex') h = `<h3>Lines to search</h3>${table({ cols: ['Line', 'Find this'], rows: j.lines.map(([l, w]) => [l, w.join('  |  ') || 'nothing']) }, true)}`;
    if (j.runs?.[0] && Object.keys(j.runs[0].given).length) h = `<h3>Already set for you</h3><pre>${Object.entries(j.runs[0].given).map(([k, v]) => `${k} = ${esc(['c', 'java'].includes(j.skill) && Array.isArray(v) ? `{${v.map(x => JSON.stringify(x)).join(', ')}}` : JSON.stringify(v))}`).join('\n')}</pre>`;
    this.$('#given').innerHTML = h;
  }
  hints() {
    const s = this.game.state, j = this.job, h = s.helped[j.id] ?? { hints: 0 }, free = freeHints(s);
    this.$('#hints').innerHTML = `${j.hints.slice(0, h.hints).map((t, i) => `<div class="hint"><b>Hint ${i + 1}</b>${i === 2 ? `<pre>${esc(t)}</pre>` : `<p>${esc(t)}</p>`}</div>`).join('')}
      ${h.shown ? `<div class="hint"><b>One full answer</b><pre>${esc([j.solution].flat().join('\n'))}</pre></div>`
        : h.hints < 3 ? `<button data-hint>Get hint ${h.hints + 1} (${h.hints < free ? 'free' : '10% less pay'})</button>` : '<button data-show>Show me the answer (25% pay)</button>'}`;
  }

  /* ---------- web page jobs: the page is drawn in a locked frame and looked at after every change ---------- */
  show() {
    const f = this.$('#page'), job = this.job;
    f.onload = () => { if (this.job === job && f.isConnected && f.contentDocument) this.goals(webGoals(job, f.contentWindow)); };
    f.srcdoc = wrap(straight(this.$('#code').value));
  }

  /* ---------- code jobs ---------- */
  async submit(check) {
    if (this.busy || this.solved || this.web) return;
    const code = (this.job.before ?? '') + straight(this.$('#code').value), token = this.token, box = this.$('#result');
    this.busy = true;
    const slow = setTimeout(() => { if (token === this.token) box.innerHTML = `<p class="note">${this.kind === 'python' ? 'Starting real Python. The first time takes a few seconds (about 6 MB).' : this.kind === 'ts' ? 'Starting the TypeScript checker. The first time takes a few seconds.' : this.kind === 'java' ? 'Building your Java program. The first time is slow (about 5 MB), and on a phone it can take a minute.' : this.kind === 'sql' ? 'Opening the database…' : 'Starting…'}</p>`; }, 250);
    let r;
    try { r = await ask(this.kind, { job: this.ref, code, check }); } catch (e) { r = { err: e.message }; }
    clearTimeout(slow);
    if (token !== this.token || !this.job) return;
    this.busy = false;
    this.drawn = this.job.chart && r.table ? chart(this.job.chart, r.table) : '';
    if (check && r.ok) return this.win();
    if (check) this.game.do({ type: 'failTry', job: this.job.id });
    box.innerHTML = `${r.err ? `<div class="note bad"><b>It stopped with an error</b><pre>${esc(r.err)}</pre></div>` : r.why ? `<div class="note bad"><b>Not yet</b><pre>${esc(r.why)}</pre>${r.passed ? `<p>${r.passed} of ${r.total} checks passed.</p>` : ''}</div>` : ''}${r.table ? this.drawn + table(r.table) : ''}${r.out ? `<div class="out"><b>Printed</b><pre>${esc(r.out)}</pre></div>` : ''}${!check && !r.err && !r.table && !r.out ? `<p class="note">It ran without errors. ${this.kind === 'sql' ? 'There are no rows to show.' : 'Nothing was printed.'}</p>` : ''}`;
    box.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- terminal jobs ---------- */
  restart(old) { // `old` is a terminal left halfway
    if (!old) drafts.delete(this.job.id);
    this.m = old ?? newMachine(this.job); this.at = this.m.history.length; this.busy = false; this.token = {};
    this.$('#screen').innerHTML = `<p class="dim">${old ? 'Welcome back. Your work is as you left it.' : 'Kampung Linux. Type help to see the commands.'}</p>`; this.$('.nano')?.remove();
    this.$('#result').innerHTML = ''; this.after(goalsDone(this.job, this.m));
  }
  prompt() { const m = this.m; return `player:${m.cwd === HOME ? '~' : m.cwd.startsWith(HOME + '/') ? '~' + m.cwd.slice(HOME.length) : m.cwd}$`; }
  after(goals) { this.$('#ps').textContent = this.prompt(); this.goals(goals); }
  goals(goals) {
    this.$('#given').innerHTML = `<h3>To do</h3><ul class="goals">${this.job.goals.map(([t], i) => `<li class="${goals[i] ? 'ok' : ''}"><span aria-hidden="true">${goals[i] ? '✓' : ''}</span>${esc(t)}<span class="sr">${goals[i] ? ' (done)' : ' (not done)'}</span></li>`).join('')}</ul>`;
    const all = goals.every(Boolean), b = this.$('[data-hand]');
    if (all && b.disabled) { this.game.sound('ready'); this.$('#result').innerHTML = '<p class="note good">Everything is ticked. Hand it in!</p>'; }
    b.disabled = !all;
  }
  async type(line, edit) {
    if (this.busy) return;
    line = straight(line); this.busy = true;
    const token = this.token, scr = this.$('#screen'), print = (t, c = '') => { const p = document.createElement('p'); p.className = c; p.textContent = t; scr.append(p); while (scr.childElementCount > 300) scr.firstChild.remove(); scr.scrollTop = scr.scrollHeight; };
    if (!edit) print(`${this.prompt()} ${line}`, 'cmd');
    try {
      const r = await ask('terminal', { machine: this.m, job: this.ref, line: edit ? undefined : line, edit });
      if (token !== this.token || !this.job) return;
      this.m = r.machine; drafts.set(this.job.id, this.m);
      if (r.res.clear) scr.innerHTML = '';
      if (r.res.out) print(r.res.out.replace(/\n$/, ''), r.res.code ? 'err' : '');
      if (r.res.code && this.m.fs && this.job.oops && this.job.goals.length && lost(this)) print(this.job.oops, 'dim');
      this.after(r.goals);
      if (r.res.edit) this.nano(r.res.edit);
    } catch (e) { if (token === this.token) print(e.message, 'err'); }
    if (token === this.token) { this.busy = false; this.at = this.m.history.length; }
  }
  nano(f) {
    const d = document.createElement('form'); d.className = 'nano';
    d.innerHTML = `<label for="nano">Editing ${esc(f.name)}</label><textarea id="nano" spellcheck="false" autocapitalize="off" autocorrect="off">${'\n' + esc(f.data)}</textarea><div class="row"><button class="big">Save file</button><button type="button" data-nano>Close without saving</button></div>`;
    d.onsubmit = e => { e.preventDefault(); const v = straight(d.querySelector('textarea').value); d.remove(); this.type('', { path: f.path, data: v && !v.endsWith('\n') ? v + '\n' : v }); this.$('#line').focus(); };
    this.$('.tool').append(d); d.querySelector('textarea').focus();
  }
  complete(input) {
    const word = /[^\s|><;&]*$/.exec(input.value)[0], first = /(^|[|;&]\s*)$/.test(input.value.slice(0, input.value.length - word.length));
    let names;
    if (first && !word.includes('/')) names = Object.keys(commands).filter(c => c.startsWith(word)).map(c => c + ' ');
    else { const cut = word.lastIndexOf('/') + 1, dir = resolve(this.m, word.slice(0, cut) || '.'); names = Object.keys(this.m.fs).filter(p => p !== '/' && parent(p) === dir && base(p).startsWith(word.slice(cut)) && (word.slice(cut) || base(p)[0] !== '.')).map(p => word.slice(0, cut) + base(p) + (isDir(this.m, p) ? '/' : ' ')); }
    if (!names.length) return;
    let same = names[0]; for (const n of names) while (!n.startsWith(same)) same = same.slice(0, -1);
    input.value = input.value.slice(0, input.value.length - word.length) + same;
  }
  recall(input, d) { const h = this.m.history; this.at = Math.max(0, Math.min(h.length, this.at + d)); input.value = h[this.at] ?? ''; }

  /* ---------- finished ---------- */
  win() {
    const { pay, lines } = payFor(this.game.state, this.job), before = this.game.state.xp, news = this.game.do({ type: 'finishJob', job: this.job.id });
    if (!news) return;
    this.solved = true; drafts.delete(this.job.id); this.game.sound(news.some(n => n.type === 'promoted') ? 'promoted' : 'win');
    const xp = this.game.state.xp, lv = levelOf(xp), more = news.filter(n => ['shops', 'level', 'streak', 'unlocked', 'promoted'].includes(n.type)).map(n => ({ shops: `Your businesses paid ${rm(n.pay ?? 0)}.`, level: `Level ${n.level}! You got a talent point and a full rest.`, streak: `Daily streak: ${n.count}. Extra ${rm(n.gift ?? 0)}.`, unlocked: `New ${n.tier} ${n.skill} jobs are open.`, promoted: `Promoted to ${n.name}! Bonus ${rm(n.bonus ?? 0)}.` })[n.type]).filter(Boolean), next = this.game.nextJob(this.job);
    const box = document.createElement('div'); box.className = 'win';
    box.innerHTML = `<div role="alertdialog" aria-labelledby="won"><h3 id="won">${this.job.chapter ? 'A new clue!' : this.job.bug ? 'Bug fixed!' : 'Job done!'} You earned ${rm(pay)}</h3>${this.drawn ?? ''}${this.job.who ? `<p class="says"><b>${esc(this.job.client)}</b>${esc(this.job.after)}</p>${news.filter(n => n.type === 'tale' && n.end).map(n => `<p class="note good">${esc(n.end)} <b>The end.</b> +${rm(n.gift)}</p>`).join('')}` : ''}${this.job.clue ? `<p class="note good">${esc(this.job.clue)}</p>` : ''}<ul class="slip">${lines.map(([t, v]) => `<li><span>${esc(t)}</span><span>${v < 0 ? '−' : '+'}${rm(Math.abs(v))}</span></li>`).join('')}</ul><p class="gain">+${xp - before} XP <progress value="${xp - levelAt(lv)}" max="${levelAt(lv + 1) - levelAt(lv)}"></progress> Level ${lv}</p>${more.map(m => `<p class="note good">${esc(m)}</p>`).join('')}
      <details><summary>Compare with our answer</summary><pre>${esc([this.job.solution].flat().join('\n'))}</pre><p>Yours can look different. If the result is right, it is right.</p></details>
      <div class="row">${next ? `<button class="big" data-next="${next.id}">Next: ${esc(next.title)}</button>` : ''}<button data-close>${this.job.who ? `Back to ${esc(this.job.client)}` : this.job.chapter ? 'Back to the inspector' : 'Back to town'}</button></div></div>`;
    this.el.append(box); confetti(box); box.querySelector('button').focus();
  }

  click(e) {
    const b = e.target.closest('button');
    if (!b || !this.job) return;
    const d = b.dataset, input = this.$(this.terminal ? '#line' : '#code');
    if ('hint' in d) { this.game.do({ type: 'hint', job: this.job.id }); this.hints(); }
    else if ('show' in d) { this.game.do({ type: 'showAnswer', job: this.job.id }); this.hints(); }
    else if ('run' in d) this.submit(false);
    else if ('hand' in d) { if (!this.solved) this.terminal || this.web ? this.win() : this.submit(true); }
    else if ('restart' in d) { if (this.terminal) this.restart(); else { input.value = this.job.start; this.keep(); } }
    else if ('nano' in d) { b.closest('.nano').remove(); input.focus(); }
    else if (d.next) this.game.work(d.next);
    else if (d.peek) this.peek(d.peek);
    else if (d.chip) { if (d.chip === 'Tab') this.complete(input); else if (d.chip === '↑') this.recall(input, -1); else input.setRangeText(d.chip, input.selectionStart, input.selectionEnd, 'end'); input.focus(); this.keep(); }
  }
  async peek(t) { const token = this.token; try { const r = await ask('sql', { job: this.ref, code: `SELECT * FROM ${t}` }); if (token === this.token && this.job) this.$('#result').innerHTML = `<p>All of ${t}:</p>${table(r.table)}`; } catch (e) { if (this.job) this.$('#result').innerHTML = `<p class="note bad">${esc(e.message)}</p>`; } }
  keep() {
    if (!this.job || this.terminal) return;
    drafts.set(this.job.id, this.$('#code').value);
    if (this.web && !this.solved) { this.$('[data-hand]').disabled = true; clearTimeout(this.later); this.later = setTimeout(() => { if (this.job && this.web) this.show(); }, 250); }
  }
  keys(e) {
    const t = e.target, n = this.$('.nano');
    if (n && e.key === 'Escape') { e.preventDefault(); n.remove(); this.$('#line').focus(); return; } // close the small editor, not the job
    if (t.id === 'line') {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); this.recall(t, e.key === 'ArrowUp' ? -1 : 1); }
      else if (e.key === 'Tab' && !e.shiftKey && t.value) { e.preventDefault(); this.complete(t); }
      else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); this.$('#screen').innerHTML = ''; }
    } else if (t.id === 'code') {
      const py = indent[this.job.skill];
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this.submit(false); }
      else if (e.key === 'Escape' && !this.free && py) { e.preventDefault(); this.free = true; }
      else if (e.key === 'Tab' && py && !this.free && !e.shiftKey) { e.preventDefault(); t.setRangeText(' '.repeat(py[0]), t.selectionStart, t.selectionEnd, 'end'); this.keep(); }
      else if (e.key === 'Enter' && py && !e.isComposing) { e.preventDefault(); const l = t.value.slice(0, t.selectionStart).split('\n').at(-1); t.setRangeText('\n' + /^ */.exec(l)[0] + (py[1].test(l) ? ' '.repeat(py[0]) : ''), t.selectionStart, t.selectionEnd, 'end'); this.keep(); }
      if (e.key !== 'Escape' && e.key !== 'Tab') this.free = false;
    }
  }
}
const lost = w => !goalsDone(w.job, w.m).every(Boolean);
export const table = (t, plain) => `<div class="scroll" tabindex="0"><table><thead><tr>${t.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.slice(0, 50).map(r => `<tr>${r.map(v => `<td>${v === null ? '<i>NULL</i>' : esc(typeof v === 'number' ? Math.round(v * 100) / 100 : v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${plain ? '' : `<p class="dim">${t.rows.length} row${t.rows.length === 1 ? '' : 's'}${t.rows.length > 50 ? ', first 50 shown' : ''}</p>`}`;
