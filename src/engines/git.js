// Simulated Git: real commits, branches, staging, merging, rebasing and remotes, kept in plain objects.
import { base, fail, Fail, globRe, isDir, isFile, mkdirp, parent, remove, resolve, tree, writeFile } from './shell.js';

const HELP = `The usual Git commands work here:
  start      init, clone, config
  save       status, add, commit, diff, log, show
  undo       restore, reset, revert, rm
  branches   branch, switch, checkout, merge, rebase, cherry-pick, stash, tag
  share      remote, fetch, pull, push`;

export function git(m, args) {
  args = [...args];
  if (args[0] === '-C') { args.shift(); const was = m.cwd; m.cwd = resolve(m, args.shift() ?? '.'); try { return git(m, args); } finally { m.cwd = was; } }
  const name = args.shift();
  if (!name || name === 'help' || name === '--help') return { out: HELP + '\n' };
  if (name === '--version' || name === 'version') return { out: 'git version 2.50.0 (practice)\n' };
  if (!Object.hasOwn(cmds, name)) fail(`git: '${name}' is not a git command here. See 'git help'.`);
  const r = ['init', 'clone', 'config'].includes(name) ? null : repoAt(m) ?? fail('fatal: not a git repository (or any of the parent directories): .git', 128);
  const out = cmds[name](m, args, r);
  return typeof out === 'string' ? { out: out && !out.endsWith('\n') ? out + '\n' : out } : out ?? {};
}

/* ---------- helpers, also used by the job checks ---------- */

export function repoAt(m, p = m.cwd) {
  for (;; p = parent(p)) {
    if (m.repos[p] && isDir(m, p === '/' ? '/.git' : p + '/.git')) return m.repos[p];
    if (p === '/') return null;
  }
}
const newRepo = root => ({ root, head: { branch: 'main' }, branches: {}, tracking: {}, upstream: {}, remotes: {}, commits: {}, tags: {}, index: {}, stash: [], merging: null, conflicts: [], config: {} });
export const headId = r => r.head.branch ? r.branches[r.head.branch] ?? null : r.head.id;
export const treeOf = (r, id) => id ? r.commits[id].tree : {};
export function ancestors(r, id) { // newest first, includes id
  const seen = new Set(), todo = id ? [id] : [];
  while (todo.length) { const x = todo.pop(); if (!seen.has(x)) { seen.add(x); todo.push(...r.commits[x].parents); } }
  return [...seen].map(x => r.commits[x]).sort((a, b) => b.t - a.t);
}
const isAnc = (r, a, b) => ancestors(r, b).some(c => c.id === a);
const mergeBase = (r, a, b) => { const A = new Set(ancestors(r, a).map(c => c.id)); return ancestors(r, b).find(c => A.has(c.id))?.id ?? null; };
const same = (a, b) => { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => a[x] === b[x]); };

function hash(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909);
  return (a >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}
function commit(m, r, msg, tr, parents) {
  const t = m.clock = (m.clock ?? 0) + 1, id = hash(JSON.stringify([msg, tr, parents, t, r.root]));
  r.commits[id] = { id, msg, tree: { ...tr }, parents: parents.filter(Boolean), t };
  return id;
}
const moveHead = (r, id) => { if (r.head.branch) r.branches[r.head.branch] = id; else r.head.id = id; };
const where = r => r.head.branch ?? 'detached HEAD ' + r.head.id;
const title = c => c.msg.split('\n')[0];

function ignored(m, r) {
  const rules = (m.fs[r.root + '/.gitignore']?.data ?? '').split('\n').map(x => x.trim()).filter(x => x && x[0] !== '#');
  return rel => {
    let hit = false;
    for (let rule of rules) {
      const not = rule[0] === '!'; if (not) rule = rule.slice(1);
      const dirOnly = rule.endsWith('/'), anchored = rule.replace(/\/$/, '').includes('/');
      const re = globRe(rule.replace(/^\/|\/$/g, '')), parts = rel.split('/');
      const match = parts.some((_, i) => (!dirOnly || i < parts.length - 1) && re.test(anchored ? parts.slice(0, i + 1).join('/') : parts[i]));
      if (match) hit = !not;
    }
    return hit;
  };
}
export function workTree(m, r) {
  const skip = ignored(m, r), out = {}, n = r.root === '/' ? 1 : r.root.length + 1;
  for (const p of tree(m, r.root)) {
    const rel = p.slice(n);
    if (isFile(m, p) && !rel.startsWith('.git/') && (rel in r.index || !skip(rel))) out[rel] = m.fs[p].data;
  }
  return out;
}
export function status(m, r) {
  const H = treeOf(r, headId(r)), W = workTree(m, r), I = r.index;
  const diff = (a, b, fresh) => [...new Set([...Object.keys(a), ...Object.keys(b)])].sort().filter(f => a[f] !== b[f] && !r.conflicts.includes(f))
    .map(f => ({ f, k: !(f in b) ? 'deleted' : !(f in a) ? 'new file' : 'modified' })).filter(x => fresh || x.k !== 'new file');
  return { staged: diff(H, I, true), unstaged: diff(I, W, false), untracked: Object.keys(W).filter(f => !(f in I) && !r.conflicts.includes(f)).sort() };
}
export const isClean = (m, r) => { const s = status(m, r); return !s.staged.length && !s.unstaged.length && !r.conflicts.length; };

