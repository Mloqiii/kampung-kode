import '@fontsource/jersey-15';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './style.css';
import { act, energyCost, eventOf, isDaily, isOpen, lookOf, newGame, RuleError } from './game/rules.js';
import { crops, events, friends, things, vehicles } from './game/content.js';
import { clean, KEY, load, save } from './game/save.js';
import { jobById, jobs } from './jobs/index.js';
import { homeDraw, places, phaseOf, preview, WIDTH, World } from './draw/world.js';
import { drawLiving, drawRoom, ROOM } from './draw/room.js';
import { food, hairNames, person, shirts, skins, thing, thingSize, vehicle } from './draw/sprites.js';
import { growing, item } from './draw/items.js';
import { pet, petNames } from './draw/pets.js';
import { full, svg } from './draw/logo.js';
import { esc, head, hud, panels, rm } from './ui/bits.js';
import { Work } from './ui/work.js';
import { Play } from './ui/play.js';
import { Sound } from './sound/sound.js';
import { songs } from './sound/songs.js';

const $ = q => document.querySelector(q), panel = $('#panel'), street = $('#street'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = (() => { try { localStorage.getItem('x'); return localStorage; } catch { return { getItem: () => null, setItem() { throw new Error('blocked'); } }; } })();
const world = new World(street), keys = new Set();
let state = load(store), stale = false, playing = false, page = null, tab = 'all', goal = null;
const volume = { music: 6, fx: 7, song: '' };
try { const v = JSON.parse(store.getItem(KEY + '-volume') ?? 'null'); for (const k of ['music', 'fx']) if (v ? v[k] >= 0 && v[k] <= 10 : store.getItem(KEY + '-sound') === 'off') volume[k] = v ? +v[k] : 0; if (v && Object.hasOwn(songs, v.song)) volume.song = v.song; } catch { /* use the normal volume */ }
const sound = new Sound(volume), beep = name => sound.play(name);
const demo = { ...newGame({ seed: 3 }), home: 'kampung', vehicles: ['walk', 'hatchback', 'scooter'], things: ['cat', 'rabbit', 'trees', 'lights', 'mural', 'fountain', 'balloon'], garden: Object.keys(crops).slice(0, 4).map(id => ({ id, grown: 9 })), dayJobs: 4 };
const localDate = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };

/* ---------- music that fits the moment ---------- */
for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, () => sound.start(), { capture: true }); // browsers allow sound only after this
function currentSong() {
  if (!playing) return 'title';
  if ($('#play').open || page === 'arcade') return page === 'lake' ? 'rain' : 'arcade';
  if (volume.song && state.things.includes('radio')) return volume.song;
  if ($('#work').open) return 'work';
  const ev = eventOf(state); return ev === 'festival' ? 'festival' : ev === 'rain' ? 'rain' : phaseOf(state) === 'night' ? 'night' : 'day';
}

