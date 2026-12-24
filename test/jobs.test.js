// Every job must be solvable by its own sample answer, fail before any work, and accept other correct answers.
import test from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { loadPyodide } from 'pyodide';
import { goalsDone, jobs, jobById, newMachine } from '../src/jobs/index.js';
import { sqlSets } from '../src/jobs/sql.js';
import { run } from '../src/engines/shell.js';
import { checkSql } from '../src/engines/sql.js';
import { checkPython } from '../src/engines/python.js';

const SQL = await initSqlJs();
const py = await loadPyodide({ jsglobals: {} });
const play = (id, cmds) => { const m = newMachine(jobById[id]); const outs = cmds.map(c => run(m, c)); return { m, outs, done: goalsDone(jobById[id], m) }; };
const wins = (id, ...cmds) => { const r = play(id, cmds); assert.deepEqual(r.done, r.done.map(() => true), `${id}\n${r.outs.map((o, i) => `$ ${cmds[i]}\n${o.out}`).join('')}`); };
const loses = (id, ...cmds) => assert.ok(play(id, cmds).done.includes(false), `${id} should not pass: ${cmds}`);

test('jobs are complete and spread over four skills and tiers', () => {
  assert.equal(new Set(jobs.map(j => j.id)).size, 48);
  for (const s of ['sql', 'git', 'linux', 'python']) for (const t of [1, 2, 3, 4]) assert.equal(jobs.filter(j => j.skill === s && j.tier === t).length, 3);
  for (const j of jobs) { assert.equal(j.hints.length, 3, j.id); assert.ok(j.learn && j.example && j.brief && j.client, j.id); }
});

for (const j of jobs) test(`${j.id} ${j.title}: sample answer passes, doing nothing fails`, () => {
  if (j.skill === 'sql') {
    const r = checkSql(SQL, j, sqlSets, j.solution); assert.ok(r.ok, r.why);
    assert.equal(checkSql(SQL, j, sqlSets, 'SELECT 1;').ok, false);
    if (j.example) assert.doesNotThrow(() => { const d = new SQL.Database(); d.run(sqlSets[0]); d.exec(j.example); d.close(); });
  } else if (j.skill === 'python') {
    const r = checkPython(py, j, j.solution); assert.ok(r.ok, r.err ?? r.why);
    assert.equal(checkPython(py, j, j.start).ok, false);
    assert.equal(checkPython(py, { runs: [{ given: {}, out: '' }] }, j.example).err, undefined, 'example runs');
  } else {
    wins(j.id, ...j.solution); loses(j.id);
    assert.ok(play(j.id, j.solution).outs.every((o, i) => o.code === 0 || /merge din/.test(j.solution[i])));
  }
});

test('SQL: other correct answers pass, typed-in answers do not', () => {
  const ok = (id, q) => { const r = checkSql(SQL, jobById[id], sqlSets, q); assert.ok(r.ok, `${id}: ${r.why}`); };
  const no = (id, q, re) => { const r = checkSql(SQL, jobById[id], sqlSets, q); assert.equal(r.ok, false); if (re) assert.match(r.why, re); };
  ok('sql-8', 'select name from customers where id not in (select customer_id from orders)');
  ok('sql-8', 'select name from customers c where not exists (select 1 from orders where customer_id = c.id)');
  ok('sql-11', 'select category, name, price from menu m where price = (select max(price) from menu where category = m.category)');
  ok('sql-10', 'select name from staff s where salary > (select salary from staff where id = s.manager_id)');
  ok('sql-6', "update menu set price = round(price + .5, 2) where category like 'drinks'");
  no('sql-5', "select 'Ipoh', 3 union all select 'Taiping', 2 union all select 'Kampar', 2 union all select 'Gopeng', 1", /data changes/);
  no('sql-3', 'select name, price from (select * from menu order by price desc limit 3) order by price', /order/);
  no('sql-2', 'select price, name from menu where price < 5', /columns should go/);
  no('sql-6', 'update menu set price = price + 0.5');
  no('sql-6', 'select * from menu', /Nothing/);
  assert.throws(() => checkSql(SQL, jobById['sql-1'], sqlSets, 'selec * from menu'), /syntax/);
  assert.throws(() => checkSql(SQL, jobById['sql-1'], sqlSets, 'select a.* from orders a, orders b, orders c, orders d'), /JOIN/);
});

