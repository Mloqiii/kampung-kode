// The memory of the colosseum: players, results, prizes and which questions somebody has seen.
// shortcut: one object for the whole town, split it when hundreds of people play at the same time
import { DurableObject } from 'cloudflare:workers';
import * as cup from './cup.js';
import * as pals from './pals.js';

const PAID = 3, NEW = 40, ROUNDS = { team: 2, raid: 3 }; // paid duels for one player a day, and new players in one hour
export const PRIZES = { won: [150, 60], lost: [50, 20], draw: [100, 40] };
const ITEMS = [[1, 'gladiator'], [2, 'harimau'], [3, 'cup'], [4, 'keris'], [5, 'champion'], [7, 'petir'], [10, 'laurel']]; // after this many wins that count
const GIFTS = { team: [1, 'hardhat'], raid: [3, 'horns'] }; // after this many team projects or raids won
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const day = (now, back = 0) => new Date(now + 8 * 3600e3 - back * 864e5).toISOString().slice(0, 10), monday = now => day(now, (new Date(now + 8 * 3600e3).getUTCDay() + 6) % 7); // Malaysian time
const LETTERS = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';
export const letters = n => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => LETTERS[x % LETTERS.length]).join('');
const hash = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(x => x.toString(16).padStart(2, '0')).join('');
const plain = code => String(code).toUpperCase().replace(/[^A-Z0-9]/g, '');