function setTree(m, r, to) { // make the files and staging area match a saved version
  const now = { ...r.index };
  for (const f of Object.keys(now)) if (!(f in to)) { remove(m, r.root + '/' + f); tidy(m, r, f); }
  for (const [f, d] of Object.entries(to)) if (m.fs[r.root + '/' + f]?.data !== d) writeFile(m, r.root + '/' + f, d);
  r.index = { ...to }; r.conflicts = [];
}
function tidy(m, r, f) { for (let d = parent(r.root + '/' + f); d !== r.root && d.startsWith(r.root + '/') && !tree(m, d).length; d = parent(d)) { if (d === m.cwd) break; delete m.fs[d]; } }
function safeToSwitch(m, r, to, what) {
  const H = treeOf(r, headId(r)), s = status(m, r);
  const bad = [...s.staged, ...s.unstaged].map(x => x.f).concat(s.untracked).filter(f => H[f] !== to[f]);
  if (bad.length) fail(`error: Your changes to these files would be lost by ${what}:\n${[...new Set(bad)].map(f => '\t' + f).join('\n')}\nPlease commit your changes or stash them first.`);
}
function go(m, r, id, what) { // like checkout: move files to a commit, keep unrelated edits
  const from = treeOf(r, headId(r)), to = treeOf(r, id);
  safeToSwitch(m, r, to, what);
  const keep = { ...r.index }, W = workTree(m, r);
  setTree(m, r, to);
  for (const f of new Set([...Object.keys(keep), ...Object.keys(W)])) if (from[f] === to[f]) {
    if (keep[f] !== from[f]) { if (f in keep) r.index[f] = keep[f]; else delete r.index[f]; }
    if (f in W) writeFile(m, r.root + '/' + f, W[f]); else if (f in from) remove(m, r.root + '/' + f);
  }
}
const mustBeClean = (m, r, what) => { if (r.merging) fail('fatal: You have not finished your merge. Commit it, or use git merge --abort.', 128); if (!isClean(m, r)) fail(`error: cannot ${what}: You have unsaved changes. Commit or stash them first.`); };

export function rev(r, s) {
  const x = /^(.*?)((?:[~^]\d*)*)$/.exec(s);
  let id = x[1] === 'HEAD' || x[1] === '@' ? headId(r) : r.branches[x[1]] ?? r.tracking[x[1]] ?? r.tags[x[1]];
  if (!id && /^[0-9a-f]{4,40}$/.test(x[1])) id = Object.keys(r.commits).find(c => c.startsWith(x[1]) || x[1].startsWith(c));
  if (!id) fail(`fatal: '${s}' is not a commit or branch I can find`, 128);
  for (const [, k, n] of x[2].matchAll(/([~^])(\d*)/g)) {
    if (k === '^') id = r.commits[id].parents[(n || 1) - 1];
    else for (let i = 0; i < (n || 1) && id; i++) id = r.commits[id].parents[0];
    if (!id) fail(`fatal: '${s}' goes back further than the history`, 128);
  }
  return id;
}

// Turns path arguments into file names tracked or present in the repo.
function files(m, r, paths, pool) {
  const out = new Set();
  for (const p of paths) {
    const full = resolve(m, p), rel = full === r.root ? '' : full.slice(r.root.length + 1);
    const re = /[*?]/.test(p) ? globRe(rel) : null;
    const hit = pool.filter(f => rel === '' || f === rel || f.startsWith(rel + '/') || re?.test(f));
    if (!hit.length && rel !== '') fail(`fatal: pathspec '${p}' did not match any files`, 128);
    hit.forEach(f => out.add(f));
  }
  return [...out];
}

/* ---------- comparing and combining text ---------- */

