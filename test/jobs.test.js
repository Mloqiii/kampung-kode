// Java has its own file, java.test.js. Every job must be solvable by its own sample answer, fail before any work, and accept other correct answers.
import test from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { loadPyodide } from 'pyodide';
import { goalsDone, jobs, jobById, newMachine } from '../src/jobs/index.js';
import { mystery } from '../src/jobs/mystery.js';
import { data } from '../src/jobs/data.js';
import { stories, storyJobs } from '../src/jobs/stories.js';
import { clientLook, friends } from '../src/game/content.js';
import { partOf, projects, ready } from '../src/jobs/projects.js';
import { sqlSets } from '../src/jobs/sql.js';
import { run } from '../src/engines/shell.js';
import { checkSql } from '../src/engines/sql.js';
import { checkCode } from '../src/engines/check.js';
import { callPython } from '../src/engines/python.js';
import { callJs } from '../src/engines/js.js';
import { callLua } from '../src/engines/lua.js';
import { webGoals, wrap } from '../src/engines/web.js';
import fs from 'node:fs';
import ts from 'typescript';
import JSCPP from 'JSCPP';
import { callTyped, compileTs } from '../src/engines/ts.js';
import { callC } from '../src/engines/c.js';
import { runRegex } from '../src/engines/regex.js';
import { LuaFactory } from 'wasmoon';
import { JSDOM } from 'jsdom';

const SQL = await initSqlJs();
const lib = new URL('../node_modules/typescript/lib/', import.meta.url), make = compileTs(ts, Object.fromEntries(fs.readdirSync(lib).filter(f => /^lib\.(es5|decorators|es201[5-9])/.test(f)).map(f => [f, fs.readFileSync(new URL(f, lib), 'utf8')])));
const callTs = (code, given, tests) => callTyped(callJs, make(code, given, tests))(code, given, tests);
const call = { ts: callTs, c: callC(JSCPP), python: callPython(await loadPyodide({ jsglobals: {} })), js: callJs, lua: callLua(new LuaFactory()) };
const grade = (job, code) => checkCode(call[job.skill], job, code);
const page = (id, code) => webGoals(jobById[id], new JSDOM(wrap(code)).window);
const play = (id, cmds) => { const m = newMachine(jobById[id]); const outs = cmds.map(c => run(m, c)); return { m, outs, done: goalsDone(jobById[id], m) }; };
const wins = (id, ...cmds) => { const r = play(id, cmds); assert.deepEqual(r.done, r.done.map(() => true), `${id}\n${r.outs.map((o, i) => `$ ${cmds[i]}\n${o.out}`).join('')}`); };
const loses = (id, ...cmds) => assert.ok(play(id, cmds).done.includes(false), `${id} should not pass: ${cmds}`);

test('jobs are complete and spread over skills and tiers', () => {
  assert.equal(new Set(jobs.map(j => j.id)).size, 168);
  for (const s of ['sql', 'git', 'linux', 'python', 'js', 'web', 'lua', 'ts', 'c', 'regex', 'java']) for (const t of [1, 2, 3, 4, 5]) assert.equal(jobs.filter(j => j.skill === s && j.tier === t).length, t < 5 ? (t === 2 || t === 3 ? 4 : 3) : ['ts', 'c', 'regex', 'java'].includes(s) ? 0 : 2);
  assert.deepEqual([1, 2, 3].map(t => data.filter(j => j.tier === t).length), [4, 4, 4]);
  assert.deepEqual(Object.keys(stories).sort(), Object.keys(friends).sort()); assert.equal(storyJobs.length, 33); for (const j of storyJobs) { assert.ok(j.after, j.id); assert.equal(clientLook(j.client), friends[j.who].look, j.id); }
  for (const j of [...jobs, ...mystery, ...data, ...storyJobs]) { assert.equal(j.hints.length, 3, j.id); assert.ok(j.learn && j.example && j.brief && j.client, j.id); }
});

