// Friends: who asked whom, who is playing now, and what a friend may see and leave in a home. Only people who accepted each other see anything.
import { crops } from '../../src/game/content.js';
import { face } from '../../src/game/together.js';
import { stickers, tidyHome } from '../../src/game/visit.js';

export const MOST = 40, ASKS = 15, HERE = 150e3; // friends, open questions, and how long somebody counts as online after the last sign of life (the game gives one every minute)
const BOOK = 30, WEEK = 7 * 864e5;
// pals: `a` asked `b`. yes is 1 friends, 0 no answer yet, -1 b said no (a still sees "no answer", and cannot ask again), -2 the same, and a took the question back.
export const TABLES = `CREATE TABLE IF NOT EXISTS pals (a INTEGER NOT NULL, b INTEGER NOT NULL, yes INTEGER NOT NULL, PRIMARY KEY (a, b)) WITHOUT ROWID;
  CREATE INDEX IF NOT EXISTS pals_b ON pals (b);
  CREATE TABLE IF NOT EXISTS homes (player INTEGER PRIMARY KEY, at INTEGER NOT NULL, code TEXT, home TEXT);
  CREATE TABLE IF NOT EXISTS visits (id INTEGER PRIMARY KEY AUTOINCREMENT, owner INTEGER NOT NULL, guest INTEGER NOT NULL, kind TEXT NOT NULL, what TEXT NOT NULL, day TEXT NOT NULL, at INTEGER NOT NULL);
  CREATE UNIQUE INDEX IF NOT EXISTS visits_once ON visits (owner, guest, kind, day);`;

const find = (db, nick) => typeof nick === 'string' ? db.rows('SELECT id, nick FROM players WHERE nick = ?', nick.trim())[0] : undefined;
const link = (db, x, y) => db.rows('SELECT a, b, yes FROM pals WHERE (a = ? AND b = ?) OR (a = ? AND b = ?)', x, y, y, x)[0];
const friends = (db, id) => db.rows('SELECT p.id, p.nick, h.at, h.code, h.home FROM pals f JOIN players p ON p.id = CASE f.a WHEN ?1 THEN f.b ELSE f.a END LEFT JOIN homes h ON h.player = p.id WHERE f.yes = 1 AND (f.a = ?1 OR f.b = ?1) ORDER BY p.nick', id);
const full = (db, id) => db.rows('SELECT COUNT(*) AS n FROM pals WHERE yes = 1 AND (a = ? OR b = ?)', id, id)[0].n >= MOST;
const cut = (db, { a, b }) => db.rows('DELETE FROM pals WHERE a = ? AND b = ?', a, b), set = (db, { a, b }, yes) => db.rows('UPDATE pals SET yes = ? WHERE a = ? AND b = ?', yes, a, b);