test('Python: other correct answers pass, lazy ones do not', () => {
  const ok = (id, c) => { const r = checkPython(py, jobById[id], c); assert.ok(r.ok, r.err ?? r.why); };
  const no = (id, c, re) => { const r = checkPython(py, jobById[id], c); assert.equal(r.ok, false); assert.match(r.err ?? r.why, re); };
  ok('py-7', 'from collections import Counter\ndef count_orders(orders):\n    return dict(Counter(orders))');
  ok('py-6', 'cash = lambda sales: sum(s for s in sales if s > 0)');
  ok('py-3', 'print(item, "costs", "RM" + str(price))');
  no('py-2', 'print(75)', /126/);
  no('py-4', 'def total(price, qty):\n    price * qty', /return/);
  no('py-1', 'print("hi"', /SyntaxError on line 1/);
  no('py-1', 'x = 1\nprint(y)', /NameError on line 2/);
  no('py-1', 'import sys\nsys.exit()', /SystemExit/);
  no('py-1', 'while True: print("a" * 1000)', /Too much/);
  no('py-1', 'import js\njs.fetch("x")', /Error/);
  ok('py-1', "print('Selamat datang!')"); // still healthy after all that
});

test('Linux and Git: other correct routes pass, careless ones do not', () => {
  wins('lin-2', 'mkdir -p project && cd project && touch notes.txt');
  wins('lin-3', 'cat menu.txt > menu-backup.txt', 'cp draft.txt final.txt', 'rm draft.txt');
  wins('lin-4', 'cat shop.log | grep ERROR | tee errors.txt');
  wins('lin-5', 'cat customers.txt | wc -l > count.txt', 'tail -3 customers.txt > latest.txt');
  wins('lin-5', 'wc -l customers.txt > count.txt', 'tail -n 3 < customers.txt > latest.txt');
  wins('lin-6', 'cd downloads', "find . -name '*.tmp' -exec rm {} \\;"); loses('lin-6', 'rm -r downloads'); loses('lin-6', 'rm downloads/*tmp*');
  wins('lin-7', 'cut -d, -f2 visits.csv | sort | uniq -c | sort -k1 -rn | head -3 > top.txt');
  wins('lin-8', 'chmod 755 open-shop.sh; ./open-shop.sh'); loses('lin-8', './open-shop.sh');
  wins('lin-10', 'pkill cat-video');
  wins('lin-11', 'cd config', "sed -i 's|old.kampung|new.kampung|g' web.conf api.conf", 'chmod u=rw,go= secret.key');
  wins('lin-12', "grep failed auth.log | cut -d ' ' -f 3 | sort | uniq > blocked.txt");
  wins('git-1', 'git init', 'git add -A', "git commit -m 'save'");
  wins('git-2', "git commit -am 'oops'", 'git reset --soft HEAD~1', 'git restore --staged ideas.txt', "git commit -m 'prices'");
  loses('git-2', 'git add .', 'git commit -m "all"');
  loses('git-3', 'git add .', 'git commit -m "all"');
  wins('git-4', 'git checkout -b dessert', 'echo x > dessert.txt', 'git add .', 'git commit -m x');
  wins('git-6', 'git checkout -- menu.txt', 'git reset secret-plan.txt');
  wins('git-7', 'git clone https://git.kampung.my/shop.git && cd shop', 'echo Ali >> team.txt', 'git commit -am "Me"', 'git push origin main');
  wins('git-8', 'git merge din', "sed -i -e '/<<<\\|===\\|>>>\\|9.00/d' menu.txt", "sed -i 's/8.00/8.50/' menu.txt", 'git add .', 'git commit --no-edit');
  loses('git-8', 'git merge din', 'git add .', 'git commit -m "whatever"');
  loses('git-10', 'git reset --hard HEAD~2');
  loses('git-11', 'git merge big-redesign');
  loses('git-12', 'git switch main', 'git merge delivery');
  loses('git-1', 'rm -rf .git', 'cd ..', 'rm -r shop');
});
