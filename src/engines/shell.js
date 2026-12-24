// A small, believable Linux terminal. The whole machine is one plain object, so it can be
// copied, sent to a worker, tested, and (one day) sent to a server.
import { git } from './git.js';

export const HOME = '/home/player';

export function makeMachine({ files = {}, dirs = [], modes = {}, procs = [], cwd = HOME, setup = [], hosts = {} } = {}) {
  const m = { fs: { '/': dir() }, cwd: HOME, prev: HOME, code: 0, repos: {}, hosts, history: [], outs: [], gitConfig: {},
    procs: [{ pid: 1, user: 'root', cpu: 0, cmd: '/sbin/init' }, { pid: 212, user: 'player', cpu: 0.1, cmd: 'bash' }, ...procs] };
  for (const d of [HOME, '/tmp', '/etc', '/bin', ...dirs]) mkdirp(m, resolve(m, d));
  for (const [p, data] of Object.entries(files)) writeFile(m, resolve(m, p), data);
  for (const [p, mode] of Object.entries(modes)) m.fs[resolve(m, p)].mode = mode;
  for (const line of setup) {
    const r = run(m, line);
    if (r.code) throw new Error(`setup failed: ${line}\n${r.out}`);
  }
  Object.assign(m, { history: [], outs: [], code: 0, prev: HOME });
  m.cwd = HOME;
  m.cwd = resolve(m, cwd);
  return m;
}

const dir = () => ({ t: 'd', mode: 0o755 });
const file = (data = '') => ({ t: 'f', mode: 0o644, data });

export function resolve(m, p) {
  if (p === '~' || p.startsWith('~/')) p = HOME + p.slice(1);
  if (!p.startsWith('/')) p = m.cwd + '/' + p;
  const out = [];
  for (const s of p.split('/')) {
    if (s === '..') out.pop();
    else if (s && s !== '.') out.push(s);
  }
  return '/' + out.join('/');
}
export const parent = p => p.slice(0, p.lastIndexOf('/')) || '/';
export const base = p => p.slice(p.lastIndexOf('/') + 1);
export const isDir = (m, p) => m.fs[p]?.t === 'd';
export const isFile = (m, p) => m.fs[p]?.t === 'f';
const under = (d, p) => p !== d && p.startsWith(d === '/' ? '/' : d + '/');
export const tree = (m, d) => Object.keys(m.fs).filter(p => under(d, p)).sort();
const children = (m, d) => tree(m, d).filter(p => parent(p) === d);

export function mkdirp(m, p) {
  if (isDir(m, p)) return;
  if (m.fs[p]) fail(`cannot create directory '${p}': File exists`);
  mkdirp(m, parent(p));
  m.fs[p] = dir();
}
export function writeFile(m, p, data) { // used by the game itself: makes missing folders
  mkdirp(m, parent(p));
  if (isDir(m, p)) fail(`${p}: Is a directory`);
  if (m.fs[p]) m.fs[p].data = data;
  else m.fs[p] = file(data);
}
export const remove = (m, p) => { for (const q of [...tree(m, p), p]) delete m.fs[q]; };

export class Fail extends Error { constructor(msg, code = 1, out = '') { super(msg); this.code = code; this.out = out; } }
export const fail = (...a) => { throw new Fail(...a); };

function read(m, arg) {
  const p = resolve(m, arg), n = m.fs[p];
  if (!n) fail(`${arg}: No such file or directory`);
  if (n.t === 'd') fail(`${arg}: Is a directory`);
  if (!(n.mode & 0o400)) fail(`${arg}: Permission denied`);
  return n.data;
}
function write(m, arg, data, append) {
  const p = resolve(m, arg);
  if (p === '/dev/null') return;
  if (!isDir(m, parent(p))) fail(`${arg}: No such file or directory`);
  const n = m.fs[p];
  if (n?.t === 'd' || arg.endsWith('/')) fail(`${arg}: Is a directory`);
  if (n && !(n.mode & 0o200)) fail(`${arg}: Permission denied`);
  if (n) n.data = append ? n.data + data : data;
  else m.fs[p] = file(data);
}

/* ---------- reading a command line ---------- */

// Quoted characters that would otherwise be special are moved to a private range, then moved back.
const hide = c => '*?[]{},~$'.includes(c) ? String.fromCharCode(0xe000 + c.charCodeAt(0)) : c;
const show = s => s.replace(/[\ue000-\ue0ff]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xe000));

