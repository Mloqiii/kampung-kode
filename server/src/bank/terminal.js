// Git and Linux scenarios. The server plays the player's commands again on its own practice machine, so a made-up result does not help.
import { ancestors, headId, isClean, repoAt, treeOf } from '../../../src/engines/git.js';
import { isDir, isFile, makeMachine, run, writeFile } from '../../../src/engines/shell.js';
import { food, names, towns } from './dice.js';

const H = '/home/player/', repo = m => repoAt(m, H + 'shop'), data = (m, p) => m.fs[H + p]?.data, lines = s => (s ?? '').trim().split('\n').map(x => x.trim()).filter(Boolean), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const log = r => r ? ancestors(r, headId(r)) : [], main = r => treeOf(r, r.branches.main), begin = ['cd shop', 'git init'], save = m => ['git add .', `git commit -m "${m}"`], file = r => r.pick(['menu', 'prices', 'staff', 'orders', 'poster', 'tables']) + '.txt';
const slug = s => s.toLowerCase().replace(/ /g, '-');

export const git = {
  two(r) {
    const [a, b, c] = r.some(['menu', 'prices', 'staff', 'orders', 'poster', 'tables'], 3).map(x => x + '.txt');
    return { title: 'Only the finished files', client: 'Jo', brief: `Start a Git repository in this folder. Commit ${a} and ${b} together in one commit. ${c} is not finished, so leave it out.`, machine: { files: { [`shop/${a}`]: 'ready\n', [`shop/${b}`]: 'ready\n', [`shop/${c}`]: 'not ready\n' }, cwd: 'shop' },
      goals: [['A repository here', m => !!repo(m)], [`${a} and ${b} in one commit`, m => log(repo(m)).some(x => x.tree[a] && x.tree[b] && !x.parents.length)], [`${c} is in no commit`, m => log(repo(m)).length > 0 && log(repo(m)).every(x => !x.tree[c])]], solution: ['git init', `git add ${a} ${b}`, 'git commit -m "Add finished files"'] };
  },
  branch(r) {
    const name = slug(r.pick(food)), f = `${name}.txt`;
    return { title: 'Try it on a branch', client: 'Kak Priya', brief: `Make a branch called ${name}. On that branch, make a file ${f} (any text) and commit it. Then go back to main and merge the branch.`, machine: { files: { 'shop/menu.txt': 'Kopi 1.90\n' }, setup: [...begin, ...save('Start')], cwd: 'shop' },
      goals: [[`A branch called ${name}`, m => !!repo(m)?.branches[name]], [`${f} is committed on ${name}`, m => !!treeOf(repo(m), repo(m).branches[name])[f]], [`main has ${f} too`, m => repo(m).head.branch === 'main' && !!main(repo(m))[f]]], solution: [`git switch -c ${name}`, `echo hello > ${f}`, `git add ${f}`, `git commit -m "Add ${name}"`, 'git switch main', `git merge ${name}`] };
  },
  secret(r) {
    const s = r.pick(['keys.env', 'password.txt', 'secret.env', 'bank.txt']), f = file(r);
    return { title: 'Keep it secret', client: 'Mei', brief: `${s} must never go into Git. Make Git ignore it with a .gitignore file. Then commit everything else, so that git status is clean.`, machine: { files: { [`shop/${s}`]: 'very secret\n', [`shop/${f}`]: 'hello\n' }, setup: begin, cwd: 'shop' },
      goals: [[`.gitignore names ${s}`, m => lines(data(m, 'shop/.gitignore')).includes(s)], [`${f} and .gitignore are committed`, m => { const t = treeOf(repo(m), headId(repo(m))); return !!t[f] && !!t['.gitignore']; }], [`${s} is in no commit`, m => log(repo(m)).length > 0 && log(repo(m)).every(x => !x.tree[s])], ['git status is clean', m => log(repo(m)).length > 0 && isClean(m, repo(m))]], solution: [`echo ${s} > .gitignore`, 'git add .', 'git commit -m "Ignore the secret"'] };
  },
  undo(r) {
    const [a, b] = r.some(['menu.txt', 'prices.txt', 'staff.txt', 'tables.txt'], 2), good = `${r.pick(food)} ${r.int(2, 9)}.50\n`;
    return { title: 'Oyen walked on the keyboard', client: 'Oyen the cat', brief: `The cat changed ${a}. Bring back the version from the last commit. I changed ${b} myself, so commit that change.`, machine: { files: { [`shop/${a}`]: good, [`shop/${b}`]: 'old\n' }, setup: [...begin, ...save('Good version'), `echo asdfgh > ${a}`, `echo new > ${b}`], cwd: 'shop' },
      goals: [[`${a} is as it was`, m => data(m, 'shop/' + a) === good], [`The new ${b} is committed`, m => log(repo(m)).length > 1 && data(m, 'shop/' + b) === 'new\n' && isClean(m, repo(m))], ['No commit has the cat’s text', m => { const t = log(repo(m)).map(x => x.tree[a]); return new Set(t.map(x => JSON.stringify(x))).size === 1; }]], solution: [`git restore ${a}`, `git add ${b}`, `git commit -m "Update ${b}"`] };
  },
  release(r) {
    const v = `v${r.int(1, 4)}.${r.int(0, 9)}`, name = slug(r.pick(towns)) + '-shop';
    return { title: 'Release day', client: 'Uncle Lim', brief: `The branch ${name} is finished. Merge it into main, put the tag ${v} on the result, and delete the branch.`, machine: { files: { 'shop/menu.txt': 'Teh 2.20\n' }, setup: [...begin, ...save('Start'), `git switch -c ${name}`, 'echo open > shop.txt', ...save('New shop'), 'git switch main'], cwd: 'shop' },
      goals: [['The work is on main', m => !!main(repo(m))['shop.txt']], [`Tag ${v} is on the newest commit of main`, m => { const t = repo(m).tags[v]; return !!t && (t.id ?? t) === repo(m).branches.main && !!main(repo(m))['shop.txt']; }], [`The branch ${name} is gone`, m => !repo(m).branches[name]]], solution: [`git merge ${name}`, `git tag ${v}`, `git branch -d ${name}`] };
  },
};