for (const j of [...jobs, ...mystery, ...data, ...storyJobs]) if (j.skill !== 'java') test(`${j.id} ${j.title}: sample answer passes, doing nothing fails`, async () => {
  if (j.skill === 'sql') {
    const r = checkSql(SQL, j, sqlSets, j.solution); assert.ok(r.ok, r.why);
    assert.equal(checkSql(SQL, j, sqlSets, 'SELECT 1;').ok, false);
    if (j.bug) assert.equal(checkSql(SQL, j, sqlSets, j.start).ok, false);
    if (j.example) assert.doesNotThrow(() => { const d = new SQL.Database(); d.run((j.sets ?? sqlSets)[0]); d.exec(j.example); d.close(); });
  } else if (call[j.skill]) {
    const r = await grade(j, j.solution); assert.ok(r.ok, r.err ?? r.why);
    assert.equal((await grade(j, j.start)).ok, false);
    assert.equal((await grade({ skill: j.skill, runs: [{ given: {}, out: '' }] }, j.example)).err, undefined, 'example runs');
  } else if (j.skill === 'regex') {
    assert.ok(runRegex(j, j.solution, true).ok, runRegex(j, j.solution, true).why); if (j.bug) assert.equal(runRegex(j, j.start, true).ok, false); else assert.throws(() => runRegex(j, j.start, true), /pattern first/); assert.equal(runRegex(j, 'zzz', true).ok, false); assert.doesNotThrow(() => new RegExp(j.example));
  } else if (j.skill === 'web') {
    assert.deepEqual(page(j.id, j.solution), j.goals.map(() => true)); assert.ok(page(j.id, j.start).includes(false));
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

test('Python, JavaScript and Lua: other correct answers pass, lazy ones do not', async () => {
  const ok = async (id, c) => { const r = await grade(jobById[id], c); assert.ok(r.ok, r.err ?? r.why); };
  const no = async (id, c, re) => { const r = await grade(jobById[id], c); assert.equal(r.ok, false); assert.match(r.err ?? r.why, re); };
  await ok('py-7', 'from collections import Counter\ndef count_orders(orders):\n    return dict(Counter(orders))');
  await ok('py-6', 'cash = lambda sales: sum(s for s in sales if s > 0)');
  await ok('py-3', 'print(item, "costs", "RM" + str(price))');
  await no('py-2', 'print(75)', /126/);
  await no('py-4', 'def total(price, qty):\n    price * qty', /return/);
  await no('py-1', 'print("hi"', /SyntaxError on line 1/);
  await no('py-1', 'x = 1\nprint(y)', /NameError on line 2/);
  await no('py-1', 'import sys\nsys.exit()', /SystemExit/);
  await no('py-1', 'while True: print("a" * 1000)', /Too much/);
  await no('py-1', 'import js\njs.fetch("x")', /Error/);
  await ok('py-1', "print('Selamat datang!')"); // still healthy after all that
  await ok('js-5', 'const cheap = (menu, max) => { const out = []; for (const { name, price } of menu) if (price <= max) out.push(name); return out; }');
  await ok('js-9', 'function winner(v) { return [...new Set(v)].sort((a, b) => v.filter(x => x === b).length - v.filter(x => x === a).length)[0]; } // done');
  await ok('js-12', 'const unpack = b => b.flat(Infinity).reduce((a, x) => a + x, 0)');
  await no('js-7', 'function restock(item, n) { item.stock += n; return item; }', /stock: 1/);
  await no('js-3', 'function isOpen(hour) { hour > 8 }', /return/);
  await no('js-1', 'console.log("a"', /SyntaxError/);
  await no('js-1', 'let a = 1;\nnope();', /line 2/);
  await no('js-1', 'while (true) console.log("aaaaaaaaaaaaaaaaaaaa")', /Too much/);
  await ok('lua-5', 'function hearts(n) return ("v"):rep(n) end');
  await ok('lua-4', 'hurt = function(hp, d) return math.max(0, hp - d) end');
  await no('lua-12', 'function top(p, n) table.sort(p, function(a, b) return a.score > b.score end) local o = {} for i = 1, math.min(n, #p) do o[i] = p[i].name end return o end', /"A"/);
  await no('lua-3', 'function reward(c) c = c * 2 end', /return/);
  await no('lua-1', 'x = = 1', /line 1/);
  await no('lua-1', 'local x = nil\nprint(x.y)', /line 2/);
  await no('lua-1', 'while true do print("aaaaaaaaaa") end', /Too much/);
  await no('lua-2', 'print("Adam has 50 points")', /Mei/);
});

test('TypeScript, C and Regex: other correct answers pass, lazy ones do not', async () => {
  const go = async (id, c) => jobById[id].skill === 'regex' ? runRegex(jobById[id], c, true) : grade(jobById[id], c), ok = async (id, c) => { const r = await go(id, c); assert.ok(r.ok, r.err ?? r.why); }, no = async (id, c, re) => { const r = await go(id, c); assert.equal(r.ok, false); assert.match(r.err ?? r.why, re); };
  await ok('ts-2', 'const addTax = (price: number) => price * 1.1;');
  await no('ts-2', 'function addTax(price: any) { return price * 1.1; }', /type error/);
  await no('ts-2', 'function addTax(price) { return price * 1.1; }', /line 1.*any/s);
  await no('ts-8', 'function first(list: any[]): any { return list[0]; }', /type error/);
  await ok('ts-4', 'type Dish = { name: string, price: number };\nconst label = ({ name, price }: Dish) => name + " RM" + price;');
  await no('ts-12', 'class Safe { wrong = 0; constructor(public pin: number) {} open(p: number) { return p === this.pin; } }', /false|type error/);
  await ok('c-3', 'int boxes(int eggs) { return (eggs + 9) / 10; }');
  await ok('c-1', '#include <stdio.h>\nint main(void) { puts("Tasik OK"); }');
  await no('c-1', '#include <stdio.h>\nint main() {\n  printf("Tasik OK\\n")\n}', /Line \d.*;/);
  await no('c-3', 'int boxes(int eggs) {\n  eggs / 10;\n}', /never returns/);
  await no('c-5', 'int heaviest(int fish[], int n) { int b = 0; for (int i = 0; i < n; i++) if (fish[i] > b) b = fish[i]; return b; }', /-2/);
  await no('c-1', '#include <stdio.h>\nint main() { while (1) printf("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"); }', /Too much/);
  await ok('re-2', '[0-9]+'); await ok('re-6', '/colou?r/'); await ok('re-3', '(?:teh|kopi)'); await ok('re-10', '(\\d+)-(\\d\\d)-(\\d\\d)');
  await no('re-2', '\\d', /lines are right/); await no('re-5', ' cat|^cat', /lines|new line/); await no('re-9', '".*"', /lines are right/);
  assert.throws(() => runRegex(jobById['re-1'], '(', true), /cannot be read/);
});

test('HTML and CSS: other correct pages pass, careless ones do not', () => {
  const ok = (id, c) => assert.ok(page(id, c).every(Boolean), id + page(id, c)), no = (id, c) => assert.ok(page(id, c).includes(false), id);
  ok('web-1', '<!doctype html><html><body><h1> Kedai Mei </h1><div><p>Hi there</p></div></body></html>');
  ok('web-4', '<h1 style="color:#c00">A</h1><p>B</p><style>html{background:#ffe066}</style>');
  ok('web-7', '<form><label>Email <input type=email required></label><input type=submit value=Go></form>');
  ok('web-8', jobById['web-8'].solution.replace('display: flex', 'display: grid; grid-template-columns: 1fr 1fr 1fr'));
  no('web-5', jobById['web-5'].solution.replace('.sale {', 'li {'));
  no('web-3', '<a href="menu.html">See the menu</a><img src="shop.png">');
  no('web-6', '<button style="padding:12px;border-radius:4px;border:none;background:rgb(240,240,240)">Order now</button>');
  no('web-9', '<div>Everything</div>');
  no('web-1', '');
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

for (const [id, p] of Object.entries(projects)) test(`team project ${id}: every part can be done, and together they work`, async () => {
  assert.equal(p.parts.length, 8); assert.equal(p.parts.filter(x => x.step === 1).length, 4); const codes = {};
  for (const raw of p.parts) {
    const j = ready(partOf(id, raw.id), codes), grade = async code => {
      if (j.skill === 'sql') return checkSql(SQL, j, sqlSets, code); if (j.skill === 'regex') return runRegex(j, code, true);
      if (j.skill === 'web') return { ok: webGoals(j, new JSDOM(wrap(code)).window).every(Boolean) };
      if (call[j.skill]) return checkCode(call[j.skill], j, (j.before ?? '') + code);
      const m = newMachine(j); for (const c of code) assert.equal(run(m, c).code, 0, c); return { ok: goalsDone(j, m).every(Boolean) };
    };
    const r = await grade(j.solution); assert.ok(r.ok, `${id} ${raw.id}: ${r.err ?? r.why ?? 'goals'}`);
    let empty; try { empty = await grade(Array.isArray(j.solution) ? [] : j.start); } catch { empty = { ok: false }; } assert.ok(!empty.ok, `${id} ${raw.id} is not finished at the start`);
    for (const k of ['title', 'brief', 'learn', 'example', 'hint']) assert.ok(j[k], `${raw.id} ${k}`); codes[raw.id] = [j.solution].flat().join('\n');
  }
  const made = p.finish(codes);
  if (p.show === 'python') { const r = await grade({ skill: 'python', runs: [{ given: {}, out: '' }] }, made); assert.equal(r.err, undefined); assert.match((await call.python(made, {}, [])).out ?? '', /12 people, 2 tables, RM216/); return; }
  const w = new JSDOM(made, { runScripts: 'dangerously' }).window, d = w.document;
  if (id === 'kopitiam') { d.querySelector('#qty').value = 2; d.querySelector('form button').click(); assert.match(d.querySelector('#sum').textContent, /RM \d+\.00/); }
  else assert.ok(d.querySelector('#chart').children.length >= 3 && d.querySelectorAll('#lines tr').length === 4);
});