/* ---------- changing the game ---------- */
function toast(html, kind = '') {
  const t = document.createElement('div'); t.className = 'toast ' + kind; t.innerHTML = html;
  const top = $('dialog[open]:last-of-type') ?? document.body; // a dialog covers everything else, so show it inside
  (top === document.body ? $('#toasts') : (top.querySelector(':scope > .toasts') ?? top.appendChild(Object.assign(document.createElement('div'), { className: 'toasts', role: 'status' })))).append(t);
  setTimeout(() => t.remove(), 4500);
}
function put(s) { state = s; stale = !save(store, s); render(); }
function dispatch(action) {
  let r;
  try { r = act(state, action); } catch (e) { if (!(e instanceof RuleError)) throw e; beep('no'); toast(esc(e.message), 'bad'); return null; }
  put(r.state);
  const badges = r.news.filter(n => n.type === 'badge'), many = badges.length > 2;
  if (many) { beep('badge'); toast(`<b>${badges.length} achievements at once!</b> ${badges.slice(0, 6).map(b => b.name).join(', ')}${badges.length > 6 ? ' and more' : ''}. +${rm(badges.reduce((a, b) => a + b.gift, 0))}`, 'badge'); }
  for (const n of r.news) {
    if (n.type === 'badge' && !many) { if (!r.news.some(x => x.type === 'paid')) beep('badge'); toast(`<b>Achievement: ${n.name}</b> ${n.text}. +${rm(n.gift)}`, 'badge'); }
    if (n.type === 'bought') { beep('buy'); toast(`<b>${n.name}</b> is yours now.`, 'good'); }
    if (n.type === 'ate') { beep('eat'); toast(`Sedap! You had <b>${n.name}</b>.`, 'good'); }
    if (n.type === 'quest') { beep('quest'); toast(`<b>Town board: ${n.text}.</b> +${rm(n.gift)} and 1 ticket`, 'badge'); }
    if (n.type === 'heart') { beep('heart'); toast(`<b>${'♥'.repeat(n.hearts)} You and ${friends[n.id].name} are closer.</b> +${rm(n.gift)}${n.hat ? ` and a present: ${n.hat}!` : ''}`, 'badge'); }
    if (n.type === 'gave') { beep('heart'); toast(n.loved ? `<b>${friends[n.id].name} loves it!</b>` : `${friends[n.id].name} says thank you.`, 'good'); }
    if (n.type === 'harvest') { beep('harvest'); toast(`You picked: <b>${n.name}</b>.${n.first ? ' New for your collection!' : ''}`, 'good'); }
    if (n.type === 'sold') { beep('coin'); toast(`Sold ${n.count} × ${n.name} for <b>${rm(n.pay)}</b>.`, 'good'); }
    if (n.type === 'morning') { beep('sleep'); toast(`<b>Day ${n.day}: ${events[n.event].name}.</b> ${events[n.event].text}`, 'good'); }
  }
  if (action.type === 'chat') beep('chat'); if (action.type === 'plant') beep('plant'); if (action.type === 'use') beep('door');
  return r.news;
}
const openJobs = () => jobs.filter(j => isOpen(state, j) && !state.done[j.id]);
function back() { if (!page) street.focus(); else if (!panel.open) show(page); } // after a job or a game: the list behind it, or the street
const work = new Work($('#work'), {
  get state() { return state; }, do: dispatch, sound: beep, work: startJob,
  nextJob: j => openJobs().sort((a, b) => isDaily(state, b.id) - isDaily(state, a.id) || (a.skill === j.skill) - (b.skill === j.skill) || a.tier - b.tier).find(x => x.skill !== j.skill) ?? openJobs()[0],
  closed: back,
});
const play = new Play($('#play'), { get state() { return state; }, do: dispatch, sound: beep, paint, closed: back });
function startJob(id) {
  const job = jobById[id];
  if (state.energy < energyCost(state, job)) {
    if ($('#work').open) $('#work').close();
    page = null; panel.innerHTML = head('Too tired for this one', `It needs ${energyCost(state, job)} energy and you have ${state.energy}.`) + `<div class="body"><p>Eating helps right away. Sleeping is always free and starts a new day.</p><div class="row"><button class="big" data-act='{"type":"sleep"}' data-then="jobs">Sleep until morning</button><button data-open="food">Go and eat</button></div></div>`;
    if (!panel.open) panel.showModal();
    return;
  }
  work.open(id);
}