function change(db, id, { ask, yes, no, drop }) { // gives back what went wrong, or nothing
  const them = find(db, ask ?? yes ?? no ?? drop); if (!them) return 'Nobody has this nickname. Ask your friend how it is written.';
  if (them.id === id) return 'That is you!';
  const l = link(db, id, them.id), mine = l?.a === id;
  if (ask !== undefined) {
    if (l?.yes === 1) return `${them.nick} is your friend already.`;
    if (l && mine && l.yes > -2) return `You asked ${them.nick} already. Now they have to say yes.`;
    if (full(db, id) || full(db, them.id)) return `One of you has ${MOST} friends already, and that is the most.`;
    if (l && !mine && l.yes > -2) return void set(db, l, 1); // they asked first, so this is a yes
    if (db.rows('SELECT COUNT(*) AS n FROM pals WHERE a = ? AND yes IN (0, -1)', id)[0].n >= ASKS) return 'Many people did not answer you yet. Wait a little.';
    if (l && mine) return void set(db, l, -1);
    if (l) cut(db, l); db.rows('INSERT INTO pals VALUES (?, ?, 0)', id, them.id); return;
  }
  if (!l) return;
  if (drop !== undefined) { if (l.yes === 1) { cut(db, l); db.rows('DELETE FROM visits WHERE (owner = ? AND guest = ?) OR (owner = ? AND guest = ?)', id, them.id, them.id, id); } else if (mine) l.yes ? set(db, l, -2) : cut(db, l); return; }
  if (mine || l.yes !== 0) return; if (yes === undefined) return void set(db, l, -1);
  if (full(db, id) || full(db, them.id)) return `One of you has ${MOST} friends already, and that is the most.`; set(db, l, 1);
}
// One question a minute from every open game: "I am here. What is new?"
export function sync(db, id, b, now) {
  const wrong = ['ask', 'yes', 'no', 'drop'].some(k => b[k] !== undefined) ? change(db, id, b) : null; if (wrong) return { error: wrong };
  const list = friends(db, id), code = typeof b.code === 'string' && /^[A-Z2-9]{5}$/.test(b.code) ? b.code : null, home = list.length ? tidyHome(b.home) : null;
  db.rows('INSERT INTO homes VALUES (?1, ?2, ?3, ?4) ON CONFLICT (player) DO UPDATE SET at = ?2, code = ?3, home = COALESCE(?4, home)', id, b.off === true ? 0 : now, code, home && JSON.stringify(home));
  const names = (q, ...v) => db.rows(q, ...v).map(x => x.nick);
  return {
    pals: list.map(p => { const on = p.at > now - HERE; return { nick: p.nick, look: face(p.home && JSON.parse(p.home).look), on, code: on ? p.code : null }; }),
    asks: names('SELECT p.nick FROM pals f JOIN players p ON p.id = f.a WHERE f.b = ? AND f.yes = 0 ORDER BY p.nick LIMIT 50', id), asked: names('SELECT p.nick FROM pals f JOIN players p ON p.id = f.b WHERE f.a = ? AND f.yes IN (0, -1) ORDER BY p.nick', id),
    notes: db.rows('SELECT v.id, p.nick AS guest, v.kind, v.what FROM visits v JOIN players p ON p.id = v.guest WHERE v.owner = ? AND v.id > ? AND v.at > ? ORDER BY v.id LIMIT 20', id, Number.isInteger(b.since) ? b.since : 0, now - WEEK),
  };
}
// Look into a friend's home, or your own as friends see it. `water` or `sticker` leaves something there, each once a day.
export function visit(db, me, b, now, day) {
  const them = find(db, b.friend), own = them?.id === me.id; if (!them || (!own && link(db, me.id, them.id)?.yes !== 1)) return { error: 'You can only visit friends.' };
  const home = tidyHome(JSON.parse(db.rows('SELECT home FROM homes WHERE player = ?', them.id)[0]?.home ?? 'null')), kind = b.water !== undefined ? 'water' : b.sticker !== undefined ? 'sticker' : null, did = k => db.rows('SELECT 1 FROM visits WHERE owner = ? AND guest = ? AND kind = ? AND day = ?', them.id, me.id, k, day).length > 0;
  if (kind) {
    const what = b[kind]; if (own) return { error: 'This is your own home.' };
    if (typeof what !== 'string' || !(kind === 'water' ? Object.hasOwn(crops, what) && home?.garden.some(g => g?.id === what && g.grown < crops[what].grow) : Object.hasOwn(stickers, what))) return { error: 'This is not here any more.' };
    if (did(kind)) return { error: kind === 'water' ? 'You watered a plant here today. Come back tomorrow.' : 'You left a sticker here today. Come back tomorrow.' };
    db.rows('INSERT INTO visits (owner, guest, kind, what, day, at) VALUES (?, ?, ?, ?, ?, ?)', them.id, me.id, kind, what, day, now);
    db.rows("DELETE FROM visits WHERE owner = ?1 AND ((kind = 'water' AND at < ?2) OR (kind = 'sticker' AND id NOT IN (SELECT id FROM visits WHERE owner = ?1 AND kind = 'sticker' ORDER BY id DESC LIMIT ?3)))", them.id, now - WEEK, BOOK);
  }
  return { nick: them.nick, own, home, watered: did('water'), stuck: did('sticker'), book: db.rows("SELECT p.nick, v.what, v.day FROM visits v JOIN players p ON p.id = v.guest WHERE v.owner = ? AND v.kind = 'sticker' ORDER BY v.id DESC LIMIT ?", them.id, BOOK) };
}