const split = s => s ? s.replace(/\n$/, '').split('\n') : [];
function hunk(a, b) { // the one changed region between two versions
  let s = 0, e = 0;
  while (s < a.length && s < b.length && a[s] === b[s]) s++;
  while (e < a.length - s && e < b.length - s && a.at(-1 - e) === b.at(-1 - e)) e++;
  return { s, e: a.length - e, new: b.slice(s, b.length - e) };
}
// shortcut: each side is treated as one changed region, fine for these short files; use a full diff3 if files grow
function merge3(base, ours, theirs, label) {
  if (ours === theirs || theirs === base) return { data: ours };
  if (ours === base) return { data: theirs };
  if (base !== undefined && ours !== undefined && theirs !== undefined) {
    const b = split(base), o = split(ours), t = split(theirs), x = hunk(b, o), y = hunk(b, t);
    const [p, q] = x.s <= y.s ? [x, y] : [y, x];
    if (p.e < q.s) return { data: [...b.slice(0, p.s), ...p.new, ...b.slice(p.e, q.s), ...q.new, ...b.slice(q.e)].join('\n') + '\n' };
    const s = Math.min(x.s, y.s), e = Math.max(x.e, y.e);
    const side = h => [...b.slice(s, h.s), ...h.new, ...b.slice(h.e, e)];
    return { conflict: true, data: [...b.slice(0, s), '<<<<<<< HEAD', ...side(x), '=======', ...side(y), '>>>>>>> ' + label, ...b.slice(e)].join('\n') + '\n' };
  }
  return { conflict: true, data: `<<<<<<< HEAD\n${ours ?? ''}=======\n${theirs ?? ''}>>>>>>> ${label}\n` };
}
function mergeTrees(B, O, T, label) {
  const out = {}, conflicts = [];
  for (const f of new Set([...Object.keys(B), ...Object.keys(O), ...Object.keys(T)])) {
    const x = merge3(B[f], O[f], T[f], label);
    if (x.data !== undefined) out[f] = x.data;
    if (x.conflict) conflicts.push(f);
  }
  return { tree: out, conflicts };
}
function lineDiff(a, b) {
  const x = split(a), y = split(b), L = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = [];
  for (let i = 0, j = 0; i < x.length || j < y.length;) {
    if (i < x.length && j < y.length && x[i] === y[j]) { out.push(' ' + x[i]); i++; j++; }
    else if (i < x.length && (j === y.length || L[i + 1][j] >= L[i][j + 1])) out.push('-' + x[i++]);
    else out.push('+' + y[j++]);
  }
  return out;
}
const showDiff = (A, B, only) => [...new Set([...Object.keys(A), ...Object.keys(B)])].sort().filter(f => A[f] !== B[f] && (!only || only.includes(f)))
  .map(f => [`diff --git a/${f} b/${f}`, `--- ${f in A ? 'a/' + f : '/dev/null'}`, `+++ ${f in B ? 'b/' + f : '/dev/null'}`, ...lineDiff(A[f] ?? '', B[f] ?? '')].join('\n')).join('\n');

const names = (r, id) => {
  const n = [];
  if (headId(r) === id) n.push(r.head.branch ? 'HEAD -> ' + r.head.branch : 'HEAD');
  for (const [b, x] of Object.entries(r.tags)) if (x === id) n.push('tag: ' + b);
  for (const [b, x] of [...Object.entries(r.tracking), ...Object.entries(r.branches)]) if (x === id && b !== r.head.branch) n.push(b);
  return n.length ? ` (${n.join(', ')})` : '';
};
const remoteRepo = (m, r, name) => {
  const url = r.remotes[name] ?? fail(`fatal: '${name}' does not appear to be a git repository. Add it with: git remote add ${name} <url>`, 128);
  return m.repos[m.hosts[url] ?? resolve(m, url)] ?? fail(`fatal: repository '${url}' not found`, 128);
};
const take = (from, to, id) => { for (const c of ancestors(from, id)) to.commits[c.id] ??= structuredClone(c); };
function fetchAll(m, r, name = 'origin') {
  const o = remoteRepo(m, r, name), out = [];
  for (const [b, id] of Object.entries(o.branches)) {
    const k = `${name}/${b}`;
    if (r.tracking[k] === id) continue;
    out.push(`   ${r.tracking[k] ?? '[new branch]'}..${id}  ${b} -> ${k}`);
    take(o, r, id); r.tracking[k] = id;
  }
  return out.length ? `From ${r.remotes[name]}\n${out.join('\n')}` : '';
}
function doMerge(m, r, id, label, { noFf, msg } = {}) {
  const H = headId(r);
  if (!H) { go(m, r, id, 'merge'); moveHead(r, id); return 'Fast-forward'; }
  if (isAnc(r, id, H)) return 'Already up to date.';
  if (r.merging) fail('fatal: You have not finished your last merge. Commit it, or use git merge --abort.', 128);
  if (isAnc(r, H, id) && !noFf) { go(m, r, id, 'merge'); moveHead(r, id); return `Updating ${H}..${id}\nFast-forward`; }
  mustBeClean(m, r, 'merge');
  const x = mergeTrees(treeOf(r, mergeBase(r, H, id)), treeOf(r, H), treeOf(r, id), label);
  msg ??= `Merge branch '${label}'` + (r.head.branch && r.head.branch !== 'main' ? ` into ${r.head.branch}` : '');
  setTree(m, r, x.tree);
  if (x.conflicts.length) {
    r.merging = { id, msg }; r.conflicts = x.conflicts;
    for (const f of x.conflicts) { const old = treeOf(r, H)[f]; if (old === undefined) delete r.index[f]; else r.index[f] = old; }
    fail('', 1, x.conflicts.map(f => `CONFLICT (content): Merge conflict in ${f}`).join('\n') + `\nAutomatic merge failed; fix the file (nano ${x.conflicts[0]}), then git add and git commit.\n`);
  }
  moveHead(r, commit(m, r, msg, x.tree, [H, id]));
  return "Merge made by the 'ort' strategy.";
}
function replay(m, r, c, msg, B, T, verb) { // apply one commit's change on top of HEAD
  const x = mergeTrees(B, treeOf(r, headId(r)), T, c.id);
  if (x.conflicts.length) fail(`error: ${verb} hits a conflict in ${x.conflicts.join(', ')}. This practice Git put everything back as it was. Try git merge instead.`);
  if (same(x.tree, treeOf(r, headId(r)))) return null;
  const id = commit(m, r, msg, x.tree, [headId(r)]);
  setTree(m, r, x.tree); moveHead(r, id);
  return id;
}
const flag = (args, ...names) => { const i = args.findIndex(a => names.includes(a)); return i >= 0 && !!args.splice(i, 1); };
const value = (args, ...names) => {
  const i = args.findIndex(a => names.includes(a) || names.some(n => n.startsWith('--') && a.startsWith(n + '=')));
  if (i < 0) return undefined;
  if (args[i].includes('=') && args[i].startsWith('--')) return args.splice(i, 1)[0].split('=').slice(1).join('=');
  return args.splice(i, 2)[1] ?? fail(`error: ${names[0]} needs a value`);
};
const noFlags = args => { const bad = args.find(a => /^-./.test(a) && a !== '--'); if (bad) fail(`error: option '${bad}' is not available in this practice Git`, 129); };
const commitId = (r, s) => s ? rev(r, s) : headId(r) ?? fail('fatal: there are no commits yet', 128);

