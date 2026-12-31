// The memory of the colosseum: players, results, prizes and which questions somebody has seen.
// shortcut: one object for the whole town, split it when hundreds of people play at the same time
import { DurableObject } from 'cloudflare:workers';

const PAID = 3, NEW = 40; // paid duels for one player a day, and new players in one hour
export const PRIZES = { won: [150, 60], lost: [50, 20], draw: [100, 40] };
const ITEMS = [[1, 'gladiator'], [2, 'harimau'], [3, 'cup'], [4, 'keris'], [5, 'champion'], [7, 'petir'], [10, 'laurel']]; // after this many wins that count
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
      CREATE INDEX IF NOT EXISTS duels_day ON duels (day, winner); CREATE INDEX IF NOT EXISTS prizes_player ON prizes (player, taken);`);
    for (const x of ['c', 'd']) if (!this.rows("SELECT 1 FROM pragma_table_info('duels') WHERE name = ?", x).length) this.sql.exec(`ALTER TABLE duels ADD COLUMN ${x} INTEGER`); // the third and fourth player came later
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
    return { nick: p.nick, wins: this.wins(p.id), duels: this.rows('SELECT COUNT(*) AS n FROM duels WHERE ? IN (a, b, c, d)', p.id)[0].n, paidLeft: Math.max(0, PAID - this.paid(p.id, today)), prizes: this.rows('SELECT id, won, money, xp, item FROM prizes WHERE player = ? AND taken = 0 ORDER BY id LIMIT 50', p.id) };
  }
  async take(nick, secret, ids) { const p = await this.who(nick, secret); if (!p) return null; for (const id of (Array.isArray(ids) ? ids : []).slice(0, 50)) if (Number.isInteger(id)) this.sql.exec('UPDATE prizes SET taken = 1 WHERE id = ? AND player = ?', id, p.id); return {}; }
  wins(id) { return this.rows('SELECT COUNT(*) AS n FROM duels WHERE winner = ? AND counts = 1', id)[0].n; }
  paid(id, today) { return this.rows('SELECT COUNT(*) AS n FROM prizes WHERE player = ? AND day = ? AND money > 0', id, today)[0].n; }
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