/* ---------- drawing the screens ---------- */
function show(id) {
  if (page !== id && playing) beep('door');
  page = id;
  const place = places.find(p => p.id === id);
  if (place && Math.abs(world.x - place.x) > place.half) { world.x = place.x; goal = null; }
  render();
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
function paint(root) {
  for (const c of root.querySelectorAll('canvas[data-art]')) {
    const { art, id } = c.dataset;
    if (art === 'food') preview(c, 24, 20, k => food[id](k));
    if (art === 'thing' && petNames.includes(id)) preview(c, 22, 22, k => pet(k, id, 11, id === 'bird' ? 40 : 17));
    else if (art === 'thing') { const [w, h] = thingSize[id]; preview(c, 44, 44, k => thing[id](k, Math.round((44 - w) / 2), id === 'wau' ? 26 : Math.round(22 + h / 2))); }
    if (art === 'vehicle') preview(c, 56, 34, k => id === 'walk' ? person(k, lookOf(state), 28, 30) : vehicle(k, id, 28, 30));
    if (art === 'home') preview(c, 122, 92, k => homeDraw[id](k, 11, 90, false));
    if (art === 'face') preview(c, 12, 12, k => person(k, lookOf(state ?? demo), 6, 20));
    if (art === 'item') preview(c, 24, 20, k => item[id](k));
    if (art === 'bed') preview(c, 24, 20, k => { k.fillStyle = '#4a2f1a'; k.fillRect(3, 16, 18, 4); growing(k, id, 12, 17, +c.dataset.k); });
    if (art === 'hat' || art === 'outfit') preview(c, 28, 30, k => person(k, { ...lookOf(state), [art]: id }, 14, 28));
    if (art === 'friend') preview(c, 20, 26, k => person(k, friends[id].look, 10, 24));
    if (art === 'spot') { const at = places.find(q => q.id === id); preview(c, 116, 92, k => { k.fillStyle = '#6ec6e8'; k.fillRect(0, 0, 116, 92); world.prepare(state); k.drawImage(world.street, Math.round(58 - at.x), 88 - world.ground); }); }
    if (art === 'look') preview(c, 16, 22, k => person(k, readLook(), 8, 21));
  }
}
function render() {
  if (!playing) return;
  $('#hud').innerHTML = hud(state, stale); paint($('#hud'));
  const [name, arg] = (page ?? '').split(':');
  if (panels[name]) {
    const at = panel.scrollTop, f = document.activeElement?.closest?.('#panel') && document.activeElement.dataset;
    panel.innerHTML = panels[name](state, tab, volume, arg); paint(panel); panel.scrollTop = at;
    if (f) ([...panel.querySelectorAll('button')].find(b => (f.act && b.dataset.act === f.act && !b.disabled) || (f.tab && b.dataset.tab === f.tab)) ?? panel.querySelector('.x'))?.focus();
  }
}

/* ---------- title and character ---------- */
let look = { skin: 1, hair: 0, shirt: 0 };
const readLook = () => look;
const styler = (name, button) => `<form id="styler"><canvas data-art="look" data-id="me" role="img" aria-label="Your character"></canvas><div class="fields">
  <label>Your name<input id="name" maxlength="16" value="${esc(name)}" placeholder="Player" autocomplete="off"></label>
  ${[['skin', 'Skin', skins.map((c, i) => [`Tone ${i + 1}`, c])], ['hair', 'Hair', hairNames.map(n => [n])], ['shirt', 'Shirt', shirts.map((c, i) => [['Blue', 'Red', 'Green', 'Yellow', 'Purple', 'Pink'][i], c[0]])]].map(([k, t, os]) => `<fieldset><legend>${t}</legend>${os.map(([n, col], i) => `<label class="${col ? 'dot' : 'opt'}"><input type="radio" name="${k}" value="${i}" ${look[k] === i ? 'checked' : ''}><span ${col ? `style="background:${col}"` : ''}>${col ? `<i class="sr">${n}</i>` : n}</span></label>`).join('')}</fieldset>`).join('')}
  <button class="big">${button}</button></div></form>`;
function title() {
  playing = false; $('#title').hidden = false; $('#hud').hidden = $('#nav').hidden = $('#sign').hidden = true;
  $('#title').innerHTML = `<h1>${svg(full)}</h1><p>Do real coding jobs in seven languages. Earn ringgit. Build a good life in a small Malaysian town.</p><div class="row">${state ? `<button class="big" data-continue>Continue as ${esc(state.name)}</button><button data-new>New game</button>` : '<button class="big" data-new>Start playing</button>'}</div>`;
}
function begin() {
  playing = true; page = null; $('#title').hidden = true; $('#hud').hidden = $('#nav').hidden = false;
  $('#nav').innerHTML = Object.entries({ home: 'Home', food: 'Eat', jobs: 'Work', arcade: 'Play', shop: 'Shop', map: 'Map' }).map(([id, name]) => `<button data-open="${id}">${name}</button>`).join('');
  world.x = 160; dispatch({ type: 'visit', date: localDate() }); street.focus();
}
function creator(first) {
  page = null; look = { ...(first ? { skin: 1, hair: 0, shirt: 0 } : state.look) };
  panel.innerHTML = head(first ? 'Who are you?' : 'Change your look', first && state ? 'Starting a new game replaces the one saved here.' : '') + `<div class="body">${styler(first ? '' : state.name, first ? 'Move to the kampung' : 'Save changes')}</div>`;
  paint(panel); if (!panel.open) panel.showModal();
  $('#styler').addEventListener('input', () => { for (const k of ['skin', 'hair', 'shirt']) look[k] = +$(`[name=${k}]:checked`).value; paint(panel); });
  $('#styler').addEventListener('submit', e => {
    e.preventDefault(); const name = $('#name').value;
    if (!first) { dispatch({ type: 'restyle', name, look }); return show('me'); }
    put(newGame({ name, look, seed: crypto.getRandomValues(new Uint32Array(1))[0] })); begin();
    panel.innerHTML = head(`Selamat datang, ${esc(state.name)}!`) + `<div class="body welcome"><p>You just moved here with <b>${rm(state.money)}</b> and a rented room.</p><ol><li><b>Work.</b> Pick a job at the Kode office and solve it by typing real code. Each one teaches you what you need first.</li><li><b>Earn.</b> Good work pays ringgit and opens harder jobs.</li><li><b>Live.</b> Eat, sleep, and spend your money on a home, a ride and a cat.</li><li><b>Play.</b> Every job also gives you tickets for the arcade and the lake. Open the Map to see everything.</li></ol><div class="row"><button class="big" data-first>Take my first job</button><button data-close>Look around first</button></div></div>`;
  });
}

/* ---------- input ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (!d.act && !d.open && !('line' in d) && !('card' in d) && b.id !== 'pull') beep('close' in d ? 'close' : 'click');
  if ('close' in d) { page = b.closest('#work, #play') ? page : null; b.closest('dialog').close(); }
  else if (d.act) { const ok = dispatch(JSON.parse(d.act)); if (ok && d.then) show(d.then); }
  else if (d.open) show(d.open);
  else if (d.job) startJob(d.job);
  else if (d.game) play.open(d.game);
  else if (d.fish && b.closest('#panel')) play.fish();
  else if ('pat' in d) { const mine = petNames.filter(x => state.things.includes(x)), id = mine[Math.floor(Math.random() * mine.length)]; if (dispatch({ type: 'pat' })) { beep(id); toast(`<b>${things[id].name}</b> ${{ cat: 'purrs like a tiny motorbike.', chicken: 'allows it. Once.', rabbit: 'does a happy jump.', turtle: 'smiles. Slowly.', bird: 'says “git push!”', goat: 'tries to eat your sleeve.' }[id]}`, 'good'); } }
  else if (d.tab) { tab = d.tab; render(); }
  else if ('new' in d) creator(true);
  else if ('continue' in d) begin();
  else if ('first' in d) { page = 'jobs'; tab = 'all'; world.x = 485; startJob('lin-1'); render(); }
  else if ('style' in d) creator(false);
  else if ('export' in d) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' })); a.download = 'kampung-kode-save.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
});
document.addEventListener('change', async e => {
  if (e.target.id === 'song') { volume.song = e.target.value; keepVolume(); return; }
  if (e.target.id !== 'import' || !e.target.files[0]) return;
  try { const s = clean(JSON.parse(await e.target.files[0].text())); put(s); dispatch({ type: 'visit', date: localDate() }); toast(`Welcome back, <b>${esc(s.name)}</b>.`, 'good'); } catch { toast('That file is not a Kampung Kode save.', 'bad'); }
});
const keepVolume = () => { sound.level(volume); try { store.setItem(KEY + '-volume', JSON.stringify(volume)); } catch { /* the choice lasts until the page closes */ } };
document.addEventListener('input', e => { const k = e.target.dataset?.volume; if (k) { volume[k] = +e.target.value; keepVolume(); if (k === 'fx') beep('coin'); } if (e.target.id === 'code') work.keep(); });
document.addEventListener('submit', e => { if (e.target.id === 'prompt') { e.preventDefault(); const l = $('#line'); if (work.busy) return; const v = l.value; l.value = ''; work.type(v); } });
panel.addEventListener('close', () => { if (panel.open) return; page = null; if (playing) street.focus(); });
addEventListener('storage', e => { if (e.key === KEY && e.newValue && playing) { try { state = clean(JSON.parse(e.newValue)); render(); } catch { /* keep playing with what we have */ } } }); // another tab saved
document.addEventListener('visibilitychange', () => { keys.clear(); sound.hide(document.hidden); if (!document.hidden && playing) dispatch({ type: 'visit', date: localDate() }); });
addEventListener('blur', () => keys.clear());
const dirs = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 };
addEventListener('keydown', e => {
  if (!playing || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (dirs[e.key]) { keys.add(dirs[e.key]); goal = null; e.preventDefault(); }
  else if (['Enter', ' ', 'e', 'E', 'ArrowUp'].includes(e.key) && e.target === street) { const p = near(); if (p) { e.preventDefault(); show(p.id); } }
});
addEventListener('keyup', e => { if (dirs[e.key]) keys.delete(dirs[e.key]); });
street.addEventListener('pointerdown', e => { if (!playing) return; const x = world.toWorld(e.offsetX), who = Object.keys(friends).find(id => Math.abs((world.at?.[id] ?? -99) - x) < 9), p = who ? { id: 'friend:' + who, x: world.at[who] } : places.find(q => Math.abs(q.x - x) < q.half); goal = { x: Math.max(12, Math.min(WIDTH - 12, p ? p.x : x)), open: p && e.offsetY / world.scale < world.ground + 10 ? p.id : null }; });
const near = () => places.find(p => Math.abs(p.x - world.x) < p.half) ?? (world.near && { id: 'friend:' + world.near.id, person: world.near });

/* ---------- the loop ---------- */
let last = 0, walked = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  const t = ms / 1000, dt = Math.min(0.05, t - last); last = t;
  sound.song(currentSong()); sound.rain(playing && eventOf(state) === 'rain' && !$('#work').open);
  if ($('#work').open || $('#play').open) return; // nothing to see behind the desk
  const s = playing ? state : demo;
  if (playing && !panel.open) {
    let dir = (keys.has(1) ? 1 : 0) - (keys.has(-1) ? 1 : 0); const step = 78 * vehicles[s.vehicle].speed * dt;
    if (goal && !dir) { const d = goal.x - world.x; if (Math.abs(d) <= step) { world.x = goal.x; const { open } = goal; goal = null; if (open) show(open); } else dir = Math.sign(d); }
    world.moving = !!dir; if (dir) { if ((walked += dt) > 0.27) { walked = 0; if (s.vehicle === 'walk') beep('step'); } world.face = dir < 0; world.x = Math.max(12, Math.min(WIDTH - 12, world.x + dir * step)); }
  } else { world.moving = false; if (!playing) world.x = calm.matches ? 300 : 870 + Math.sin(t * 0.04 - 2.2) * 640; }
  world.draw(s, t, eventOf(s), calm.matches);
  if (playing) { const p = near(), sign = $('#sign'), text = !p ? '' : p.person ? `${p.person.name}: “${p.person.lines[0]}” Press Enter or tap to talk` : `${p.name}: press Enter or tap to go in`; if (sign.textContent !== text) sign.textContent = text; sign.hidden = !text || panel.open; }
  for (const [q, draw] of [['#room', drawRoom], ['#living', drawLiving]]) { const room = $(q); if (room) { if (room.width !== ROOM[0]) [room.width, room.height] = ROOM; draw(room.getContext('2d'), s, phaseOf(s), calm.matches ? 0 : t); } }
}
new ResizeObserver(() => world.resize()).observe(street);
world.resize(); title(); requestAnimationFrame(frame);