/* ---------- commands ---------- */

const cmds = {
  init(m, args) {
    const b = value(args, '-b', '--initial-branch'); flag(args, '-q'); noFlags(args);
    const root = resolve(m, args[0] ?? '.');
    if (m.repos[root] && isDir(m, root + '/.git')) return `Reinitialized existing Git repository in ${root}/.git/`;
    mkdirp(m, root + '/.git');
    m.repos[root] = newRepo(root);
    if (b) m.repos[root].head.branch = b;
    return `Initialized empty Git repository in ${root}/.git/`;
  },
  clone(m, args) {
    noFlags(args);
    const [url, to] = args;
    if (!url) fail('fatal: You must specify a repository to clone.', 129);
    const from = m.repos[m.hosts[url] ?? resolve(m, url)] ?? fail(`fatal: repository '${url}' not found`, 128);
    const name = to ?? base(url.replace(/\/$/, '')).replace(/\.git$/, ''), root = resolve(m, name);
    if (m.fs[root] && (!isDir(m, root) || tree(m, root).length)) fail(`fatal: destination path '${name}' already exists and is not an empty directory.`, 128);
    mkdirp(m, root + '/.git');
    const r = m.repos[root] = newRepo(root), b = from.branches.main ? 'main' : Object.keys(from.branches)[0] ?? 'main';
    r.remotes.origin = url; fetchAll(m, r); r.head.branch = b;
    if (from.branches[b]) { r.branches[b] = from.branches[b]; r.upstream[b] = 'origin/' + b; setTree(m, r, treeOf(r, r.branches[b])); }
    return `Cloning into '${name}'...\ndone.`;
  },
  config(m, args) {
    flag(args, '--global'); flag(args, '--local');
    if (flag(args, '--list', '-l')) return Object.entries(m.gitConfig).map(e => e.join('=')).join('\n');
    const [k, ...v] = args;
    if (!k) fail('usage: git config --global user.name "Your Name"', 129);
    if (v.length) m.gitConfig[k] = v.join(' '); else return m.gitConfig[k] ?? fail('', 1);
  },
  status(m, args, r) {
    const short = flag(args, '-s', '--short', '--porcelain'), s = status(m, r);
    const L = { 'new file': 'A', modified: 'M', deleted: 'D' };
    if (short) return [...s.staged.map(x => `${L[x.k]}  ${x.f}`), ...s.unstaged.map(x => ` ${L[x.k]} ${x.f}`), ...r.conflicts.map(f => `UU ${f}`), ...s.untracked.map(f => `?? ${f}`)].join('\n');
    const out = [r.head.branch ? `On branch ${r.head.branch}` : `HEAD detached at ${r.head.id}`], up = r.upstream[r.head.branch];
    if (up && r.tracking[up]) {
      const H = headId(r), a = ancestors(r, H).filter(c => !isAnc(r, c.id, r.tracking[up])).length, b = ancestors(r, r.tracking[up]).filter(c => !isAnc(r, c.id, H)).length;
      out.push(a && b ? `Your branch and '${up}' have diverged.` : a ? `Your branch is ahead of '${up}' by ${a} commit${a > 1 ? 's' : ''}. (use "git push")` : b ? `Your branch is behind '${up}' by ${b}. (use "git pull")` : `Your branch is up to date with '${up}'.`);
    }
    if (!headId(r)) out.push('\nNo commits yet');
    if (r.merging) out.push(r.conflicts.length ? '\nYou have unmerged files. (fix them, then "git add" and "git commit")' : '\nAll conflicts fixed. (use "git commit" to finish the merge)');
    if (s.staged.length) out.push('\nChanges to be committed:\n  (use "git restore --staged <file>" to unstage)', ...s.staged.map(x => `\t${x.k}:   ${x.f}`));
    if (r.conflicts.length) out.push('\nUnmerged paths:', ...r.conflicts.map(f => `\tboth modified:   ${f}`));
    if (s.unstaged.length) out.push('\nChanges not staged for commit:\n  (use "git add <file>" to stage, "git restore <file>" to discard)', ...s.unstaged.map(x => `\t${x.k}:   ${x.f}`));
    if (s.untracked.length) out.push('\nUntracked files:\n  (use "git add <file>" to include in the next commit)', ...s.untracked.map(f => `\t${f}`));
    if (!s.staged.length && !s.unstaged.length && !s.untracked.length && !r.conflicts.length && !r.merging) out.push('nothing to commit, working tree clean');
    return out.join('\n');
  },
  add(m, args, r) {
    const all = flag(args, '-A', '--all'), upd = flag(args, '-u'); noFlags(args);
    const paths = args.filter(a => a !== '--'), W = workTree(m, r);
    if (!all && !upd && !paths.length) fail('Nothing specified, nothing added. Try: git add <file>');
    for (const p of paths) { const f = resolve(m, p).slice(r.root.length + 1); if (isFile(m, resolve(m, p)) && !(f in W)) fail(`The following paths are ignored by one of your .gitignore files:\n${p}`); }
    for (const f of files(m, r, paths.length ? paths : [r.root], [...new Set([...Object.keys(W), ...Object.keys(r.index), ...r.conflicts])])) {
      if (upd && !(f in r.index)) continue;
      if (f in W) r.index[f] = W[f]; else delete r.index[f];
      r.conflicts = r.conflicts.filter(c => c !== f);
    }
  },
  commit(m, args, r) {
    args = args.flatMap(a => /^-[aqm]{2,}$/.test(a) ? [...a.slice(1)].sort((x, y) => (x === 'm') - (y === 'm')).map(c => '-' + c) : [a]);
    const msgs = []; for (let v; (v = value(args, '-m', '--message')) !== undefined;) msgs.push(v);
    let msg = msgs.length ? msgs.join('\n\n') : undefined;
    const amend = flag(args, '--amend'), all = flag(args, '-a', '--all'), empty = flag(args, '--allow-empty'); flag(args, '--no-edit'); flag(args, '-q'); noFlags(args);
    if (args.length) fail(`error: pathspec '${args[0]}' did not match. If this is your message, put it in quotes: git commit -m "my message"`);
    const H = headId(r);
    if (amend && !H) fail('fatal: You have nothing to amend.', 128);
    msg ??= amend ? r.commits[H].msg : r.merging?.msg;
    if (!msg?.trim()) fail('error: a commit needs a message. Use: git commit -m "what you changed"');
    if (all) { const W = workTree(m, r); for (const f of Object.keys(r.index)) if (f in W) r.index[f] = W[f]; else delete r.index[f]; r.conflicts = []; }
    if (r.conflicts.length) fail(`error: Committing is not possible because you have unmerged files: ${r.conflicts.join(', ')}\nhint: Fix them, then use git add.`, 128);
    if (same(r.index, treeOf(r, H)) && !amend && !r.merging && !empty) { const s = status(m, r); fail(s.unstaged.length || s.untracked.length ? 'nothing added to commit. Choose files first with git add' : 'nothing to commit, working tree clean'); }
    const id = commit(m, r, msg, r.index, amend ? r.commits[H].parents : [H, r.merging?.id]);
    moveHead(r, id); r.merging = null;
    return `[${where(r)}${H ? '' : ' (root-commit)'} ${id}] ${title(r.commits[id])}`;
  },
  log(m, args, r) {
    const one = flag(args, '--oneline'), all = flag(args, '--all'); flag(args, '--graph'); flag(args, '--decorate');
    let n = value(args, '-n', '--max-count'); const k = args.findIndex(a => /^-\d+$/.test(a)); if (k >= 0) n = args.splice(k, 1)[0].slice(1);
    noFlags(args);
    let cs;
    if (args[0]?.includes('..')) { const [a, b] = args[0].split('..'), A = commitId(r, a); cs = ancestors(r, commitId(r, b)).filter(c => !isAnc(r, c.id, A)); }
    else if (all) cs = [...new Map([...Object.values(r.branches), ...Object.values(r.tracking), headId(r)].filter(Boolean).flatMap(id => ancestors(r, id)).map(c => [c.id, c])).values()].sort((a, b) => b.t - a.t);
    else cs = ancestors(r, commitId(r, args[0]));
    if (n) cs = cs.slice(0, +n);
    return cs.map(c => one ? `${c.id}${names(r, c.id)} ${title(c)}` : `commit ${c.id}${names(r, c.id)}${c.parents.length > 1 ? '\nMerge: ' + c.parents.join(' ') : ''}\n\n    ${c.msg.replace(/\n/g, '\n    ')}\n`).join('\n');
  },
  show(m, args, r) { flag(args, '--stat'); noFlags(args); const c = r.commits[commitId(r, args[0])]; return `commit ${c.id}${names(r, c.id)}\n\n    ${c.msg}\n\n${showDiff(treeOf(r, c.parents[0]), c.tree)}`; },
  diff(m, args, r) {
    const st = flag(args, '--staged', '--cached'); noFlags(args);
    const range = args[0]?.split(/\.\.\.?/), W = workTree(m, r), H = treeOf(r, headId(r));
    if (range?.length === 2) return showDiff(treeOf(r, commitId(r, range[0])), treeOf(r, commitId(r, range[1])));
    if (args.length && !m.fs[resolve(m, args[0])]) { try { const A = treeOf(r, rev(r, args[0])); return showDiff(A, args[1] ? treeOf(r, rev(r, args[1])) : Object.fromEntries(Object.entries(W).filter(([f]) => f in r.index))); } catch (e) { if (!(e instanceof Fail)) throw e; } }
    const B = Object.fromEntries(Object.entries(W).filter(([f]) => f in r.index)), paths = args.filter(a => a !== '--');
    return showDiff(st ? H : r.index, st ? r.index : B, paths.length ? files(m, r, paths, Object.keys(r.index)) : null);
  },
  branch(m, args, r) {
    const D = flag(args, '-D'), d = flag(args, '-d', '--delete') || D, mv = flag(args, '-m', '-M'), a = flag(args, '-a', '--all'), rem = flag(args, '-r');
    if (flag(args, '--show-current')) return r.head.branch ?? '';
    flag(args, '-v'); flag(args, '--list'); noFlags(args);
    if (d) {
      if (!args.length) fail('fatal: branch name required', 128);
      return args.map(b => {
        const id = r.branches[b] ?? fail(`error: branch '${b}' not found.`);
        if (b === r.head.branch) fail(`error: Cannot delete branch '${b}' while you are on it. Switch to another branch first.`);
        if (!D && !isAnc(r, id, headId(r))) fail(`error: The branch '${b}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${b}'.`);
        delete r.branches[b]; return `Deleted branch ${b} (was ${id}).`;
      }).join('\n');
    }
    if (mv) { const [x, y] = args.length > 1 ? args : [r.head.branch, args[0]]; if (r.branches[x]) { r.branches[y] = r.branches[x]; delete r.branches[x]; } if (r.head.branch === x) r.head.branch = y; return ''; }
    if (args.length) { makeBranch(r, args[0], args[1]); return ''; }
    return [...(rem ? [] : Object.keys(r.branches).sort().map(b => (b === r.head.branch ? '* ' : '  ') + b)), ...(a || rem ? Object.keys(r.tracking).map(b => '  remotes/' + b) : [])].join('\n');
  },
  switch(m, args, r) {
    const make = value(args, '-c', '--create', '-C'), det = flag(args, '--detach');
    noFlags(args.filter(a => a !== '-'));
    if (make) return newBranch(m, r, make, args[0]);
    if (!args[0]) fail('fatal: missing branch name', 128);
    if (det) return detach(m, r, args[0]);
    return toBranch(m, r, args[0]) ?? fail(`fatal: invalid reference: ${args[0]}. To make a new branch use: git switch -c ${args[0]}`, 128);
  },
  checkout(m, args, r) {
    const make = value(args, '-b', '-B');
    if (make) return newBranch(m, r, make, args[0]);
    const cut = args.indexOf('--');
    if (cut >= 0 || (args[0] && !r.branches[args[0]] && !r.tracking['origin/' + args[0]] && (args[0] === '.' || args[0] in r.index)))
      return restoreFiles(m, r, args.slice(cut + 1), cut > 0 ? args[0] : null, false, true);
    noFlags(args.filter(a => a !== '-'));
    if (!args[0]) fail('fatal: missing branch name', 128);
    return toBranch(m, r, args[0]) ?? detach(m, r, args[0]);
  },
  restore(m, args, r) {
    const src = value(args, '--source', '-s'), st = flag(args, '--staged', '-S'), wt = flag(args, '--worktree', '-W'); noFlags(args);
    return restoreFiles(m, r, args.filter(a => a !== '--'), src, st, wt || !st);
  },
  reset(m, args, r) {
    const hard = flag(args, '--hard'), soft = flag(args, '--soft'); flag(args, '--mixed'); noFlags(args);
    const paths = args.filter(a => a !== '--');
    if (paths.length && !hard && !soft) { let isRev = true; try { rev(r, paths[0]); } catch (e) { if (!(e instanceof Fail)) throw e; isRev = false; } if (!isRev || paths.length > 1) return restoreFiles(m, r, isRev ? paths.slice(1) : paths, isRev ? paths[0] : null, true, false); }
    const id = commitId(r, paths[0]);
    if (hard) { setTree(m, r, treeOf(r, id)); r.merging = null; } else if (!soft) { r.index = { ...treeOf(r, id) }; r.conflicts = []; r.merging = null; }
    moveHead(r, id);
    return hard ? `HEAD is now at ${id} ${title(r.commits[id])}` : '';
  },
  revert(m, args, r) {
    flag(args, '--no-edit'); noFlags(args); mustBeClean(m, r, 'revert');
    const c = r.commits[commitId(r, args[0] ?? fail('fatal: which commit? Find it with git log --oneline', 128))];
    if (c.parents.length > 1) fail('error: this is a merge commit. Revert one normal commit instead.');
    const id = replay(m, r, c, `Revert "${title(c)}"\n\nThis reverts commit ${c.id}.`, c.tree, treeOf(r, c.parents[0]), 'revert') ?? fail('nothing to revert: that change is already gone');
    return `[${where(r)} ${id}] Revert "${title(c)}"`;
  },
  'cherry-pick'(m, args, r) {
    noFlags(args); mustBeClean(m, r, 'cherry-pick');
    if (!args.length) fail('fatal: which commit? Find it with git log --oneline <branch>', 128);
    return args.map(a => { const c = r.commits[rev(r, a)]; const id = replay(m, r, c, c.msg, treeOf(r, c.parents[0]), c.tree, 'cherry-pick') ?? fail('The previous cherry-pick is now empty: this change is already here.'); return `[${where(r)} ${id}] ${title(c)}`; }).join('\n');
  },
  merge(m, args, r) {
    if (flag(args, '--abort')) { if (!r.merging) fail('fatal: There is no merge to abort.', 128); const H = treeOf(r, headId(r)); for (const f of r.conflicts) r.index[f] ??= ''; setTree(m, r, H); r.merging = null; return ''; }
    const noFf = flag(args, '--no-ff'), msg = value(args, '-m'); flag(args, '--no-edit'); flag(args, '--ff'); noFlags(args);
    return doMerge(m, r, rev(r, args[0] ?? fail('fatal: which branch should be merged in? Example: git merge my-branch', 128)), args[0], { noFf, msg });
  },
  rebase(m, args, r) {
    noFlags(args); mustBeClean(m, r, 'rebase');
    const onto = rev(r, args[0] ?? fail('fatal: rebase onto which branch? Example: git rebase main', 128)), H = headId(r);
    if (isAnc(r, onto, H)) return 'Current branch is up to date.';
    const todo = ancestors(r, H).filter(c => !isAnc(r, c.id, onto) && c.parents.length < 2).reverse();
    try {
      setTree(m, r, treeOf(r, onto)); moveHead(r, onto);
      for (const c of todo) replay(m, r, c, c.msg, treeOf(r, c.parents[0]), c.tree, 'rebase');
    } catch (e) { moveHead(r, H); setTree(m, r, treeOf(r, H)); throw e; }
    return `Successfully rebased and updated ${where(r)}.`;
  },
  stash(m, args, r) {
    const [a = 'push'] = args, H = headId(r) ?? fail('fatal: You need at least one commit first', 128);
    const pop = keep => {
      const n = +(/\d+/.exec(args[1] ?? '')?.[0] ?? 0), s = r.stash[n] ?? fail('No stash entries found.');
      mustBeClean(m, r, 'bring back the stash');
      const x = mergeTrees(treeOf(r, s.base), treeOf(r, headId(r)), s.tree, 'Stashed changes');
      const I = { ...r.index };
      for (const f of Object.keys(I)) if (!(f in x.tree)) remove(m, r.root + '/' + f);
      for (const [f, d] of Object.entries(x.tree)) writeFile(m, r.root + '/' + f, d);
      for (const f of Object.keys(x.tree)) if (!(f in I) && f in r.commits[s.base].tree === false) r.index[f] = x.tree[f];
      r.conflicts = x.conflicts;
      if (x.conflicts.length) fail(`CONFLICT (content): Merge conflict in ${x.conflicts.join(', ')}. The stash is kept.`);
      if (!keep) r.stash.splice(n, 1);
      return 'Your stashed changes are back.';
    };
    if (a === 'list') return r.stash.map((s, i) => `stash@{${i}}: ${s.msg}`).join('\n');
    if (a === 'pop') return pop(false);
    if (a === 'apply') return pop(true);
    if (a === 'drop') { if (!r.stash.length) fail('No stash entries found.'); r.stash.shift(); return 'Dropped.'; }
    if (!['push', 'save', '-u', '-m', '--include-untracked'].includes(a)) fail(`error: unknown stash command '${a}'`);
    const u = flag(args, '-u', '--include-untracked'), msg = value(args, '-m', '--message') ?? `WIP on ${where(r)}: ${title(r.commits[H])}`;
    if (r.conflicts.length || r.merging) fail('error: finish the merge first');
    const W = workTree(m, r), t = {};
    for (const [f, d] of Object.entries(W)) if (u || f in r.index) t[f] = d;
    if (same(t, treeOf(r, H)) && same(r.index, treeOf(r, H))) return 'No local changes to save';
    r.stash.unshift({ base: H, tree: t, msg });
    for (const f of Object.keys(t)) r.index[f] ??= t[f];
    setTree(m, r, treeOf(r, H));
    return `Saved working directory and index state ${msg}`;
  },
  tag(m, args, r) { flag(args, '-a'); value(args, '-m'); noFlags(args); if (!args[0]) return Object.keys(r.tags).join('\n'); if (r.tags[args[0]]) fail(`fatal: tag '${args[0]}' already exists`, 128); r.tags[args[0]] = commitId(r, args[1]); },
  rm(m, args, r) {
    const cached = flag(args, '--cached'); flag(args, '-r'); flag(args, '-f'); noFlags(args);
    if (!args.length) fail('usage: git rm <file>', 129);
    return files(m, r, args, Object.keys(r.index)).map(f => { delete r.index[f]; if (!cached) { remove(m, r.root + '/' + f); tidy(m, r, f); } return `rm '${f}'`; }).join('\n');
  },
  remote(m, args, r) {
    const v = flag(args, '-v'), [a, n, url] = args;
    if (!a) return Object.entries(r.remotes).flatMap(([k, u]) => v ? [`${k}\t${u} (fetch)`, `${k}\t${u} (push)`] : [k]).join('\n');
    if (a === 'add') { if (!url) fail('usage: git remote add <name> <url>', 129); if (r.remotes[n]) fail(`error: remote ${n} already exists.`, 3); r.remotes[n] = url; return ''; }
    if (a === 'set-url') { r.remotes[n] = url ?? fail('usage: git remote set-url <name> <url>', 129); return ''; }
    if (a === 'remove' || a === 'rm') { delete r.remotes[n]; return ''; }
    fail(`error: unknown remote command '${a}'`);
  },
  fetch(m, args, r) { flag(args, '--all'); noFlags(args); return fetchAll(m, r, args[0]); },
  pull(m, args, r) {
    const reb = flag(args, '--rebase'); flag(args, '--no-rebase'); noFlags(args);
    const up = args[1] ? `${args[0]}/${args[1]}` : r.upstream[r.head.branch] ?? fail(`There is no tracking information for the current branch. Try: git pull origin ${r.head.branch}`);
    const f = fetchAll(m, r, up.split('/')[0]), id = r.tracking[up] ?? fail(`fatal: couldn't find remote branch ${up}`, 128);
    if (reb) return cmds.rebase(m, [up], r);
    return (f ? f + '\n' : '') + doMerge(m, r, id, up);
  },
  push(m, args, r) {
    const force = flag(args, '-f', '--force', '--force-with-lease'), u = flag(args, '-u', '--set-upstream'); noFlags(args);
    const b = args[1] ?? r.head.branch ?? fail('fatal: You are not on a branch.', 128), up = r.upstream[b];
    if (!args[0] && !up) fail(`fatal: The current branch ${b} has no upstream branch.\nUse: git push -u origin ${b}`, 128);
    const n = args[0] ?? up.split('/')[0], o = remoteRepo(m, r, n), id = r.branches[b] ?? fail(`error: src refspec ${b} does not match any`), old = o.branches[b];
    if (u || !up) r.upstream[b] = u ? `${n}/${b}` : up;
    if (!r.upstream[b]) delete r.upstream[b];
    if (old === id) return 'Everything up-to-date';
    if (old && !force && !(r.commits[old] && isAnc(r, old, id))) fail(`error: failed to push to '${r.remotes[n]}'\nhint: The remote has work that you do not have yet. Use git pull first, then push again.`);
    take(r, o, id); o.branches[b] = id; r.tracking[`${n}/${b}`] = id;
    return `To ${r.remotes[n]}\n   ${old ? `${old}..${id}` : '* [new branch]'}  ${b} -> ${b}`;
  },
};

