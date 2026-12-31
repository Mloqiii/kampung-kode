// SQL scenarios. Every player gets a shop with other customers and orders, and the answer is worked out here from the same rows.
import { food, names, towns } from './dice.js';

const text = v => typeof v === 'string' ? `'${v}'` : v;
function shop(r) {
  const customers = r.some(names, 8).map((name, i) => [i + 1, name, r.pick(towns.slice(0, 4))]), menu = r.some(food, 5).map(f => [f, r.int(2, 12)]);
  const orders = Array.from({ length: 22 }, (_, i) => { const [item, price] = r.pick(menu); return [i + 1, r.int(1, 6), item, r.int(1, 5), price]; }); // customers 7 and 8 never order
  const sql = `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, town TEXT);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, qty INTEGER, price INTEGER);\n${[['customers', customers], ['orders', orders]].map(([t, rows]) => `INSERT INTO ${t} VALUES ${rows.map(x => `(${x.map(text).join(',')})`).join(',')};`).join('\n')}`;
  return { sql, customers, orders, name: id => customers[id - 1][1] };
}
const add = (rows, key, value) => { const m = new Map(); for (const x of rows) m.set(key(x), (m.get(key(x)) ?? 0) + value(x)); return [...m]; };
const spent = o => o[3] * o[4], down = (a, b) => b[1] - a[1], apart = rows => new Set(rows.map(x => x[1])).size === rows.length;

export const queries = {
  top: { title: 'The best customers', client: 'Mak Cik Rosnah', ordered: true, cols: ['name', 'total'], set: r => ({ k: r.int(2, 4) }),
    brief: v => `Find the ${v.k} customers who spent the most money. Show the name and the total, highest first. One order costs qty times price.`,
    rows: d => add(d.orders, o => d.name(o[1]), spent).sort(down), good: apart, cut: (rows, v) => rows.slice(0, v.k),
    solution: v => `SELECT c.name, SUM(o.qty * o.price) AS total\nFROM customers c JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id ORDER BY total DESC LIMIT ${v.k};` },
  quiet: { title: 'We miss you', client: 'Mei', cols: ['name'], set: () => ({}), brief: () => 'Who has never ordered anything? Show only their names. I want to send them a voucher.',
    rows: d => d.customers.filter(c => !d.orders.some(o => o[1] === c[0])).map(c => [c[1]]), solution: () => 'SELECT name FROM customers\nWHERE id NOT IN (SELECT customer_id FROM orders);' },
  items: { title: 'What sells?', client: 'Kak Priya', ordered: true, cols: ['item', 'total'], set: r => ({ min: r.pick([20, 30, 40]) }), brief: v => `Show how much money every item made in total: item and total. Keep only items that made more than RM${v.min}, highest first. One order makes qty times price.`,
    rows: d => add(d.orders, o => o[2], spent).sort(down), good: apart, cut: (rows, v) => rows.filter(x => x[1] > v.min), solution: v => `SELECT item, SUM(qty * price) AS total FROM orders\nGROUP BY item HAVING SUM(qty * price) > ${v.min}\nORDER BY total DESC;` },
  towns: { title: 'Where do they live?', client: 'Uncle Lim', cols: ['town', 'customers'], set: () => ({}), brief: () => 'Count the customers in every town. Show the town and the number.',
    rows: d => add(d.customers, c => c[2], () => 1), solution: () => 'SELECT town, COUNT(*) AS customers FROM customers GROUP BY town;' },
  biggest: { title: 'Hungry customers', client: 'Jo', cols: ['name', 'biggest'], set: () => ({}), brief: () => 'For every customer who ordered something, show the name and the biggest qty in one order.',
    rows: d => [...new Set(d.orders.map(o => o[1]))].map(id => [d.name(id), Math.max(...d.orders.filter(o => o[1] === id).map(o => o[3]))]), solution: () => 'SELECT c.name, MAX(o.qty) AS biggest\nFROM customers c JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id;' },
  fans: { title: 'Everybody likes it', client: 'Mak Cik Rosnah', cols: ['item', 'people'], set: r => ({ k: r.int(2, 3) }), brief: v => `Which items were ordered by at least ${v.k} different customers? Show the item and how many different customers ordered it.`,
    rows: d => [...new Set(d.orders.map(o => o[2]))].map(i => [i, new Set(d.orders.filter(o => o[2] === i).map(o => o[1])).size]), cut: (rows, v) => rows.filter(x => x[1] >= v.k), solution: v => `SELECT item, COUNT(DISTINCT customer_id) AS people FROM orders\nGROUP BY item HAVING COUNT(DISTINCT customer_id) >= ${v.k};` },
};
const norm = rows => rows.map(x => JSON.stringify(x));
export function database(id, r) {
  const q = queries[id], v = q.set(r), sets = Array.from({ length: 3 }, () => r.until(() => { const d = shop(r); return { sql: d.sql, all: q.rows(d) }; }, d => (!q.good || q.good(d.all)) && (q.cut?.(d.all, v) ?? d.all).length > 0)), want = sets.map(d => q.cut?.(d.all, v) ?? d.all);
  return {
    show: { title: q.title, client: q.client, brief: q.brief(v), start: '', tables: [['customers', 'id, name, town'], ['orders', 'id, customer_id, item, qty, price']], cols: q.cols, sets: sets.map(d => d.sql) }, solution: q.solution(v),
    check(a) {
      if (!Array.isArray(a) || a.length !== want.length) return { ok: false };
      for (const [i, w] of want.entries()) {
        const rows = a[i]; if (!Array.isArray(rows) || !rows.every(Array.isArray)) return { ok: false, why: 'Your code ran, but it did not show any rows. Finish with a SELECT.' };
        const x = norm(rows), y = norm(w), same = q.ordered ? x.join() === y.join() : [...x].sort().join() === [...y].sort().join(); if (same) continue;
        if (i) return { ok: false, why: 'This is right for the rows you see, but not when the data changes. Let the query work it out.' };
        return { ok: false, why: rows.length && rows[0].length !== q.cols.length ? `The answer needs ${q.cols.length === 1 ? '1 column' : `${q.cols.length} columns`}: ${q.cols.join(', ')}.` : x.length !== y.length ? `The answer has ${y.length} row${y.length === 1 ? '' : 's'}. Yours has ${x.length}.` : [...x].sort().join() === [...y].sort().join() ? 'The right rows, but in the wrong order.' : 'Some values are different.' };
      }
      return { ok: true };
    },
  };
}