export const linux = {
  errors(r) {
    const word = r.pick(['ERROR', 'WARN', 'PAID']), others = ['ERROR', 'WARN', 'PAID', 'INFO'], rows = Array.from({ length: 24 }, (_, i) => `${r.pick(others)} order ${100 + i}`), n = () => rows.filter(x => x.startsWith(word)).length; rows.push(`${word} last one`);
    return { title: 'Count the trouble', client: 'Abang Din', brief: `Count the lines with ${word} in shop.log. Write the number into a file called count.txt.`, machine: { files: { 'shop.log': rows.join('\n') + '\n' } }, goals: [['count.txt has the right number', m => (data(m, 'count.txt') ?? '').trim() === String(n())], ['shop.log is still there', m => data(m, 'shop.log') === rows.join('\n') + '\n']], solution: [`grep -c ${word} shop.log > count.txt`] };
  },
  tidy(r) {
    const ext = r.pick(['jpg', 'csv', 'mp3']), dir = r.pick(['photos', 'archive', 'finished']), mine = r.some(['a', 'cat', 'june', 'shop', 'old', 'lake'], 4).map(x => `${x}.${ext}`), rest = ['notes.txt', 'todo.txt'];
    return { title: 'A messy folder', client: 'Kak Priya', brief: `Make a folder called ${dir} and move every .${ext} file into it. Leave the other files where they are.`, machine: { files: Object.fromEntries([...mine, ...rest].map(f => [f, f + '\n'])) },
      goals: [[`All .${ext} files are in ${dir}`, m => mine.every(f => data(m, `${dir}/${f}`) === f + '\n')], [`No .${ext} file is left outside`, m => mine.every(f => !isFile(m, H + f))], ['The other files did not move', m => rest.every(f => isFile(m, H + f)) && isDir(m, H + dir)]], solution: [`mkdir ${dir}`, `mv *.${ext} ${dir}`] };
  },
  guests(r) {
    const who = r.some(names, 5).map(x => x.split(' ')[0]), rows = r.mix([...who, ...r.some(who, 3), who[0]]), want = [...new Set(who)].sort();
    return { title: 'The guest list', client: 'Mei', brief: 'guests.txt has some names more than once. Make a file list.txt with every name only once, from A to Z.', machine: { files: { 'guests.txt': rows.join('\n') + '\n' } }, goals: [['list.txt has every name once, in order', m => same(lines(data(m, 'list.txt')), want)], ['guests.txt did not change', m => same(lines(data(m, 'guests.txt')), rows)]], solution: ['sort guests.txt | uniq > list.txt'] };
  },
  column(r) {
    const rows = r.some(names, 6).map(n => `${n.split(' ')[0]},${r.pick(towns)},${r.int(20, 60)}`), k = r.int(1, 3), what = ['names', 'towns', 'ages'][k - 1];
    return { title: 'One column, please', client: 'Uncle Lim', brief: `people.csv has a name, a town and an age on every line, with commas between them. Write only the ${what} into ${what}.txt, in the same order.`, machine: { files: { 'people.csv': rows.join('\n') + '\n' } }, goals: [[`${what}.txt has only the ${what}`, m => same(lines(data(m, `${what}.txt`)), rows.map(x => x.split(',')[k - 1]))]], solution: [`cut -d , -f ${k} people.csv > ${what}.txt`] };
  },
  clean(r) {
    const ext = r.pick(['tmp', 'bak', 'log']), bad = ['shop/a', 'shop/old/b', 'shop/old/deep/c'].map(x => `${x}.${ext}`), good = ['shop/menu.txt', 'shop/old/list.txt'];
    return { title: 'Hidden rubbish', client: 'Abang Din', brief: `Delete every .${ext} file inside shop, also the ones in its folders. Do not delete anything else.`, machine: { files: Object.fromEntries([...bad, ...good].map(f => [f, 'x\n'])) }, goals: [[`No .${ext} file is left`, m => !Object.keys(m.fs).some(p => p.endsWith('.' + ext))], ['Everything else is still there', m => good.every(f => isFile(m, H + f))]], solution: [`rm ${bad.join(' ')}`] };
  },
  script(r) {
    const s = r.pick(['open', 'backup', 'hello']) + '.sh', d = r.pick(['tools', 'scripts']);
    return { title: 'Ready to run', client: 'Jo', brief: `Copy ${s} into a new folder called ${d}. Keep the first one too. Then make the copy executable for its owner, so that it can run.`, machine: { files: { [s]: 'echo Kedai buka\n' } }, goals: [[`${d}/${s} is a copy`, m => data(m, `${d}/${s}`) === 'echo Kedai buka\n'], [`${s} is still here`, m => isFile(m, H + s)], ['The copy can run', m => !!(m.fs[`${H}${d}/${s}`]?.mode & 0o100)]], solution: [`mkdir ${d}`, `cp ${s} ${d}`, `chmod +x ${d}/${s}`] };
  },
};

export function terminal(skill, id, r) {
  const { goals, solution, machine, ...text } = (skill === 'git' ? git : linux)[id](r);
  return {
    show: { ...text, machine, goals: goals.map(g => g[0]) }, solution: solution.join('\n'),
    check(a) { // `a` is everything that was typed: a line, or a file that was changed in the small editor
      if (!Array.isArray(a) || a.length > 300) return { ok: false };
      const m = makeMachine(structuredClone(machine));
      for (const x of a) { if (typeof x === 'string') run(m, x.slice(0, 2000)); else if (typeof x?.path === 'string' && typeof x.data === 'string') writeFile(m, x.path, x.data.slice(0, 20000)); else return { ok: false }; }
      const done = goals.map(([, test]) => { try { return !!test(m); } catch { return false; } });
      return { ok: done.every(Boolean), goals: done, why: 'Not everything on the list is done yet.' };
    },
  };
}