function makeBranch(r, b, from) {
  if (!/^[\w][\w./-]*$/.test(b)) fail(`fatal: '${b}' is not a valid branch name`, 128);
  if (r.branches[b]) fail(`fatal: a branch named '${b}' already exists`, 128);
  r.branches[b] = commitId(r, from);
}
function newBranch(m, r, b, from) {
  if (!headId(r) && !from) { r.head = { branch: b }; return `Switched to a new branch '${b}'`; }
  if (from) safeToSwitch(m, r, treeOf(r, rev(r, from)), 'switching');
  makeBranch(r, b, from);
  if (from) go(m, r, r.branches[b], 'switching');
  r.last = r.head.branch; r.head = { branch: b };
  return `Switched to a new branch '${b}'`;
}
function toBranch(m, r, b) {
  if (b === '-') b = r.last ?? fail('fatal: no earlier branch', 128);
  if (!r.branches[b]) { if (!r.tracking['origin/' + b]) return null; r.branches[b] = r.tracking['origin/' + b]; r.upstream[b] = 'origin/' + b; }
  if (r.head.branch === b) return `Already on '${b}'`;
  if (r.merging || r.conflicts.length) fail('error: you need to finish the merge first. Commit it, or use git merge --abort.');
  go(m, r, r.branches[b], 'switching');
  r.last = r.head.branch; r.head = { branch: b };
  return `Switched to branch '${b}'`;
}
function detach(m, r, s) { const id = rev(r, s); go(m, r, id, 'checkout'); r.last = r.head.branch; r.head = { id }; return `HEAD is now at ${id} ${title(r.commits[id])}\nYou are looking at an old version. Go back with: git switch ${r.last ?? 'main'}`; }
function restoreFiles(m, r, paths, src, staged, work) {
  if (!paths.length) fail('fatal: you must specify path(s) to restore', 128);
  const from = src ? treeOf(r, rev(r, src)) : staged ? treeOf(r, headId(r)) : r.index;
  for (const f of files(m, r, paths, [...new Set([...Object.keys(from), ...Object.keys(r.index)])])) {
    if (staged || (src && work)) { if (f in from) r.index[f] = from[f]; else if (staged) delete r.index[f]; }
    if (work) { if (f in from) writeFile(m, r.root + '/' + f, from[f]); else remove(m, r.root + '/' + f); }
  }
}