function tokenize(m, line) {
  const toks = [];
  let word = null, i = 0;
  const end = () => { if (word !== null) toks.push({ w: word }); word = null; };
  const variable = () => {
    const x = /^\$(?:\{(\w+)\}|([A-Za-z_]\w*)|([?$#]))/.exec(line.slice(i));
    if (!x) { i++; return '$'; }
    i += x[0].length;
    const name = x[1] || x[2] || x[3];
    return { HOME, USER: 'player', PWD: m.cwd, SHELL: '/bin/bash', HOSTNAME: 'kampung', '?': String(m.code), $: '212' }[name] ?? '';
  };
  while (i < line.length) {
    const c = line[i];
    if (c === '\\') {
      if (line[i + 1] !== '\n') word = (word ?? '') + hide(line[i + 1] ?? '');
      i += 2;
    } else if (c === "'") {
      const j = line.indexOf("'", i + 1);
      if (j < 0) fail("bash: missing closing quote '", 2);
      word = (word ?? '') + [...line.slice(i + 1, j)].map(hide).join('');
      i = j + 1;
    } else if (c === '"') {
      word ??= '';
      i++;
      while (line[i] !== '"') {
        if (i >= line.length) fail('bash: missing closing quote "', 2);
        if (line[i] === '\\' && '"\\$`'.includes(line[i + 1])) { word += hide(line[i + 1]); i += 2; }
        else if (line[i] === '$' && line[i + 1] === '(') unsupported('$( )');
        else if (line[i] === '$') word += [...variable()].map(hide).join('');
        else word += hide(line[i++]);
      }
      i++;
    } else if (c === '`' || (c === '$' && line[i + 1] === '(')) unsupported(c === '`' ? '` `' : '$( )');
    else if (c === '$') word = (word ?? '') + variable();
    else if (c === '#' && word === null) { while (i < line.length && line[i] !== '\n') i++; }
    else if (c === ' ' || c === '\t') { end(); i++; }
    else {
      const op = /^(2>&1|2>>|2>|&>|>>|>|<|\|\||&&|\||;|\n|&)/.exec(line.slice(i))?.[0];
      if (op && !(op[0] === '2' && word !== null)) { end(); toks.push({ op }); i += op.length; }
      else { word = (word ?? '') + c; i++; }
    }
  }
  end();
  return toks;
}
const unsupported = what => fail(`bash: ${what} is not available in this practice terminal. Try a pipe | or a file instead.`, 2);

const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const globRe = g => new RegExp('^' + g.split(/(\*+|\?|\[[^\]]+\])/).map(s =>
  s[0] === '*' ? '[^/]*' : s === '?' ? '[^/]' : /^\[.+\]$/.test(s) ? s.replace(/^\[!/, '[^') : reEsc(show(s))).join('') + '$');

function braces(w) {
  const x = /^(.*?)\{([^{}]*,[^{}]*)\}(.*)$/s.exec(w);
  if (x) return x[2].split(',').flatMap(o => braces(x[1] + o + x[3]));
  const r = /^(.*?)\{(\d+)\.\.(\d+)\}(.*)$/s.exec(w);
  if (r && Math.abs(r[3] - r[2]) < 1000) {
    const a = +r[2], b = +r[3], n = Math.abs(b - a) + 1;
    return Array.from({ length: n }, (_, k) => r[1] + (a < b ? a + k : a - k) + r[4]).flatMap(braces);
  }
  return [w];
}
function expand(m, w) {
  return braces(w).flatMap(x => {
    if (x === '~' || x.startsWith('~/')) x = HOME + x.slice(1);
    if (!/[*?]|\[.+\]/.test(x)) return [show(x)];
    let hits = [x.startsWith('/') ? '/' : ''];
    const parts = x.split('/').filter(Boolean);
    parts.forEach((part, k) => {
      hits = hits.flatMap(h => {
        const join = n => h + (h && !h.endsWith('/') ? '/' : '') + n;
        if (!/[*?[]/.test(part)) return m.fs[resolve(m, join(show(part)))] || part === '..' ? [join(show(part))] : [];
        const re = globRe(part);
        return children(m, resolve(m, h || '.')).map(base)
          .filter(n => re.test(n) && (n[0] !== '.' || part[0] === '.'))
          .map(join).filter(p => k === parts.length - 1 || isDir(m, resolve(m, p)));
      });
    });
    return hits.length ? hits : [show(x)];
  });
}

/* ---------- running it ---------- */

export function run(m, line, depth = 0) {
  if (depth > 20) return { out: 'bash: script calls itself too many times', code: 1 };
  if (!depth && line.trim()) m.history.push(line.trim());
  let screen = '', edit, clear;
  try {
    const toks = tokenize(m, line);
    let i = 0, skip = false;
    while (i < toks.length) {
      const pipe = [{ words: [], redir: [] }];
      for (; i < toks.length && !['&&', '||', ';', '&', '\n'].includes(toks[i].op); i++) {
        const t = toks[i], cur = pipe.at(-1);
        if (t.op === '|') pipe.push({ words: [], redir: [] });
        else if (t.op === '2>&1') cur.redir.push({ op: t.op });
        else if (t.op) {
          if (toks[i + 1]?.w === undefined) fail(`bash: syntax error: ${t.op} needs a file name after it`, 2);
          cur.redir.push({ op: t.op, to: toks[++i].w });
        } else cur.words.push(t.w);
      }
      const joiner = toks[i++]?.op;
      if (joiner === '\n' && pipe.length === 1 && !pipe[0].words.length && !pipe[0].redir.length) continue; // blank line in a script
      if (pipe.some(c => !c.words.length && !c.redir.length)) fail(`bash: syntax error near '${pipe.length > 1 ? '|' : joiner}'`, 2);
      if (!skip) {
        const r = pipeline(m, pipe, depth);
        screen += r.screen; edit = r.edit ?? edit;
        if (r.clear) { screen = ''; clear = true; }
        m.code = r.code;
      }
      skip = joiner === '&&' ? m.code !== 0 : joiner === '||' ? m.code === 0 : false;
    }
  } catch (e) {
    if (!(e instanceof Fail)) throw e;
    screen += e.message + '\n'; m.code = e.code;
  }
  if (!depth) m.outs = [...m.outs, { cmd: line.trim(), out: screen, code: m.code }].slice(-60);
  return { out: screen, code: m.code, edit, clear };
}

function pipeline(m, cmds, depth) {
  let stdin = null, screen = '', code = 0, edit, clear;
  for (const [k, c] of cmds.entries()) {
    const args = c.words.flatMap(w => expand(m, w));
    let r;
    try {
      const inp = c.redir.find(x => x.op === '<');
      if (inp) stdin = read(m, expand(m, inp.to)[0]);
      r = args.length ? exec(m, args, stdin, depth) : { out: '' };
    } catch (e) {
      if (!(e instanceof Fail)) throw e;
      const name = args[0];
      r = { out: e.out, err: (/^(bash|fatal|error|hint|CONFLICT|git):/.test(e.message) || name === 'git' ? '' : `${name}: `) + (e.message && e.message + '\n'), code: e.code };
    }
    let out = r.out ?? '', err = r.err ?? '';
    code = r.code ?? 0;
    edit = r.edit ?? edit; clear = r.clear ?? clear;
    try {
      for (const { op, to } of c.redir) {
        const f = to && expand(m, to)[0];
        if (op === '>' || op === '>>') { write(m, f, out, op === '>>'); out = ''; }
        if (op === '2>' || op === '2>>') { write(m, f, err, op === '2>>'); err = ''; }
        if (op === '&>') { write(m, f, out + err); out = err = ''; }
        if (op === '2>&1') { out += err; err = ''; }
      }
    } catch (e) { if (!(e instanceof Fail)) throw e; err += 'bash: ' + e.message + '\n'; code = 1; out = ''; }
    screen += err;
    if (k === cmds.length - 1) screen += out;
    else stdin = out;
  }
  return { screen, code, edit, clear };
}

function exec(m, [name, ...args], stdin, depth) {
  if (Object.hasOwn(commands, name)) {
    if (args.includes('--help')) return { out: help[name] ? `${help[name]}\n` : `${name}: no help page\n` };
    return commands[name](m, args, stdin, depth);
  }
  if (name.includes('/')) {
    const n = m.fs[resolve(m, name)];
    if (!n) fail(`bash: ${name}: No such file or directory`, 127);
    if (n.t === 'd') fail(`bash: ${name}: Is a directory`, 126);
    if (!(n.mode & 0o100)) fail(`bash: ${name}: Permission denied`, 126);
    return script(m, n.data, depth);
  }
  return fail(`bash: ${name}: command not found. Type help to see the commands here.`, 127);
}
function script(m, text, depth) {
  const cwd = m.cwd, r = run(m, text, depth + 1);
  m.cwd = cwd;
  return { out: r.out, code: r.code };
}

/* ---------- the commands ---------- */

// Splits flags from other arguments. `vals` are flags that take a value, such as -n 5.
function opts(args, allowed, vals = '', long = {}) {
  const o = {}, rest = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--') { rest.push(...args.slice(i + 1)); break; }
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      if (!long[k]) fail(`unknown option '${a}'`);
      o[long[k]] = v ?? true;
    } else if (/^-./.test(a) && !(vals.includes('#') && /^-\d+$/.test(a))) {
      for (let j = 1; j < a.length; j++) {
        const f = a[j];
        if (vals.includes(f)) { o[f] = a.slice(j + 1) || args[++i]; if (o[f] === undefined) fail(`option '-${f}' needs a value`); break; }
        if (!allowed.includes(f)) fail(`unknown option '-${f}'`);
        o[f] = true;
      }
    } else if (vals.includes('#') && /^-\d+$/.test(a)) o.n = a.slice(1);
    else rest.push(a);
  }
  return [o, rest];
}
const lines = s => s === '' ? [] : s.replace(/\n$/, '').split('\n');
const text = ls => ls.length ? ls.join('\n') + '\n' : '';
const need = (rest, n = 1) => { if (rest.length < n) fail('missing file name'); };

// Reads every named file, or what came through the pipe. Missing files are reported, the rest still work.
function inputs(m, names, stdin) {
  if (!names.length) {
    if (stdin === null) fail('needs a file name, or something piped into it');
    return { got: [{ name: '', data: stdin }], err: '', code: 0 };
  }
  const got = [];
  let err = '';
  for (const n of names) {
    try { got.push({ name: n, data: n === '-' ? stdin ?? '' : read(m, n) }); }
    catch (e) { if (!(e instanceof Fail)) throw e; err += e.message + '\n'; }
  }
  return { got, err, code: err ? 1 : 0 };
}
const joined = (m, names, stdin) => { const r = inputs(m, names, stdin); if (r.err && !r.got.length) fail(r.err.trim()); return { ls: r.got.flatMap(g => lines(g.data)), err: r.err, code: r.code }; };
const human = n => n < 1024 ? String(n) : n < 1048576 ? (n / 1024).toFixed(1) + 'K' : (n / 1048576).toFixed(1) + 'M';
const rwx = n => (n.t === 'd' ? 'd' : '-') + [6, 3, 0].map(s => (n.mode >> s & 4 ? 'r' : '-') + (n.mode >> s & 2 ? 'w' : '-') + (n.mode >> s & 1 ? 'x' : '-')).join('');
const num = (v, what = 'number') => /^[+-]?\d+$/.test(v) ? +v : fail(`invalid ${what}: '${v}'`);
function regex(p, { i, E, F, g } = {}) {
  // Basic mode swaps the meaning of \| and |, \+ and +, and so on, as real grep and sed do.
  if (F) p = reEsc(p);
  else if (!E) p = p.replace(/\\([|+?(){}])|([|+?(){}])/g, (_, a, b) => a ?? '\\' + b);
  p = p.replace(/\[:(\w+):\]/g, (_, c) => ({ digit: '0-9', alpha: 'a-zA-Z', alnum: 'a-zA-Z0-9', space: '\\s', upper: 'A-Z', lower: 'a-z' }[c] ?? c));
  try { return new RegExp(p, (i ? 'i' : '') + (g ? 'g' : '')); } catch { return fail(`cannot understand the pattern '${p}'`, 2); }
}
const sectionOf = (s, max) => { // "1,3-5" to a test
  const parts = s.split(',').map(x => { const [a, b] = x.split('-'); return x.includes('-') ? [+(a || 1), +(b || max)] : [+a, +a]; });
  if (parts.some(([a, b]) => !(a > 0 && b >= a))) fail(`invalid field list '${s}'`);
  return n => parts.some(([a, b]) => n >= a && n <= b);
};
const charset = s => { let out = ''; s = s.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\[:upper:\]/g, 'A-Z').replace(/\[:lower:\]/g, 'a-z').replace(/\[:digit:\]/g, '0-9').replace(/\[:space:\]/g, ' \t\n');
  for (let i = 0; i < s.length; i++) { if (s[i + 1] === '-' && s[i + 2] > s[i]) { for (let c = s.charCodeAt(i); c <= s.charCodeAt(i + 2); c++) out += String.fromCharCode(c); i += 2; } else out += s[i]; }
  return out; };

function copyOrMove(m, args, move) {
  const [o, rest] = opts(args, 'rRfivpn', '', { recursive: 'r' });
  need(rest, 2);
  const to = rest.pop(), dst = resolve(m, to);
  if (rest.length > 1 && !isDir(m, dst)) fail(`target '${to}' is not a directory`);
  for (const a of rest) {
    const src = resolve(m, a);
    if (!m.fs[src]) fail(`cannot find '${a}': No such file or directory`);
    if (!move && isDir(m, src) && !o.r && !o.R) fail(`-r not specified; omitting directory '${a}'`);
    const end = isDir(m, dst) ? resolve(m, to + '/' + base(src)) : dst;
    if (end === src) fail(`'${a}' and '${to}' are the same file`);
    if (under(src, end)) fail(`cannot put '${a}' inside itself`);
    if (!isDir(m, parent(end))) fail(`cannot create '${to}': No such file or directory`);
    if (isDir(m, end) && isFile(m, src)) fail(`cannot overwrite directory '${end}'`);
    if (to.endsWith('/') && !isDir(m, dst) && isFile(m, src)) fail(`cannot create '${to}': Not a directory`);
    for (const p of [src, ...tree(m, src)]) m.fs[end + p.slice(src.length)] = structuredClone(m.fs[p]);
    if (move) remove(m, src);
  }
  return {};
}

export const commands = {
  git,
  pwd: m => ({ out: m.cwd + '\n' }),
  whoami: () => ({ out: 'player\n' }),
  hostname: () => ({ out: 'kampung\n' }),
  date: () => ({ out: new Date().toString().slice(0, 24) + '\n' }),
  true: () => ({}),
  false: () => ({ code: 1 }),
  clear: () => ({ clear: true }),
  history: m => ({ out: text(m.history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`)) }),
  help: () => ({ out: 'Commands here:\n' + Object.keys(help).sort().map(k => '  ' + help[k].split('\n')[0]).join('\n') + '\n\nType man and a command name for more, for example: man grep\n' }),
  man: (m, [n]) => n ? help[n] ? { out: help[n] + '\n' } : fail(`no help page for ${n}`) : fail('which command? Try: man grep'),
  echo(m, args) {
    let nl = '\n', esc = false;
    while (/^-[neE]+$/.test(args[0] ?? '')) { const f = args.shift(); if (f.includes('n')) nl = ''; if (f.includes('e')) esc = true; }
    const s = args.join(' ');
    return { out: (esc ? s.replace(/\\n/g, '\n').replace(/\\t/g, '\t') : s) + nl };
  },
  cd(m, [a = '~']) {
    const p = a === '-' ? m.prev : resolve(m, a);
    if (!m.fs[p]) fail(`bash: cd: ${a}: No such file or directory`);
    if (!isDir(m, p)) fail(`bash: cd: ${a}: Not a directory`);
    m.prev = m.cwd; m.cwd = p;
    return {};
  },
  ls(m, args) {
    const [o, rest] = opts(args, 'lahAR1tr', '', { all: 'a' });
    const show1 = (names, d) => {
      if (!o.l) return names.length ? names.join(o[1] ? '\n' : '  ') + '\n' : '';
      return text(names.map(n => { const f = m.fs[resolve(m, d + '/' + n)]; const size = f.t === 'd' ? 4096 : f.data.length;
        return `${rwx(f)} 1 player player ${(o.h ? human(size) : String(size)).padStart(6)} ${n}`; }));
    };
    const list = d => { const ns = children(m, d).map(base).filter(n => o.a || o.A || n[0] !== '.'); return o.a ? ['.', '..', ...ns] : ns; };
    const files = [], ds = [];
    let err = '';
    for (const a of rest.length ? rest : ['.']) {
      const p = resolve(m, a);
      if (!m.fs[p]) err += `ls: cannot access '${a}': No such file or directory\n`;
      else (isDir(m, p) ? ds : files).push(a);
    }
    if (o.R) for (const a of [...ds]) ds.push(...tree(m, resolve(m, a)).filter(p => isDir(m, p) && !p.includes('/.')).map(p => a.replace(/\/$/, '') + p.slice(resolve(m, a).length)));
    let out = show1(files, '.');
    out += ds.map(a => (ds.length + files.length > 1 ? `${files.length || a !== ds[0] ? '\n' : ''}${a}:\n` : '') + show1(list(resolve(m, a)), resolve(m, a))).join('');
    return { out, err, code: err ? 2 : 0 };
  },
  cat(m, args, stdin) {
    const [o, rest] = opts(args, 'n');
    const r = inputs(m, rest, stdin);
    let out = r.got.map(g => g.data).join('');
    if (o.n) out = text(lines(out).map((l, i) => `${String(i + 1).padStart(6)}  ${l}`));
    return { out, err: r.err && r.err.replace(/^/gm, 'cat: ').replace(/cat: $/, ''), code: r.code };
  },
  mkdir(m, args) {
    const [o, rest] = opts(args, 'pv', '', { parents: 'p' });
    need(rest);
    for (const a of rest) {
      const p = resolve(m, a);
      if (o.p) { mkdirp(m, p); continue; }
      if (m.fs[p]) fail(`cannot create directory '${a}': File exists`);
      if (!isDir(m, parent(p))) fail(`cannot create directory '${a}': No such file or directory`);
      m.fs[p] = dir();
    }
    return {};
  },
  touch(m, args) { need(args); for (const a of args) if (!m.fs[resolve(m, a)]) write(m, a, ''); return {}; },
  rm(m, args) {
    const [o, rest] = opts(args, 'rRfiv', '', { recursive: 'r', force: 'f' });
    if (!o.f) need(rest);
    for (const a of rest) {
      const p = resolve(m, a);
      if (!m.fs[p]) { if (o.f) continue; fail(`cannot remove '${a}': No such file or directory`); }
      if (isDir(m, p) && !o.r && !o.R) fail(`cannot remove '${a}': Is a directory`);
      if (p === '/' || p === m.cwd || under(p, m.cwd)) fail(`refusing to remove '${a}': you are standing in it`);
      remove(m, p);
    }
    return {};
  },
  rmdir(m, args) {
    need(args);
    for (const a of args) {
      const p = resolve(m, a);
      if (!isDir(m, p)) fail(`failed to remove '${a}': No such directory`);
      if (children(m, p).length) fail(`failed to remove '${a}': Directory not empty`);
      remove(m, p);
    }
    return {};
  },
  cp: (m, args) => copyOrMove(m, args, false),
  mv: (m, args) => copyOrMove(m, args, true),
  head(m, args, stdin) { const [o, r] = opts(args, 'q', 'n#'); const j = joined(m, r, stdin); return { ...j, out: text(j.ls.slice(0, num(o.n ?? '10'))) }; },
  tail(m, args, stdin) {
    const [o, r] = opts(args, 'q', 'n#'); const j = joined(m, r, stdin), n = String(o.n ?? '10');
    return { ...j, out: text(n[0] === '+' ? j.ls.slice(num(n) - 1) : j.ls.slice(Math.max(0, j.ls.length - Math.abs(num(n))))) };
  },
  wc(m, args, stdin) {
    const [o, rest] = opts(args, 'lwcm', '', { lines: 'l', words: 'w' });
    const keys = ['l', 'w', 'c'].filter(k => o[k] || (k === 'c' && o.m)), use = keys.length ? keys : ['l', 'w', 'c'];
    const r = inputs(m, rest, stdin);
    const rows = r.got.map(g => ({ name: g.name, l: (g.data.match(/\n/g) ?? []).length, w: (g.data.match(/\S+/g) ?? []).length, c: g.data.length }));
    if (rows.length > 1) rows.push(rows.reduce((a, b) => ({ name: 'total', l: a.l + b.l, w: a.w + b.w, c: a.c + b.c })));
    return { out: text(rows.map(x => [...use.map(k => x[k]), x.name].join(' ').trim())), err: r.err, code: r.code };
  },
  grep(m, args, stdin) {
    const [o, rest] = opts(args, 'ivncrRlLEFowqhHs', 'e', { 'ignore-case': 'i', count: 'c', 'invert-match': 'v', recursive: 'r', 'line-number': 'n' });
    const pat = o.e ?? rest.shift();
    if (pat === undefined) fail('what should I look for? Example: grep ERROR app.log', 2);
    let re = regex(pat, { i: o.i, E: o.E, F: o.F, g: true });
    if (o.w) re = new RegExp(`\\b(?:${re.source})\\b`, re.flags);
    let names = rest, err = '';
    if (o.r || o.R) names = (rest.length ? rest : ['.']).flatMap(a => { const p = resolve(m, a); return isDir(m, p) ? tree(m, p).filter(q => isFile(m, q) && !q.includes('/.git/')).map(q => a.replace(/\/$/, '') + q.slice(p.length)) : [a]; });
    const r = inputs(m, names, stdin), label = (r.got.length > 1 || o.r || o.R || o.H) && !o.h;
    let found = false; const out = [];
    for (const g of r.got) {
      let n = 0;
      lines(g.data).forEach((l, i) => {
        re.lastIndex = 0;
        if (re.test(l) === !!o.v) return;
        n++; found = true;
        if (o.c || o.l || o.L || o.q) return;
        const pre = (label ? g.name + ':' : '') + (o.n ? i + 1 + ':' : '');
        if (o.o) out.push(...(l.match(re) ?? []).filter(Boolean).map(x => pre + x));
        else out.push(pre + l);
      });
      if (o.c) out.push((label ? g.name + ':' : '') + n);
      if ((o.l && n) || (o.L && !n)) out.push(g.name || '(standard input)');
    }
    err = r.err && r.err.replace(/^(?=.)/gm, 'grep: ');
    return { out: text(out), err, code: found ? 0 : err ? 2 : 1 };
  },
  sort(m, args, stdin) {
    const [o, rest] = opts(args, 'nrufhb', 'kto', { reverse: 'r', unique: 'u', 'numeric-sort': 'n' });
    const j = joined(m, rest, stdin);
    const spec = /^(\d+)(?:\.\d+)?([nrf]*)(?:,(\d+)(?:\.\d+)?([nrf]*))?$/.exec(o.k ?? '1');
    if (!spec) fail(`invalid key '${o.k}'`);
    const flags = (spec[2] ?? '') + (spec[4] ?? ''), numeric = o.n || o.h || flags.includes('n'), rev = o.r || flags.includes('r');
    const key = l => { if (!o.k) return l; const f = o.t ? l.split(o.t) : l.trim().split(/\s+/); return f.slice(+spec[1] - 1, spec[3] ? +spec[3] : undefined).join(o.t ?? ' '); };
    const val = l => numeric ? (parseFloat(key(l)) || 0) * (o.h ? { K: 1024, M: 1048576, G: 1073741824 }[/\d([KMG])/.exec(key(l))?.[1]] ?? 1 : 1) : o.f ? key(l).toLowerCase() : key(l);
    const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
    let ls = [...j.ls].sort((a, b) => (cmp(val(a), val(b)) || cmp(a, b)) * (rev ? -1 : 1));
    if (o.u) ls = ls.filter((l, i) => !i || cmp(val(l), val(ls[i - 1])));
    if (o.o) { write(m, o.o, text(ls)); return j; }
    return { ...j, out: text(ls) };
  },
  uniq(m, args, stdin) {
    const [o, rest] = opts(args, 'cdui', '', { count: 'c' });
    const j = joined(m, rest.slice(0, 1), stdin), groups = [];
    for (const l of j.ls) { const g = groups.at(-1); if (g && (o.i ? g.l.toLowerCase() === l.toLowerCase() : g.l === l)) g.n++; else groups.push({ l, n: 1 }); }
    return { ...j, out: text(groups.filter(g => (!o.d || g.n > 1) && (!o.u || g.n === 1)).map(g => o.c ? `${String(g.n).padStart(7)} ${g.l}` : g.l)) };
  },
  cut(m, args, stdin) {
    const [o, rest] = opts(args, 's', 'dfc');
    if (!o.f && !o.c) fail("say which part to keep. Example: cut -d',' -f2 file.csv");
    const j = joined(m, rest, stdin), d = o.d ?? '\t';
    if (d.length !== 1) fail('the delimiter must be a single character');
    return { ...j, out: text(j.ls.map(l => {
      if (o.c) return [...l].filter((_, i) => sectionOf(o.c, l.length)(i + 1)).join('');
      if (!l.includes(d)) return l;
      const f = l.split(d), keep = sectionOf(o.f, f.length);
      return f.filter((_, i) => keep(i + 1)).join(d);
    })) };
  },
  tr(m, args, stdin) {
    const [o, [a, b]] = opts(args, 'ds');
    if (stdin === null) fail('needs something piped into it');
    if (!a) fail('missing characters');
    const from = charset(a), to = charset(b ?? '');
    if (!o.d && !o.s && !to) fail('missing the second set of characters');
    let s = stdin;
    if (o.d) s = [...s].filter(c => !from.includes(c)).join('');
    else if (to) s = [...s].map(c => { const i = from.lastIndexOf(c); return i < 0 ? c : to[Math.min(i, to.length - 1)]; }).join('');
    if (o.s) { const set = to || from; s = [...s].filter((c, i, all) => c !== all[i - 1] || !set.includes(c)).join(''); }
    return { out: s };
  },
  tee(m, args, stdin) { const [o, rest] = opts(args, 'a'); for (const f of rest) write(m, f, stdin ?? '', o.a); return { out: stdin ?? '' }; },
  sed(m, args, stdin) {
    const [o, rest] = opts(args, 'niEr', 'e');
    const prog = o.e ?? rest.shift();
    if (!prog) fail("missing instruction. Example: sed 's/old/new/g' file");
    const steps = prog.split(/;(?=\s*(?:\d|\$|\/|s\W|$))/).map(x => x.trim()).filter(Boolean).map(p => {
      const a = /^(?:(\d+|\$)(?:,(\d+|\$))?|\/((?:\\.|[^/])*)\/)?\s*(.*)$/s.exec(p), cmd = a[4];
      const where = a[3] !== undefined ? (l => regex(a[3], { E: o.E || o.r }).test(l)) : a[1] ? ((l, i, n) => { const at = v => v === '$' ? n : +v; return i >= at(a[1]) && i <= at(a[2] ?? a[1]); }) : () => true;
      if (cmd === 'd' || cmd === 'p') return { where, cmd };
      const d = cmd[1], s = cmd[0] === 's' && d ? new RegExp(`^s\\${d}((?:\\\\.|[^\\${d}])*)\\${d}((?:\\\\.|[^\\${d}])*)\\${d}([gipI]*)$`, 's').exec(cmd) : null;
      if (!s) fail(`cannot understand '${p}'. Example: sed 's/old/new/g' file`);
      const un = x => d === '|' ? x : x.replaceAll('\\' + d, d);
      const to = un(s[2]);
      return { where, cmd: 's', p: s[3].includes('p'), re: regex(un(s[1]), { E: o.E || o.r, i: /i/i.test(s[3]), g: s[3].includes('g') }),
        to: (...x) => to.replace(/\\(\d)|\\n|\\(.)|&/g, (y, g, c) => g ? x[g] ?? '' : y === '\\n' ? '\n' : c ?? x[0]) };
    });
    const edit = data => { const ls = lines(data), out = [];
      ls.forEach((l, i) => { let del = false, extra = 0;
        for (const s of steps) { if (del || !s.where(l, i + 1, ls.length)) continue;
          if (s.cmd === 'd') del = true; else if (s.cmd === 'p') extra++; else { const was = l; l = l.replace(s.re, s.to); if (s.p && was !== l) extra++; } }
        if (!del && !o.n) out.push(l);
        for (let k = 0; k < extra; k++) out.push(l); });
      return text(out); };
    if (o.i) { need(rest); for (const f of rest) write(m, f, edit(read(m, f))); return {}; }
    const r = inputs(m, rest, stdin);
    return { out: r.got.map(g => edit(g.data)).join(''), err: r.err, code: r.code };
  },
  find(m, args) {
    const starts = [];
    while (args.length && !/^[-!(]/.test(args[0])) starts.push(args.shift());
    const tests = []; let act = 'print', not = false;
    const add = t => { const n = not; tests.push(n ? p => !t(p) : t); not = false; };
    while (args.length) {
      const a = args.shift(), v = () => args.shift() ?? fail(`${a} needs a value`);
      if (a === '-name' || a === '-iname') { const g = globRe(v()), re = a === '-iname' ? new RegExp(g.source, 'i') : g; add(p => re.test(base(p))); }
      else if (a === '-type') { const t = v(); add(p => m.fs[p].t === t); }
      else if (a === '-size') { const x = /^([+-]?)(\d+)([ckM]?)$/.exec(v()) ?? fail('invalid -size'); const u = { c: 1, k: 1024, M: 1048576, '': 512 }[x[3]];
        add(p => { const s = Math.ceil((m.fs[p].data?.length ?? 4096) / u); return x[1] === '+' ? s > +x[2] : x[1] === '-' ? s < +x[2] : s === +x[2]; }); }
      else if (a === '-empty') add(p => isDir(m, p) ? !children(m, p).length : !m.fs[p].data.length);
      else if (a === '-maxdepth') { const n = num(v()); add((p, d) => d <= n); tests.at(-1).depth = true; }
      else if (a === '!' || a === '-not') not = true;
      else if (a === '-delete') act = 'delete';
      else if (a === '-print') act = 'print';
      else if (a === '-exec') { const c = []; while (args.length && args[0] !== ';' && args[0] !== '+') c.push(args.shift()); act = { cmd: c, all: args.shift() === '+' }; }
      else fail(`unknown option '${a}'`);
    }
    const hits = [];
    for (const s of starts.length ? starts : ['.']) {
      const p = resolve(m, s);
      if (!m.fs[p]) fail(`'${s}': No such file or directory`);
      for (const q of [p, ...tree(m, p)]) if (tests.every(t => t(q, q === p ? 0 : q.slice(p.length).split('/').length - (p === '/' ? 0 : 1)))) hits.push([q, s === '/' ? q : s.replace(/\/$/, '') + q.slice(p.length)]);
    }
    if (act === 'print') return { out: text(hits.map(h => h[1])) };
    if (act === 'delete') { for (const [q, s] of hits.reverse()) { if (q === m.cwd) continue; if (children(m, q).length) fail(`cannot delete '${s}': Directory not empty`); remove(m, q); } return {}; }
    const names = hits.map(h => h[1]); let out = '', err = '';
    for (const group of act.all ? (names.length ? [names] : []) : names.map(n => [n])) {
      const at = act.cmd.flatMap(c => c === '{}' ? group : [c]);
      const r = exec(m, at, null, 1); out += r.out ?? ''; err += r.err ?? '';
    }
    return { out, err };
  },
  chmod(m, args) {
    const R = args[0] === '-R' && args.shift(), [mode, ...rest] = args;
    need(rest);
    for (const a of rest) {
      const p = resolve(m, a);
      if (!m.fs[p]) fail(`cannot access '${a}': No such file or directory`);
      for (const n of [p, ...(R ? tree(m, p) : [])].map(q => m.fs[q])) {
        if (/^0?[0-7]{3}$/.test(mode)) { n.mode = parseInt(mode, 8); continue; }
        for (const part of mode.split(',')) {
          const x = /^([ugoa]*)([+=-])([rwx]*)$/.exec(part) ?? fail(`invalid mode: '${mode}'`);
          const bits = [...x[3]].reduce((b, c) => b | { r: 4, w: 2, x: 1 }[c], 0);
          for (const w of !x[1] || x[1].includes('a') ? 'ugo' : x[1]) { const s = { u: 6, g: 3, o: 0 }[w]; n.mode = x[2] === '+' ? n.mode | bits << s : x[2] === '-' ? n.mode & ~(bits << s) : n.mode & ~(7 << s) | bits << s; }
        }
      }
    }
    return {};
  },
  bash: (m, [f], stdin, depth) => f ? script(m, read(m, f), depth) : {},
  sh: (m, [f], stdin, depth) => f ? script(m, read(m, f), depth) : {},
  ps: m => ({ out: text(['USER       PID  %CPU COMMAND', ...m.procs.map(p => `${p.user.padEnd(8)} ${String(p.pid).padStart(5)} ${p.cpu.toFixed(1).padStart(5)} ${p.cmd}`)]) }),
  kill(m, args) {
    const pids = args.filter(a => !/^-(\d+|[A-Z]+)$/.test(a));
    if (!pids.length) fail('which process? Use ps aux to find its PID, then: kill PID');
    for (const a of pids) {
      const p = m.procs.find(x => x.pid === num(a, 'PID'));
      if (!p) fail(`bash: kill: (${a}) - No such process`);
      if (p.user === 'root') fail(`bash: kill: (${a}) - Operation not permitted`);
      m.procs = m.procs.filter(x => x !== p);
    }
    return {};
  },
  pkill(m, args) { const pat = args.filter(a => a[0] !== '-')[0]; if (!pat) fail('missing name'); const n = m.procs.length; m.procs = m.procs.filter(p => p.user === 'root' || !p.cmd.includes(pat)); return { code: n === m.procs.length ? 1 : 0 }; },
  nano(m, [f]) {
    if (!f) fail('which file? Example: nano notes.txt');
    const p = resolve(m, f);
    if (isDir(m, p)) fail(`${f}: Is a directory`);
    if (!isDir(m, parent(p))) fail(`${f}: No such directory`);
    return { edit: { path: p, name: f, data: m.fs[p] ? read(m, f) : '' } };
  },
};
for (const k of ['vim', 'vi', 'code', 'edit']) commands[k] = commands.nano;
commands.less = commands.more = commands.cat;
commands.top = commands.ps;

const help = {
  pwd: 'pwd: show which folder you are in',
  ls: 'ls: list files\n  ls -l   with details\n  ls -a   include hidden files (names starting with a dot)',
  cd: 'cd: move to a folder\n  cd docs   go into docs\n  cd ..     go up one\n  cd ~      go home',
  cat: 'cat: show what is inside a file\n  cat note.txt',
  echo: 'echo: print text\n  echo hello > file.txt    write to a file\n  echo more >> file.txt    add to the end',
  mkdir: 'mkdir: make a folder\n  mkdir -p a/b/c   make missing parents too',
  touch: 'touch: make an empty file',
  rm: 'rm: delete files. There is no undo\n  rm -r folder   delete a folder and everything in it',
  rmdir: 'rmdir: delete an empty folder',
  cp: 'cp: copy\n  cp a.txt b.txt\n  cp -r folder copy',
  mv: 'mv: move or rename\n  mv old.txt new.txt\n  mv file.txt folder/',
  head: 'head: show the first lines\n  head -n 5 file',
  tail: 'tail: show the last lines\n  tail -n 5 file',
  wc: 'wc: count lines, words and characters\n  wc -l file   lines only',
  grep: 'grep: find lines that contain some text\n  grep ERROR app.log\n  -i ignore case, -v lines that do not match, -c count, -r search folders, -n line numbers',
  sort: 'sort: sort lines\n  -n by number, -r reversed, -u no repeats, -k 2 by the second column',
  uniq: 'uniq: remove repeated lines that are next to each other (so sort first)\n  -c count each one',
  cut: "cut: keep some columns\n  cut -d',' -f2 data.csv   second column, split by commas",
  tr: "tr: swap or delete characters\n  tr 'a-z' 'A-Z'\n  tr -d ' '",
  tee: 'tee: save piped text to a file and still show it',
  sed: "sed: find and replace in text\n  sed 's/old/new/g' file       show the result\n  sed -i 's/old/new/g' file    change the file itself",
  find: "find: search folders for files\n  find . -name '*.log'\n  find . -name '*.tmp' -delete",
  chmod: 'chmod: change who can read (r), write (w) or run (x) a file\n  chmod +x run.sh\n  chmod 600 key   only you can read and write',
  ps: 'ps: list running programs\n  ps aux',
  kill: 'kill: stop a program by its PID\n  kill 1234',
  nano: 'nano: open a file in a simple editor',
  history: 'history: list the commands you typed',
  man: 'man: read about a command',
  clear: 'clear: clean the screen',
  git: 'git: save versions of your work. Type git help',
};
