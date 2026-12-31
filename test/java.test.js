// Java jobs, checked with the real compiler. In their own file, so they run at the same time as the other jobs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { jobs, jobById } from '../src/jobs/index.js';
import { checkCode } from '../src/engines/check.js';
import { java } from './real-java.js';

const grade = (job, code) => checkCode(java, job, code);
for (const j of jobs.filter(j => j.skill === 'java')) test(`${j.id} ${j.title}: sample answer passes, doing nothing fails`, async () => {
  const r = await grade(j, j.solution); assert.ok(r.ok, r.err ?? r.why);
  assert.equal((await grade(j, j.start)).ok, false);
  assert.equal((await grade({ skill: 'java', runs: [{ given: {}, out: '' }] }, j.example)).err, undefined, 'example runs');
});

test('Java: other correct answers pass, mistakes are explained with their line', async () => {
  const ok = async (id, c) => { const r = await grade(jobById[id], c); assert.ok(r.ok, r.err ?? r.why); }, no = async (id, c, re) => { const r = await grade(jobById[id], c); assert.equal(r.ok, false); assert.match(r.err ?? r.why, re); };
  const m = s => `public class Main {\n${s}\n}`, run = s => m(`public static void main(String[] args) {\n${s}\n}`);
  await ok('java-4', 'import java.util.stream.*;\n' + m('static int total(int[] s) { return IntStream.of(s).sum(); }'));
  await ok('java-8', m('static java.util.TreeMap<String, Integer> count(String[] o) { var t = new java.util.TreeMap<String, Integer>(); for (var x : o) t.merge(x, 1, Integer::sum); return t; }'));
  await ok('java-1', 'class Main { public static void main(String... a) { System.out.print("Selamat " + "datang"); } }');
  await ok('java-9', jobById['java-9'].solution + '\n' + run('System.out.println(new Wallet(3).getMoney());'));
  await no('java-1', run('System.out.println("Hi")'), /Line 3: ';' expected/);
  await no('java-1', run('int x = "a";'), /Line 3: incompatible types: String/);
  await no('java-1', run('int[] a = {1};\nSystem.out.println(a[1]);'), /Line 4: ArrayIndexOutOfBounds/);
  await no('java-1', run('String s = null;\nSystem.out.println(s.length());'), /Line 4: NullPointer/);
  await no('java-1', run('System.out.println(1 / (args.length));'), /Line 3: ArithmeticException/);
  await no('java-1', m('static int f(int n) { return f(n + 1) + 1; }\npublic static void main(String[] a) { System.out.println(f(0)); }'), /Line 2: StackOverflow/);
  await no('java-1', run('while (true) System.out.println("aaaaaaaa");'), /Too much/);
  await no('java-2', run('System.out.println("Aisyah pays RM12");'), /Jo/);
  await no('java-2', 'class Shop {}', /public class Main/);
  await no('java-3', m('static boolean open(int h) { return true; }'), /isOpen\(8\)[\s\S]*cannot find symbol/);
  await no('java-6', jobById['java-6'].start, /should give true/);
});