export class Town extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS players (id INTEGER PRIMARY KEY, nick TEXT NOT NULL UNIQUE COLLATE NOCASE, hash TEXT NOT NULL, made INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS duels (key TEXT PRIMARY KEY, a INTEGER NOT NULL, b INTEGER NOT NULL, winner INTEGER, skill TEXT NOT NULL, day TEXT NOT NULL, counts INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS prizes (id INTEGER PRIMARY KEY AUTOINCREMENT, player INTEGER NOT NULL, day TEXT NOT NULL, won INTEGER NOT NULL, money INTEGER NOT NULL, xp INTEGER NOT NULL, item TEXT, taken INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS seen (player INTEGER NOT NULL, question TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (player, question)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS crews (key TEXT PRIMARY KEY, kind TEXT NOT NULL, day TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS weeks (week TEXT PRIMARY KEY, ids TEXT NOT NULL, paid INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS cups (week TEXT NOT NULL, player INTEGER NOT NULL, run TEXT NOT NULL, score INTEGER NOT NULL, ms INTEGER NOT NULL, paid INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (week, player)) WITHOUT ROWID;
      CREATE INDEX IF NOT EXISTS duels_day ON duels (day, winner); CREATE INDEX IF NOT EXISTS prizes_player ON prizes (player, taken);${pals.TABLES}`);
    for (const x of ['c', 'd']) if (!this.rows("SELECT 1 FROM pragma_table_info('duels') WHERE name = ?", x).length) this.sql.exec(`ALTER TABLE duels ADD COLUMN ${x} INTEGER`); // the third and fourth player came later
    if (!this.rows("SELECT 1 FROM pragma_table_info('prizes') WHERE name = 'kind'").length) this.sql.exec("ALTER TABLE prizes ADD COLUMN kind TEXT NOT NULL DEFAULT 'duel'"); // so did the other ways to win
  }
  rows(q, ...v) { return this.sql.exec(q, ...v).toArray(); }

  async signUp(nick) {
    nick = String(nick ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
    if (!/^[\p{L}\p{N}][\p{L}\p{N} _-]{1,12}[\p{L}\p{N}]$/u.test(nick)) return { error: 'A nickname has 3 to 14 letters or numbers.' };
    const secret = letters(12), h = await hash(secret), now = Date.now();
    if (this.rows('SELECT 1 FROM players WHERE nick = ?', nick).length) return { error: 'Somebody already uses this nickname.' };
    if (this.rows('SELECT COUNT(*) AS n FROM players WHERE made > ?', now - 3600e3)[0].n >= NEW) return { error: 'Many people are joining right now. Try again in an hour.' };
    this.sql.exec('INSERT INTO players (nick, hash, made) VALUES (?, ?, ?)', nick, h, now);
    return { nick, secret: secret.match(/.{4}/g).join('-') };
  }
  async who(nick, secret) { const h = await hash(plain(secret)); return this.rows('SELECT id, nick FROM players WHERE nick = ? AND hash = ?', String(nick ?? ''), h)[0] ?? null; }
  async me(nick, secret) {
    const p = await this.who(nick, secret); if (!p) return null; const today = day(Date.now());
    return { nick: p.nick, wins: this.wins(p.id), duels: this.rows('SELECT COUNT(*) AS n FROM duels WHERE ? IN (a, b, c, d)', p.id)[0].n, paidLeft: Math.max(0, PAID - this.paid(p.id, today)), prizes: this.rows('SELECT id, won, money, xp, item, kind FROM prizes WHERE player = ? AND taken = 0 ORDER BY id LIMIT 50', p.id) };
  }
  async take(nick, secret, ids) { const p = await this.who(nick, secret); if (!p) return null; for (const id of (Array.isArray(ids) ? ids : []).slice(0, 50)) if (Number.isInteger(id)) this.sql.exec('UPDATE prizes SET taken = 1 WHERE id = ? AND player = ?', id, p.id); return {}; }
  wins(id) { return this.rows('SELECT COUNT(*) AS n FROM duels WHERE winner = ? AND counts = 1', id)[0].n; }
  paid(id, today, kind = 'duel') { return this.rows('SELECT COUNT(*) AS n FROM prizes WHERE player = ? AND day = ? AND money > 0 AND kind = ?', id, today, kind)[0].n; }
  give(id, kind, won, money, xp, item) { this.sql.exec('INSERT INTO prizes (player, day, won, money, xp, item, kind) VALUES (?, ?, ?, ?, ?, ?, ?)', id, day(Date.now()), won, money, xp, item, kind); }

  // A finished team project or raid. `key` names one round, so a repeated call never pays twice.
  reward(key, kind, list) {
    if (this.rows('SELECT 1 FROM crews WHERE key = ?', key).length) return; const today = day(Date.now());
    this.ctx.storage.transactionSync(() => {
      this.sql.exec('INSERT INTO crews VALUES (?, ?, ?)', key, kind, today);
      for (const p of list) {
        if (!p.money || this.paid(p.id, today, kind) >= ROUNDS[kind]) continue; const [n, item] = GIFTS[kind], wins = this.rows('SELECT COUNT(*) AS n FROM prizes WHERE player = ? AND kind = ? AND won = 1', p.id, kind)[0].n + p.won;
        this.give(p.id, kind, p.won, p.money, p.xp, wins >= n && !this.rows('SELECT 1 FROM prizes WHERE player = ? AND item = ?', p.id, item).length ? item : null);
      }
    });
  }

  // The weekly tournament. `b` may start it, send an answer, or stop early; without these it only looks.
  async cup(nick, secret, b) {
    const p = await this.who(nick, secret); if (!p) return null; const now = Date.now(), week = monday(now); this.settle(week, now);
    let ids = this.rows('SELECT ids FROM weeks WHERE week = ?', week)[0]?.ids; if (!ids) this.sql.exec('INSERT INTO weeks (week, ids) VALUES (?, ?)', week, ids = JSON.stringify(cup.draw(week, seed)));
    let row = this.rows('SELECT run, paid FROM cups WHERE week = ? AND player = ?', week, p.id)[0], run = row && JSON.parse(row.run), checked;
    const keep = () => this.sql.exec('UPDATE cups SET run = ?, score = ?, ms = ? WHERE week = ? AND player = ?', JSON.stringify(run), cup.score(run), cup.timeOf(run), week, p.id);
    if (b.start === true && !run) { run = cup.begin(JSON.parse(ids), seed, now); row = { paid: 0 }; this.sql.exec('INSERT INTO cups (week, player, run, score, ms) VALUES (?, ?, ?, 0, ?)', week, p.id, JSON.stringify(run), cup.LIMIT); }
    else if (run && run.ended === null) { if (b.stop === true || cup.isLate(run, now)) { cup.close(run, now); keep(); } else if (b.n !== undefined) { checked = cup.answer(run, b.n, b.a, now); if (checked) keep(); } }
    if (run && run.ended !== null && !row.paid) this.thanks(week, p.id, run);
    return { week, skill: cup.skillOf(week), ends: Date.parse(week) + 7 * 864e5 - 8 * 3600e3 - now, run: run ? cup.view(run, now) : null, checked, top: this.ranks(week), last: this.ranks(day(Date.parse(week) - 7 * 864e5)).slice(0, 3) };
  }
  ranks(week) { return this.rows('SELECT p.nick, c.score, c.ms FROM cups c JOIN players p ON p.id = c.player WHERE c.week = ? ORDER BY c.score DESC, c.ms, p.nick LIMIT 20', week); }
  thanks(week, id, run) { this.sql.exec('UPDATE cups SET paid = 1 WHERE week = ? AND player = ?', week, id); const s = cup.score(run); if (s) this.give(id, 'cup', 0, s, Math.round(s / 2), null); } // everybody who takes part gets something
  settle(week, now) { // the first player who looks in a new week closes the old ones
    for (const w of this.rows('SELECT week FROM weeks WHERE paid = 0 AND week < ?', week)) this.ctx.storage.transactionSync(() => {
      for (const c of this.rows('SELECT player, run FROM cups WHERE week = ? AND paid = 0', w.week)) { const run = JSON.parse(c.run); cup.close(run, now); this.thanks(w.week, c.player, run); }
      const best = this.rows('SELECT player FROM cups WHERE week = ? AND score > 0 ORDER BY score DESC, ms LIMIT 3', w.week);
      if (best.length > 1) best.forEach(({ player }, i) => { const [money, xp, item] = cup.PRIZES[i]; this.give(player, 'cup', i ? 0 : 1, money, xp, item && !this.rows('SELECT 1 FROM prizes WHERE player = ? AND item = ?', player, item).length ? item : null); }); // nobody wins against themselves
      this.sql.exec('UPDATE weeks SET paid = 1 WHERE week = ?', w.week);
    });
  }
  async pals(nick, secret, b) { const p = await this.who(nick, secret); return p && pals.sync(this, p.id, b, Date.now()); }
  async visit(nick, secret, b) { const p = await this.who(nick, secret); return p && pals.visit(this, p, b, Date.now(), day(Date.now())); }
  board() {
    const top = since => this.rows('SELECT p.nick, COUNT(*) AS wins FROM duels d JOIN players p ON p.id = d.winner WHERE d.counts = 1 AND d.day >= ? GROUP BY p.id ORDER BY wins DESC, MAX(d.day), p.nick LIMIT 20', since);
    return { week: top(monday(Date.now())), all: top('') };
  }

  // The questions that these players have seen least and longest ago come first.
  choose(players, pools, counts) {
    const now = Date.now(), at = new Map(); for (const p of players) for (const x of this.rows('SELECT question, at FROM seen WHERE player = ?', p)) { const v = at.get(x.question) ?? [0, 0]; at.set(x.question, [v[0] + 1, Math.max(v[1], x.at)]); }
    const none = [0, 0], picked = pools.map((pool, k) => pool.map(id => [id, at.get(id) ?? none, Math.random()]).sort((a, b) => a[1][1] - b[1][1] || a[1][0] - b[1][0] || a[2] - b[2]).slice(0, counts[k]).map(x => x[0]));
    for (const p of players) for (const id of picked.flat()) this.sql.exec('INSERT INTO seen VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET at = excluded.at', p, id, now);
    return picked;
  }
  // `key` names one duel, so a repeated call never pays twice. `left` has the players who left; they get nothing.
  record(key, ids, winner, skill, left) {
    const old = this.rows('SELECT 1 FROM duels WHERE key = ?', key).length; if (old) return;
    const today = day(Date.now()), [a, b, c = null, d = null] = ids;
    const counts = winner !== null && ids.some(id => id !== winner && !this.rows('SELECT 1 FROM duels WHERE winner = ? AND ? IN (a, b, c, d) AND day = ? AND counts = 1', winner, id, today).length); // somebody they did not beat yet today
    this.ctx.storage.transactionSync(() => {
      this.sql.exec('INSERT INTO duels (key, a, b, c, d, winner, skill, day, counts) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', key, a, b, c, d, winner, skill, today, counts ? 1 : 0);
      for (const id of ids) {
        const won = winner === id, [money, xp] = this.paid(id, today) < PAID && !left.includes(id) ? PRIZES[winner === null ? 'draw' : won ? 'won' : 'lost'] : [0, 0];
        const item = won ? ITEMS.find(([n, x]) => this.wins(id) >= n && !this.rows('SELECT 1 FROM prizes WHERE player = ? AND item = ?', id, x).length)?.[1] ?? null : null;
        if (money || item) this.sql.exec('INSERT INTO prizes (player, day, won, money, xp, item) VALUES (?, ?, ?, ?, ?, ?)', id, today, won ? 1 : 0, money, xp, item);
      }
    });
  }
}
