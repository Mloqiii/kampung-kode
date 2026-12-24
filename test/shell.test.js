import test from 'node:test';
import assert from 'node:assert/strict';
import { makeMachine, run } from '../src/engines/shell.js';
import { headId, repoAt, treeOf } from '../src/engines/git.js';
const box = files => { const m = makeMachine({ files }); return { m, $: c => run(m, c).out }; };

test('quotes, variables, globs, pipes and redirects behave like bash', () => {
  const { m, $ } = box({ 'a.txt': 'b\na\nb\n', 'b.txt': 'x\n', '.hidden': '' });
  assert.equal($('echo "$USER is" \'$HOME\' a*'), 'player is $HOME a.txt\n');
  assert.equal($("echo '*.txt' *.txt"), '*.txt a.txt b.txt\n');
  assert.equal($('sort a.txt | uniq -c | sort -nr | head -1'), '      2 b\n');
  assert.equal($('cat nope.txt 2> err.txt; cat err.txt'), 'cat: nope.txt: No such file or directory\n');
  assert.equal($('false && echo no || echo yes'), 'yes\n');
  assert.equal($('echo {1..3} x{a,b}'), '1 2 3 xa xb\n');
  assert.match($('nosuch'), /command not found/); assert.equal(m.code, 127);
  assert.match($('cat < '), /needs a file name/);
  assert.match($('echo $(ls)'), /not available/);
  assert.match($('rm -rf /'), /refusing/);
  assert.equal($('ls'), 'a.txt  b.txt  err.txt\n');
  assert.equal($("sed -n '2p' a.txt; sed 's/b/[&]/;1d' a.txt"), 'a\na\n[b]\n');
  assert.equal($('grep -c b a.txt; grep -E "a|x" [ab].txt'), '2\na.txt:a\nb.txt:x\n');
  assert.equal($("echo 'a b' | tr ' a-z' '_A-Z'"), 'A_B\n');
  assert.match($('chmod 000 a.txt; cat a.txt'), /Permission denied/);
  $('echo ./loop.sh > loop.sh; chmod +x loop.sh'); assert.match($('./loop.sh'), /too many times/);
  assert.match($('constructor'), /not found/);
});

test('git protects work, and refuses unsafe steps', () => {
  const { m, $ } = box({ 'p/f.txt': '1\n2\n3\n4\n5\n' });
  $('cd p; git init; git add .; git commit -m one');
  const r = repoAt(m);
  $('git switch -c b; sed -i "s/1/ONE/" f.txt; git commit -am b; git switch main; sed -i "s/5/FIVE/" f.txt');
  assert.match($('git switch b'), /would be lost/);
  assert.match($('git merge b'), /unsaved|would be lost/);
  $('git commit -am m'); assert.match($('git merge b'), /Merge made/);
  assert.equal(treeOf(r, headId(r))['f.txt'], 'ONE\n2\n3\n4\nFIVE\n');
  $('echo x >> f.txt; echo new > n.txt; git stash'); assert.ok(!m.fs['/home/player/p/f.txt'].data.includes('x')); assert.ok(m.fs['/home/player/p/n.txt']);
  $('git stash pop'); assert.ok(m.fs['/home/player/p/f.txt'].data.endsWith('x\n'));
  assert.match($('git status -s'), / M f.txt\n\?\? n.txt/);
  $('git reset --hard'); $('git switch -c c; echo A > n.txt; git add .; git commit -m c; git switch main'); assert.ok(!m.fs['/home/player/p/n.txt']);
  $('echo B > n.txt; git add .; git commit -m d'); assert.match($('git merge c'), /CONFLICT/); assert.match($('git switch c'), /finish the merge/);
  $('git merge --abort'); assert.match($('git status'), /working tree clean/); assert.equal(m.fs['/home/player/p/n.txt'].data, 'B\n');
  assert.match($('git rebase c'), /conflict/); assert.match($('git status'), /clean/);
  assert.match($('git frobnicate'), /not a git command/);
});


test('push is refused when the server has newer work, then works after pull', () => {
  const m = makeMachine({ cwd: 'two', dirs: ['/srv/x'], hosts: { u: '/srv/x' }, setup: ['cd /srv/x', 'git init', 'echo 1 > a', 'git add .', 'git commit -m 1', 'cd ~', 'git clone u one', 'git clone u two', 'cd one', 'echo 2 > b', 'git add .', 'git commit -m 2', 'git push', 'cd ../two', 'echo 3 > c', 'git add .', 'git commit -m 3'] });
  assert.match(run(m, 'git push').out, /pull first/);
  assert.match(run(m, 'git pull').out, /Merge made/); assert.match(run(m, 'git push').out, /main -> main/);
  assert.deepEqual(Object.keys(treeOf(m.repos['/srv/x'], m.repos['/srv/x'].branches.main)).sort(), ['a', 'b', 'c']);
});
